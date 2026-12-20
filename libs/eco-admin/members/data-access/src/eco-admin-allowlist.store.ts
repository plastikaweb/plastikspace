import {
  updateState,
  withDevtools,
  withDevToolsStub,
  withImmutableState,
} from '@angular-architects/ngrx-toolkit';
import { computed, effect, inject, isDevMode, untracked } from '@angular/core';
import { signalStore, withComputed, withHooks, withMethods, withProps } from '@ngrx/signals';
import { POCKETBASE_INSTANCE } from '@plastik/core/api-pocketbase';
import {
  EcoMemberAllowlistEntry,
  EcoMemberAllowlistStatus,
  MEMBER_ALLOWLIST_STATUSES,
} from '@plastik/eco/entities';
import { ecoAdminTenantContextStore } from '@plastik/eco-admin/tenant-context';

import {
  ECO_ADMIN_ALLOWLIST_MAX_ADDRESSES,
  ecoAdminAllowlistAddressesOf,
  ecoAdminAllowlistLookupChunks,
} from './eco-admin-allowlist-addresses';
import {
  EcoAdminAllowlistAddFailure,
  EcoAdminAllowlistAddProgress,
  EcoAdminAllowlistAddReport,
  ecoAdminAllowlistCreateFailure,
  ecoAdminAllowlistWriteFailure,
  EcoAdminAllowlistWriteResult,
} from './eco-admin-allowlist-outcome';

/** What the list shows: every address, or those of one state. */
export type EcoAdminAllowlistFilter = 'ALL' | EcoMemberAllowlistStatus;

/** Where a load stands. */
export type EcoAdminAllowlistLoadStatus = 'idle' | 'loading' | 'loaded' | 'error';

/** The fields the list can be ordered by. */
export type EcoAdminAllowlistSortField = 'email' | 'created' | 'usedAt';

/** The order of the list: one field and its direction. */
export interface EcoAdminAllowlistSort {
  readonly field: EcoAdminAllowlistSortField;
  readonly direction: 'asc' | 'desc';
}

/** The order of a first visit: the newest address on top. */
export const ECO_ADMIN_ALLOWLIST_DEFAULT_SORT: EcoAdminAllowlistSort = {
  field: 'created',
  direction: 'desc',
};

/** One page of the allowlist. */
export interface EcoAdminAllowlistQuery {
  /** The page, counted from 1. */
  readonly page: number;
  readonly perPage: number;
  /** Part of an address; empty for no search. */
  readonly search: string;
  readonly state: EcoAdminAllowlistFilter;
  readonly sort: EcoAdminAllowlistSort;
}

/** What a lookup returns of each address already on the list: enough to tell its state. */
export type EcoAdminAllowlistMatch = Pick<
  EcoMemberAllowlistEntry,
  'id' | 'email' | 'usedAt' | 'revoked' | 'user'
>;

/** How long an add waits after a 429 before it sends the same address again. */
export const ECO_ADMIN_ALLOWLIST_RETRY_WAIT_MS = 5250;

/** How many times an add sends one address before it gives up on a 429. */
export const ECO_ADMIN_ALLOWLIST_MAX_ATTEMPTS = 3;

export interface EcoAdminAllowlistState {
  /** The page on screen, newest first. */
  rows: EcoMemberAllowlistEntry[];
  /** The addresses the page's own filter matches: what the paginator counts. */
  total: number;
  /** The addresses of each filter, within the search. Null when a count could not be read. */
  counts: Record<EcoAdminAllowlistFilter, number | null>;
  /** The last page asked for, set when its load starts. */
  query: EcoAdminAllowlistQuery | null;
  status: EcoAdminAllowlistLoadStatus;
}

const initialState: EcoAdminAllowlistState = {
  rows: [],
  total: 0,
  counts: { ALL: null, PENDING: null, CONSUMED: null, REVOKED: null },
  query: null,
  status: 'idle',
};

/**
 * The three states as filters. They are derived, never stored (REQUIREMENTS §5.7), and exclusive:
 * a used invitation is `CONSUMED` whatever `revoked` says, as `ecoMemberAllowlistStatus` reads it,
 * so the three counts add up to the whole list.
 */
const STATE_CLAUSES: Record<EcoMemberAllowlistStatus, string> = {
  PENDING: 'usedAt = "" && revoked = false',
  CONSUMED: 'usedAt != ""',
  REVOKED: 'usedAt = "" && revoked = true',
};

/**
 * What orders the rows that tie on the sort field, so pages are stable. Rows added in the same
 * instant tie on `created`, and every address not used yet ties on `usedAt`: those go newest first.
 */
