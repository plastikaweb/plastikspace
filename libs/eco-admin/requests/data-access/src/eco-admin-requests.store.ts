import {
  updateState,
  withDevtools,
  withDevToolsStub,
  withImmutableState,
} from '@angular-architects/ngrx-toolkit';
import { computed, effect, inject, isDevMode, untracked } from '@angular/core';
import { signalStore, withComputed, withHooks, withMethods, withProps } from '@ngrx/signals';
import { pocketBaseUserProfileStore } from '@plastik/auth/pocketbase/data-access';
import { POCKETBASE_INSTANCE } from '@plastik/core/api-pocketbase';
import { EcoTenantRequest } from '@plastik/eco/entities';
import { ecoAdminTenantContextStore } from '@plastik/eco-admin/tenant-context';

import { ecoAdminRgpdSortKey } from './eco-admin-request-clock';

/** The two trays of the inbox (design round 30: the tab is the object). */
export type EcoAdminRequestsTray = 'requests' | 'messages';

/** Where a load stands. */
export type EcoAdminRequestsLoadStatus = 'idle' | 'loading' | 'loaded' | 'error';

/** How a dismissal ended: written, refused because someone resolved it first, or failed. */
export type EcoAdminRequestDismissResult = 'done' | 'conflict' | 'error';

/** What the administrator wrote when dismissing a request. */
export interface EcoAdminRequestDismissal {
  /** The reason; required for an account deletion, where it is the legal reply (AREQ-07). */
  readonly reason: string;
  /** Whether the reason also goes to the requester as the reply. Always true for an account deletion. */
  readonly shouldSendReply: boolean;
}

/** One page of the Resolts segment of a tray. */
export interface EcoAdminResolvedQuery {
  readonly tray: EcoAdminRequestsTray;
  readonly page: number;
  readonly perPage: number;
  readonly search: string;
}

/** The statuses of an order that is no longer in progress (REQUIREMENTS §4.7: `PAID` still counts). */
const CLOSED_ORDER_STATUSES = ['DELIVERED', 'CANCELLED', 'EXPIRED'] as const;

export interface EcoAdminRequestsState {
  /** Every pending request of the tenant, of all four types, oldest first. */
  pending: EcoTenantRequest[];
  pendingStatus: EcoAdminRequestsLoadStatus;
  /** When the pending list was read: the «now» its clocks and sort keys are computed against. */
  loadedAt: number;
  /** Requests whose dismissal waits for its snackbar to close: out of every list and count. */
  heldIds: string[];
  /**
   * In-progress orders per linked account, for the meta line of a row.
   * An account with none has no key; null when the lookup failed, so no row claims zero.
   */
  inFlightOrders: Partial<Record<string, number>> | null;
  /** The resolved requests of each tray, unfiltered, for the segment counts. */
  resolvedTotals: Record<EcoAdminRequestsTray, number | null>;
  /** The page of the Resolts segment on screen. */
  resolved: EcoTenantRequest[];
  resolvedTotal: number;
  resolvedQuery: EcoAdminResolvedQuery | null;
  resolvedStatus: EcoAdminRequestsLoadStatus;
}

const initialState: EcoAdminRequestsState = {
  pending: [],
  pendingStatus: 'idle',
  loadedAt: 0,
  heldIds: [],
  inFlightOrders: null,
  resolvedTotals: { requests: null, messages: null },
  resolved: [],
  resolvedTotal: 0,
  resolvedQuery: null,
  resolvedStatus: 'idle',
};

/**
 * Whether a PocketBase error is the 404 a refused `updateRule` answers with.
 * On `tenant_requests` that means someone resolved the request first (REQUIREMENTS §5.6), since the
 * client never sends a field the rule refuses.
 * @param {unknown} error The error the SDK threw.
 * @returns {boolean} True for a 404.
 */
function isNotFound(error: unknown): boolean {
  return (error as { status?: number } | null)?.status === 404;
}

/**
 * The requests inbox of a tenant administrator (eco-admin AP-1 1.1, AREQ-01..03).
 *
 * The whole pending queue is read at once, all four types: «Sol·licituds › Pendents» renders whole
 * and the queue of a cooperative is small. The rail badge, the quiet dot of Missatges and the tab
 * counts all derive from that one list, so a row held for undo leaves all of them together. The
 * Resolts segment is paged on the server.
 *
 * The store follows the session like the tenant context does: it loads when a tenant administrator
 * signs in and empties on logout, so the rail badge is right on every screen.
 */