const SORT_TIE_BREAKERS: Record<EcoAdminAllowlistSortField, string> = {
  email: 'id',
  created: 'id',
  usedAt: '-created,id',
};

/**
 * The `sort` parameter of an order.
 * @param {EcoAdminAllowlistSort} sort The field and its direction.
 * @returns {string} The fields PocketBase sorts by, the tie-breakers last.
 */
function sortOf({ field, direction }: EcoAdminAllowlistSort): string {
  return `${direction === 'desc' ? '-' : ''}${field},${SORT_TIE_BREAKERS[field]}`;
}

const COLLECTION = 'member_allowlist';

/** How a write ended, with the row as the server stored it when the write landed on one. */
interface EcoAdminAllowlistWrite {
  readonly result: EcoAdminAllowlistWriteResult;
  readonly stored: EcoMemberAllowlistEntry | null;
}

/** The fields of the page: the row, and of the account that used it only its id and name. */
const PAGE_FIELDS = '*,expand.user.id,expand.user.name';

/** The fields a lookup needs of each match. */
const MATCH_FIELDS = 'id,email,usedAt,revoked,user';

/**
 * The member allowlist of a tenant administrator (eco-admin AP-1 1.4, AMBR-04): the addresses that
 * may create an account in the cooperative's store.
 *
 * The list is paged, searched, filtered and ordered on the server; the chips of the three states are
 * counted within the search. Writes are immediate, one row at a time, and each says how it ended:
 * the dialog that sent it stays open until it knows.
 *
 * It is a root store because the requests inbox will add addresses too (AREQ-05), from another
 * lazy route. It loads nothing by itself: the screen asks for a page and empties the store when it
 * leaves, so the addresses do not outlive it.
 */
export const ecoAdminAllowlistStore = signalStore(
  { providedIn: 'root' },
  isDevMode() ? withDevtools('eco-admin-allowlist') : withDevToolsStub('eco-admin-allowlist'),
  withImmutableState<EcoAdminAllowlistState>(initialState),
  withProps(() => ({
    _pb: inject(POCKETBASE_INSTANCE),
    _tenantContext: inject(ecoAdminTenantContextStore),
  })),
  withComputed(store => ({
    /**
     * Whether the page asked for is past the last one: the last row of a page was deleted, or the
     * list shrank. The screen then steps back; the store never changes the page by itself.
     */
    isPageOutOfRange: computed(
      () => store.status() === 'loaded' && store.rows().length === 0 && store.total() > 0
    ),
  })),
  withMethods(store => {
    /** The newest load; an answer of an older one is dropped. */
    let loadRun = 0;

    /**
     * Binds one value into a filter expression.
     *
     * Each value is bound in a call of its own, on an expression with no user text in it. The SDK
     * puts values in with `replaceAll`, where a `$` in the value is a replacement pattern (`$'`
     * would paste the rest of the filter) and a value holding `{:other}` would be rewritten by the
     * next key. Doubling every `$` makes the SDK write it literally.
     * @param {string} expression The expression, with `{:value}` where the value goes.
     * @param {string} value The value, typed by the administrator or read from the session.
     * @returns {string} The expression with the value quoted and escaped.
     */
    const bind = (expression: string, value: string): string =>
      store._pb.filter(expression, { value: value.replaceAll('$', '$$$$') });

    /**
     * The filter of a query for one state.
     * @param {string} tenant The tenant.
     * @param {string} search The search of the query.
     * @param {EcoAdminAllowlistFilter} state The state, or all of them.
     * @returns {string} The filter.
     */
    const filterOf = (tenant: string, search: string, state: EcoAdminAllowlistFilter): string => {
      const text = search.trim().toLowerCase();

      return [
        bind('tenant = {:value}', tenant),
        ...(text ? [bind('email ~ {:value}', text)] : []),
        ...(state === 'ALL' ? [] : [STATE_CLAUSES[state]]),
      ].join(' && ');
    };

    /**
     * Counts the addresses a filter matches.
     * @param {string} filter The filter.
     * @returns {Promise<number | null>} The count, or null when the request failed.
     */
    const count = async (filter: string): Promise<number | null> => {
      try {
        const page = await store._pb
          .collection(COLLECTION)
          .getList(1, 1, { filter, fields: 'id', requestKey: null });

        return page.totalItems;
      } catch {
        return null;
      }
    };

    /**
     * Reads one page with the counts of the other states.
     *
     * The count of the page's own state is the page's total, so the chip, the rows and the
     * paginator can never disagree. A failed count is null and its chip shows no figure; a failed
     * page keeps what was on screen and sets `status` to `error`. Without a tenant the store
     * empties and asks nothing.
     * @param {EcoAdminAllowlistQuery} query The page, page size, search, state and order.
     * @returns {Promise<void>} Resolves when the store is settled. Never rejects.
     */
    const load = async (query: EcoAdminAllowlistQuery): Promise<void> => {
      const run = ++loadRun;
      const tenant = untracked(store._tenantContext.tenantId);

      if (tenant === null) {
        updateState(store, '[allowlist] clear', initialState);

        return;
      }

      updateState(store, '[allowlist] load', { status: 'loading', query });

      const others = MEMBER_ALLOWLIST_STATUSES.filter(state => state !== query.state);

      try {
        // Every request opts out of the SDK's auto-cancellation, which keys on method and path
        // alone: the page and the counts are the same GET.
        const [page, ...otherCounts] = await Promise.all([
          store._pb
            .collection(COLLECTION)
            .getList<EcoMemberAllowlistEntry>(query.page, query.perPage, {
              filter: filterOf(tenant, query.search, query.state),
              sort: sortOf(query.sort),
              expand: 'user',
              fields: PAGE_FIELDS,
              requestKey: null,
            }),
          ...others.map(state => count(filterOf(tenant, query.search, state))),
        ]);

        if (run !== loadRun) {
          return;
        }

        const byState = Object.fromEntries(
          others.map((state, index) => [state, otherCounts[index]])
        ) as Partial<Record<EcoMemberAllowlistStatus, number | null>>;

        if (query.state !== 'ALL') {
          byState[query.state] = page.totalItems;
        }

        const states = MEMBER_ALLOWLIST_STATUSES.map(state => byState[state] ?? null);
        const sum = states.every(value => value !== null)
          ? states.reduce<number>((total, value) => total + (value ?? 0), 0)
          : null;

        updateState(store, '[allowlist] load success', {
          rows: page.items,
          total: page.totalItems,
          counts: {
            ALL: query.state === 'ALL' ? page.totalItems : sum,
            PENDING: byState.PENDING ?? null,
            CONSUMED: byState.CONSUMED ?? null,
            REVOKED: byState.REVOKED ?? null,
          },
          status: 'loaded',
        });
      } catch {
        if (run === loadRun) {
          updateState(store, '[allowlist] load failure', { status: 'error' });
        }
      }
    };

    /**
     * Reads the last page asked for again.
     * @returns {Promise<void>} Resolves when the store is settled. Never rejects.
     */
    const reload = async (): Promise<void> => {
      const query = untracked(store.query);

      if (query) {
        await load(query);
      }
    };

    /**
     * Reads one row to settle a write that got no answer.
     * @param {string} id The row.
     * @returns {Promise<EcoMemberAllowlistEntry | null | undefined>} The row; null when it is no
     * longer on the list; undefined when it could not be read.
     */
    const readRow = async (id: string): Promise<EcoMemberAllowlistEntry | null | undefined> => {
      try {
        return await store._pb
          .collection(COLLECTION)
          .getOne<EcoMemberAllowlistEntry>(id, { requestKey: null });
      } catch (error) {
        return ecoAdminAllowlistWriteFailure(error) === 'conflict' ? null : undefined;
      }
    };

    /**
     * Sends one write to a row and says how it ended.
     *
     * A write with no answer is settled by reading the row: when it shows the write, it landed.
     * After a write that landed, the row on screen is brought up to date at once and the page is
     * read again before this resolves, so a failed reload cannot show a deleted row. After a
     * conflict nothing is read: the dialog offers to refresh.
     * @param {string} id The row.
     * @param {() => Promise<EcoMemberAllowlistEntry | null>} send The request; it resolves with
     * the stored row, or null for a delete.
     * @param {(stored: EcoMemberAllowlistEntry | null) => boolean} hasLanded Whether a row read
     * afterwards (null when gone) shows the write.
     * @returns {Promise<EcoAdminAllowlistWrite>} How the write ended, and the row as stored.
     */
    const write = async (
      id: string,
      send: () => Promise<EcoMemberAllowlistEntry | null>,
      hasLanded: (stored: EcoMemberAllowlistEntry | null) => boolean
    ): Promise<EcoAdminAllowlistWrite> => {
      let stored: EcoMemberAllowlistEntry | null;

      try {
        stored = await send();
      } catch (error) {
        const failure = ecoAdminAllowlistWriteFailure(error);

        if (failure !== 'unanswered') {
          return { result: failure, stored: null };
        }

        const read = await readRow(id);

        if (read === undefined || !hasLanded(read)) {
          // Gone without this write having deleted it: someone else did.
          return { result: read === null ? 'conflict' : 'unconfirmed', stored: null };
        }

        stored = read;
      }

      updateState(store, '[allowlist] write success', state => ({
        rows: stored
          ? state.rows.map(row => (row.id === id ? { ...row, ...stored } : row))
          : state.rows.filter(row => row.id !== id),
      }));
      await reload();

      return { result: 'done', stored };
    };

    /**
     * Creates one address, waiting out the rate limit of creates.
     * @param {string} tenant The tenant.
     * @param {string} address The address.
     * @param {(isWaiting: boolean) => void} onWaiting Told when a wait starts and ends.
     * @returns {Promise<'added' | 'alreadyListed' | EcoAdminAllowlistAddFailure>} What happened.
     */
    const createOne = async (
      tenant: string,
      address: string,
      onWaiting: (isWaiting: boolean) => void
    ): Promise<'added' | 'alreadyListed' | EcoAdminAllowlistAddFailure> => {
      for (let attempt = 1; ; attempt++) {
        try {
          // The create rule wants the tenant in the body: it is the session's own.
          await store._pb
            .collection(COLLECTION)
            .create({ tenant, email: address }, { requestKey: null });

          return 'added';
        } catch (error) {
          const failure = ecoAdminAllowlistCreateFailure(error);

          if (failure !== 'tooMany' || attempt >= ECO_ADMIN_ALLOWLIST_MAX_ATTEMPTS) {
            return failure;
          }

          // A 429 does not say how much of the window is left: wait all of it.
          onWaiting(true);
          await new Promise(resolve => setTimeout(resolve, ECO_ADMIN_ALLOWLIST_RETRY_WAIT_MS));
          onWaiting(false);
        }
      }
    };

    return {
      load,
      reload,

      /**
       * Empties the store and disowns any load in flight.
       * @returns {void}
       */
      clear(): void {
        loadRun++;
        updateState(store, '[allowlist] clear', initialState);
      },

      /**
       * Revokes a pending invitation: the address can no longer create an account.
       *
       * The body repeats the stored address. The update rule accepts `email` only while the
       * invitation is unused, so the server itself refuses (404) to revoke one used since the list
       * was read. The address is repeated, never changed.
       * @param {Pick<EcoMemberAllowlistEntry, 'id' | 'email'>} entry The row.
       * @returns {Promise<EcoAdminAllowlistWriteResult>} How the write ended.
       */
      async revoke(
        entry: Pick<EcoMemberAllowlistEntry, 'id' | 'email'>
      ): Promise<EcoAdminAllowlistWriteResult> {
        const { result, stored } = await write(
          entry.id,
          () =>
            store._pb
              .collection(COLLECTION)
              .update<EcoMemberAllowlistEntry>(
                entry.id,
                { revoked: true, email: entry.email },
                { requestKey: null }
              ),
          row => row?.revoked === true
        );

        // The rule is checked before the save: an account created in between leaves a used row.
        return result === 'done' && stored?.usedAt ? 'usedMeanwhile' : result;
      },

      /**
       * Restores a revoked invitation as pending.
       * @param {string} id The row.
       * @returns {Promise<EcoAdminAllowlistWriteResult>} How the write ended.
       */
      async restore(id: string): Promise<EcoAdminAllowlistWriteResult> {
        const { result } = await write(
          id,
          () =>
            store._pb
              .collection(COLLECTION)
              .update<EcoMemberAllowlistEntry>(id, { revoked: false }, { requestKey: null }),
          stored => stored?.revoked === false
        );

        return result;
      },

      /**
       * Saves the note of a row.
       * @param {string} id The row.
       * @param {string} notes The note; empty removes it.
       * @returns {Promise<EcoAdminAllowlistWriteResult>} How the write ended.
       */
      async saveNotes(id: string, notes: string): Promise<EcoAdminAllowlistWriteResult> {
        const text = notes.trim();
        const { result } = await write(
          id,
          () =>
            store._pb
              .collection(COLLECTION)
              .update<EcoMemberAllowlistEntry>(id, { notes: text }, { requestKey: null }),
          stored => stored?.notes === text
        );

        return result;
      },

      /**
       * Deletes a row. The server allows it only while no account is linked to it.
       * @param {string} id The row.
       * @returns {Promise<EcoAdminAllowlistWriteResult>} How the write ended.
       */
      async remove(id: string): Promise<EcoAdminAllowlistWriteResult> {
        const { result } = await write(
          id,
          async () => {
            await store._pb.collection(COLLECTION).delete(id, { requestKey: null });

            return null;
          },
          stored => stored === null
        );

        return result;
      },

      /**
       * Finds which of some addresses are already on the tenant's list, in any state.
       *
       * It is a hint for the add dialog, and what AREQ-05 reads after a duplicate: the unique
       * index decides. The lookup goes out in a few requests at once, because the filter travels
       * in a URL.
       * @param {readonly string[]} addresses The addresses, as typed.
       * @returns {Promise<EcoAdminAllowlistMatch[] | null>} The rows found; null when the lookup
       * failed or there is no tenant, so nobody takes «none» for an answer.
       */
      async findListed(addresses: readonly string[]): Promise<EcoAdminAllowlistMatch[] | null> {
        const tenant = untracked(store._tenantContext.tenantId);

        if (tenant === null) {
          return null;
        }

        const chunks = ecoAdminAllowlistLookupChunks(
          ecoAdminAllowlistAddressesOf(addresses.join(' '))
        );

        try {
          const found = await Promise.all(
            chunks.map(chunk =>
              store._pb.collection(COLLECTION).getFullList<EcoAdminAllowlistMatch>({
                filter: `${bind('tenant = {:value}', tenant)} && (${chunk
                  .map(address => bind('email = {:value}', address))
                  .join(' || ')})`,
                fields: MATCH_FIELDS,
                requestKey: null,
              })
            )
          );

          return found.flat();
        } catch {
          return null;
        }
      },

      /**
       * Adds addresses to the list as pending invitations, one request after another.
       *
       * An address already on the list is skipped, whatever its state. An address the server
       * finds invalid fails and the run goes on. Anything else stops the run, and what was not
       * sent fails as `unsent`: sending the same text again is safe, since what did land is then
       * skipped as a duplicate. One submit sends at most `ECO_ADMIN_ALLOWLIST_MAX_ADDRESSES`.
       * The page is read again once, when something was added.
       * @param {readonly string[]} addresses The addresses, as typed.
       * @param {(progress: EcoAdminAllowlistAddProgress) => void} onProgress Told before each
       * address and around each wait.
       * @returns {Promise<EcoAdminAllowlistAddReport>} What happened to each address.
       */
      async addAddresses(
        addresses: readonly string[],
        onProgress?: (progress: EcoAdminAllowlistAddProgress) => void
      ): Promise<EcoAdminAllowlistAddReport> {
        const tenant = untracked(store._tenantContext.tenantId);
        const all = ecoAdminAllowlistAddressesOf(addresses.join(' '));
        const queue = all.slice(0, ECO_ADMIN_ALLOWLIST_MAX_ADDRESSES);
        const added: string[] = [];
        const alreadyListed: string[] = [];
        const failed: { address: string; reason: EcoAdminAllowlistAddFailure }[] = [];
        let hasStopped = false;

        if (tenant === null) {
          return {
            added,
            alreadyListed,
            failed: all.map(address => ({ address, reason: 'unsent' as const })),
          };
        }

        for (const [index, address] of queue.entries()) {
          // The session changed tenant mid-run: nothing more is added under the old one.
          if (hasStopped || untracked(store._tenantContext.tenantId) !== tenant) {
            failed.push({ address, reason: 'unsent' });
            continue;
          }

          const progress = { sent: index, total: queue.length };

          onProgress?.({ ...progress, isWaiting: false });

          const outcome = await createOne(tenant, address, isWaiting =>
            onProgress?.({ ...progress, isWaiting })
          );

          if (outcome === 'added') {
            added.push(address);
          } else if (outcome === 'alreadyListed') {
            alreadyListed.push(address);
          } else {
            failed.push({ address, reason: outcome });
            hasStopped = outcome !== 'invalid';
          }
        }

        failed.push(
          ...all
            .slice(ECO_ADMIN_ALLOWLIST_MAX_ADDRESSES)
            .map(address => ({ address, reason: 'unsent' as const }))
        );
        onProgress?.({ sent: queue.length, total: queue.length, isWaiting: false });

        if (added.length > 0) {
          await reload();
        }

        return { added, alreadyListed, failed };
      },
    };
  }),
  withHooks({
    /**
     * Empties the store when the session changes tenant: the rows of one never show under another.
     * The first run only notes the tenant, so a page asked for before it is not disowned.
     * @param {typeof ecoAdminAllowlistStore} store The store instance.
     * @returns {void}
     */
    onInit(store) {
      let previous: string | null | undefined;

      effect(() => {
        const tenant = store._tenantContext.tenantId();

        if (previous !== undefined && previous !== tenant) {
          untracked(() => store.clear());
        }

        previous = tenant;
      });
    },
  })
);