export const ecoAdminRequestsStore = signalStore(
  { providedIn: 'root' },
  isDevMode() ? withDevtools('eco-admin-requests') : withDevToolsStub('eco-admin-requests'),
  withImmutableState<EcoAdminRequestsState>(initialState),
  withProps(() => ({
    _pb: inject(POCKETBASE_INSTANCE),
    _profile: inject(pocketBaseUserProfileStore),
    _tenantContext: inject(ecoAdminTenantContextStore),
  })),
  withComputed(store => {
    const visible = computed(() => {
      const held = new Set(store.heldIds());

      return store.pending().filter(request => !held.has(request.id));
    });
    const requests = computed(() => visible().filter(request => request.type !== 'CONTACT'));

    return {
      /** The pending requests of the Sol·licituds tray: everything but contact messages. */
      pendingRequests: requests,
      /** The pending contact messages, oldest first. */
      pendingMessages: computed(() => visible().filter(request => request.type === 'CONTACT')),
      /**
       * The «Supressions RGPD» section: by the date that governs the chip, soonest first (AREQ-01).
       */
      rgpdRequests: computed(() => {
        const now = new Date(store.loadedAt());

        return requests()
          .filter(request => request.type === 'ACCOUNT_DELETION')
          .map(request => ({ request, key: ecoAdminRgpdSortKey(request, now) }))
          .sort(
            (left, right) =>
              left.key - right.key || left.request.created.localeCompare(right.request.created)
          )
          .map(({ request }) => request);
      }),
      /** The «Altes i baixes» section: signups and exits, oldest first. */
      membershipRequests: computed(() =>
        requests().filter(request => request.type !== 'ACCOUNT_DELETION')
      ),
      /**
       * The rail badge: requests still waiting for a reply (ADSH-02). A replied account deletion
       * stays pending but is no longer urgent. Messages never count.
       */
      awaitingReplyCount: computed(() => requests().filter(request => !request.repliedAt).length),
    };
  }),
  withComputed(store => ({
    /** Whether Missatges gets its quiet dot in the rail. */
    hasPendingMessages: computed(() => store.pendingMessages().length > 0),
  })),
  withMethods(store => {
    let pendingRun = 0;
    let resolvedRun = 0;
    /** Writes made by this store; a read started before one never stands in for a read after. */
    let writes = 0;
    /** The pending read in flight, joined by a second caller instead of read twice. */
    let pendingLoad: { tenant: string; writes: number; done: Promise<void> } | null = null;

    const tenantFilter = (tenant: string, rest: string, params: Record<string, unknown> = {}) =>
      store._pb.filter(`tenant = {:tenant} && ${rest}`, { tenant, ...params });

    const trayFilter = (tray: EcoAdminRequestsTray) =>
      tray === 'messages' ? 'type = "CONTACT"' : 'type != "CONTACT"';

    /**
     * Counts the in-progress orders of the accounts linked to the pending requests.
     * @param {string} tenant The tenant.
     * @param {EcoTenantRequest[]} pending The pending requests.
     * @returns {Promise<Partial<Record<string, number>> | null>} Orders per account; null when
     * the lookup fails.
     */
    const fetchInFlightOrders = async (
      tenant: string,
      pending: EcoTenantRequest[]
    ): Promise<Partial<Record<string, number>> | null> => {
      const users = [...new Set(pending.map(request => request.user).filter(Boolean))] as string[];

      if (users.length === 0) {
        return {};
      }

      const params: Record<string, string> = {};
      const userClause = users
        .map((user, index) => {
          params[`u${index}`] = user;

          return `user = {:u${index}}`;
        })
        .join(' || ');
      const closed = CLOSED_ORDER_STATUSES.map(status => `status != "${status}"`).join(' && ');

      try {
        const orders = await store._pb.collection('orders').getFullList<{ user: string }>({
          filter: tenantFilter(tenant, `${closed} && (${userClause})`, params),
          fields: 'user',
          requestKey: null,
        });

        return orders.reduce<Partial<Record<string, number>>>((counts, order) => {
          counts[order.user] = (counts[order.user] ?? 0) + 1;

          return counts;
        }, {});
      } catch {
        return null;
      }
    };

    /**
     * Counts the resolved requests of one tray.
     * @param {string} tenant The tenant.
     * @param {EcoAdminRequestsTray} tray The tray.
     * @returns {Promise<number | null>} The count, or null when the request failed.
     */
    const fetchResolvedTotal = async (
      tenant: string,
      tray: EcoAdminRequestsTray
    ): Promise<number | null> => {
      try {
        const page = await store._pb.collection('tenant_requests').getList(1, 1, {
          filter: tenantFilter(tenant, `status != "PENDING" && ${trayFilter(tray)}`),
          fields: 'id',
          requestKey: null,
        });

        return page.totalItems;
      } catch {
        return null;
      }
    };

    /**
     * Reads the pending queue again, with the in-progress orders of its accounts.
     * A failure keeps the rows already on screen and sets `pendingStatus` to `error`. Without a
     * tenant (no session, or a global administrator) it empties the store.
     * @param {string | null} tenant The tenant of the session.
     * @returns {Promise<void>} Resolves when the store is settled. Never rejects.
     */
    const loadPending = async (tenant: string | null): Promise<void> => {
      const run = ++pendingRun;

      if (tenant === null) {
        updateState(store, '[requests] clear', initialState);

        return;
      }

      updateState(store, '[requests] load pending', { pendingStatus: 'loading' });

      try {
        const pending = await store._pb
          .collection('tenant_requests')
          .getFullList<EcoTenantRequest>({
            filter: tenantFilter(tenant, 'status = "PENDING"'),
            sort: 'created',
            requestKey: null,
          });
        const inFlightOrders = await fetchInFlightOrders(
          tenant,
          pending.filter(request => request.type !== 'CONTACT')
        );

        if (run === pendingRun) {
          updateState(store, '[requests] load pending success', {
            pending,
            inFlightOrders,
            pendingStatus: 'loaded',
            loadedAt: Date.now(),
          });
        }
      } catch {
        if (run === pendingRun) {
          updateState(store, '[requests] load pending failure', { pendingStatus: 'error' });
        }
      }
    };

    /**
     * Reads the pending queue, or joins the read already in flight for the same tenant.
     * The layout and the inbox both ask for it when the app opens; one read answers both. A read
     * started before a write is never joined after it, so a dismissed row cannot come back.
     * @returns {Promise<void>} Resolves when the store is settled. Never rejects.
     */
    const refresh = (): Promise<void> => {
      const tenant = untracked(store._tenantContext.tenantId);

      if (tenant !== null && pendingLoad?.tenant === tenant && pendingLoad.writes === writes) {
        return pendingLoad.done;
      }

      const done = loadPending(tenant);

      if (tenant !== null) {
        const entry = { tenant, writes, done };

        pendingLoad = entry;
        void done.finally(() => {
          if (pendingLoad === entry) {
            pendingLoad = null;
          }
        });
      }

      return done;
    };

    /**
     * Reads the unfiltered count of resolved requests of both trays, for the segment counts.
     * @returns {Promise<void>} Resolves when written. Never rejects.
     */
    const loadResolvedTotals = async (): Promise<void> => {
      const tenant = untracked(store._tenantContext.tenantId);

      if (tenant === null) {
        return;
      }

      const [requests, messages] = await Promise.all([
        fetchResolvedTotal(tenant, 'requests'),
        fetchResolvedTotal(tenant, 'messages'),
      ]);

      updateState(store, '[requests] resolved totals', { resolvedTotals: { requests, messages } });
    };

    /**
     * Reads one page of the Resolts segment, newest resolution first, with who resolved each.
     * @param {EcoAdminResolvedQuery} query The tray, page, page size and search.
     * @returns {Promise<void>} Resolves when the store is settled. Never rejects.
     */
    const loadResolved = async (query: EcoAdminResolvedQuery): Promise<void> => {
      const tenant = untracked(store._tenantContext.tenantId);
      const run = ++resolvedRun;

      if (tenant === null) {
        return;
      }

      updateState(store, '[requests] load resolved', {
        resolvedStatus: 'loading',
        resolvedQuery: query,
      });

      const search = query.search.trim();
      const searchClause = search ? ' && (name ~ {:search} || email ~ {:search})' : '';
      const filter = tenantFilter(
        tenant,
        `status != "PENDING" && ${trayFilter(query.tray)}${searchClause}`,
        { search }
      );

      try {
        const page = await store._pb
          .collection('tenant_requests')
          .getList<EcoTenantRequest>(query.page, query.perPage, {
            filter,
            sort: '-processedAt,-created',
            expand: 'processedBy',
            requestKey: null,
          });

        if (run === resolvedRun) {
          updateState(store, '[requests] load resolved success', {
            resolved: page.items,
            resolvedTotal: page.totalItems,
            resolvedStatus: 'loaded',
          });
        }
      } catch {
        if (run === resolvedRun) {
          updateState(store, '[requests] load resolved failure', { resolvedStatus: 'error' });
        }
      }
    };

    /**
     * Puts a held request back: its dismissal was undone, or it was written and the lists reloaded.
     * @param {string} id The request.
     * @returns {void}
     */
    const release = (id: string): void => {
      updateState(store, '[requests] release', state => ({
        heldIds: state.heldIds.filter(heldId => heldId !== id),
      }));
    };

    return {
      refresh,
      loadResolvedTotals,
      loadResolved,
      release,

      /**
       * Takes a request out of every list and count while its dismissal waits for the snackbar.
       * @param {string} id The request.
       * @returns {void}
       */
      hold(id: string): void {
        updateState(store, '[requests] hold', state => ({
          heldIds: state.heldIds.includes(id) ? state.heldIds : [...state.heldIds, id],
        }));
      },

      /**
       * Writes a dismissal, signed by the administrator.
       * The request leaves `PENDING` for `DISMISSED` with the reason as its resolution note and,
       * when it goes to the requester, as the reply. The server stamps `processedAt`, and
       * `repliedAt` with the reply.
       * A refused write (404) means someone resolved it first. Either way the lists are read again
       * before the held row is released, so it never flashes back.
       * @param {EcoTenantRequest} request The request.
       * @param {EcoAdminRequestDismissal} dismissal The reason and whether it is sent.
       * @returns {Promise<EcoAdminRequestDismissResult>} How it ended.
       */
      async dismiss(
        request: EcoTenantRequest,
        dismissal: EcoAdminRequestDismissal
      ): Promise<EcoAdminRequestDismissResult> {
        const reason = dismissal.reason.trim();
        const shouldSendReply = request.type === 'ACCOUNT_DELETION' || dismissal.shouldSendReply;
        const body: Record<string, string> = {
          status: 'DISMISSED',
          processedBy: untracked(store._profile.user)?.id ?? '',
        };

        if (reason) {
          body['resolutionNote'] = reason;
        }

        if (reason && shouldSendReply) {
          body['reply'] = reason;
        }

        let result: EcoAdminRequestDismissResult = 'done';

        try {
          await store._pb
            .collection('tenant_requests')
            .update(request.id, body, { requestKey: null });
        } catch (error) {
          result = isNotFound(error) ? 'conflict' : 'error';
        }

        // Settled: from here on, no read started before it may answer for the list.
        writes += 1;

        const resolvedQuery = untracked(store.resolvedQuery);

        await Promise.all([
          refresh(),
          result === 'error' ? Promise.resolve() : loadResolvedTotals(),
          resolvedQuery && result !== 'error' ? loadResolved(resolvedQuery) : Promise.resolve(),
        ]);
        release(request.id);

        return result;
      },

      /**
       * The name of whoever resolved a request, for the conflict dialog.
       * @param {string} id The request.
       * @returns {Promise<string | null>} The name, or null when it cannot be read.
       */
      async resolverName(id: string): Promise<string | null> {
        try {
          const request = await store._pb
            .collection('tenant_requests')
            .getOne<EcoTenantRequest>(id, { expand: 'processedBy', requestKey: null });

          return request.expand?.processedBy?.name || null;
        } catch {
          return null;
        }
      },

      /**
       * Reads one request, with who resolved it: for a detail opened by its address.
       * @param {string} id The request.
       * @returns {Promise<EcoTenantRequest | null>} The request, or null when it cannot be read.
       */
      async fetchOne(id: string): Promise<EcoTenantRequest | null> {
        try {
          return await store._pb
            .collection('tenant_requests')
            .getOne<EcoTenantRequest>(id, { expand: 'processedBy', requestKey: null });
        } catch {
          return null;
        }
      },
    };
  }),
  withHooks({
    /**
     * Keeps the store in step with the session: it depends on the tenant id alone.
     * @param {typeof ecoAdminRequestsStore} store The store instance.
     * @returns {void}
     */
    onInit(store) {
      effect(() => {
        store._tenantContext.tenantId();
        untracked(() => void store.refresh());
      });
    },
  })
);
