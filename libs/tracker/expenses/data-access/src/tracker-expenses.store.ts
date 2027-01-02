import {
  updateState,
  withDevtools,
  withDevToolsStub,
  withImmutableState,
} from '@angular-architects/ngrx-toolkit';
import { computed, effect, inject, isDevMode, untracked } from '@angular/core';
import { signalStore, withComputed, withHooks, withMethods, withProps } from '@ngrx/signals';
import { trackerSessionStore } from '@plastik/tracker/auth/data-access';
import { TrackerExpense, TrackerExpensesQuery } from '@plastik/tracker/entities';
import { isPlannedExpense, totalExpenseCents } from '@plastik/tracker/util';
import { firstValueFrom, from, Observable } from 'rxjs';

import { currentDay } from './current-day';
import { deleteExpenses } from './delete-expenses';
import { isExpiredInBin, withBinnedExpense } from './tracker-expenses-bin';
import { normalizedQuery, withSavedExpense } from './tracker-expenses-filter';
import { TrackerExpensesService } from './tracker-expenses.service';
import {
  initialList,
  initialState,
  isSameQuery,
  readBin,
  TrackerBinEmptying,
  TrackerExpenseInput,
  TrackerExpensesState,
} from './tracker-expenses.state';

/**
 * The expenses of a query, what they add up to, and the bin.
 *
 * It holds them all, not a page, so the total is always the one of the list. What is planned comes from
 * the date and from `today`, so at midnight an expense of the new day starts to count with no request.
 *
 * It loads nothing by itself, and empties when the session changes user. What it writes goes one at a
 * time, because the SDK cancels a request when another one of the same kind starts. No method rejects.
 */
export const trackerExpensesStore = signalStore(
  { providedIn: 'root' },
  isDevMode() ? withDevtools('tracker-expenses') : withDevToolsStub('tracker-expenses'),
  withImmutableState<TrackerExpensesState>(initialState),
  withProps(() => ({
    /** Today, as `YYYY-MM-DD`. */
    today: currentDay(),
    _service: inject(TrackerExpensesService),
    _session: inject(trackerSessionStore),
  })),
  withComputed(store => ({
    /** The expenses whose day has come: the ones the total counts. */
    spentExpenses: computed(() =>
      store.expenses().filter(expense => !isPlannedExpense(expense, store.today()))
    ),
    /** The expenses still to come. */
    plannedExpenses: computed(() =>
      store.expenses().filter(expense => isPlannedExpense(expense, store.today()))
    ),
    /** What the expenses add up to, in cents, without the planned ones. */
    totalCents: computed(() => totalExpenseCents(store.expenses(), store.today())),
    /** What is in the bin, the last one deleted first. What has been there for too long never shows. */
    binnedExpenses: computed(() =>
      store._binned().filter(expense => !isExpiredInBin(expense, store.today()))
    ),
    _userId: computed(() => store._session.user()?.id ?? null),
  })),
  withMethods(store => {
    /** The newest load; an answer of an older one is dropped. */
    let loadRun = 0;
    /** The same for the bin. */
    let binRun = 0;
    /** Whose expenses the store holds or is reading. */
    let owner = untracked(store._userId);
    /** The end of the last change asked for. */
    let writes: Promise<unknown> = Promise.resolve();
    /** Who has had the old expenses of their bin deleted. */
    let purgedUserId: string | null = null;

    const clear = (): void => {
      loadRun++;
      binRun++;
      updateState(store, '[expenses] clear', initialState);
    };

    /**
     * Empties the store when it holds the expenses of someone else.
     * @param {string | null} userId Who is signed in.
     */
    const followUser = (userId: string | null): void => {
      if (userId !== owner) {
        owner = userId;
        writes = Promise.resolve();
        clear();
      }
    };

    /**
     * Whether the user has no expense at all.
     * @returns {Promise<boolean>} False too when it cannot be known. Never rejects.
     */
    const hasNone = async (): Promise<boolean> => {
      try {
        return !(await firstValueFrom(store._service.hasAnyExpense()));
      } catch {
        return false;
      }
    };

    /**
     * Shows at once what a change did, for when the load after it takes long or fails.
     * @param {(expenses: TrackerExpense[], query: TrackerExpensesQuery) => TrackerExpense[]} change What
     * it does to the expenses of the query.
     */
    const apply = (
      change: (expenses: TrackerExpense[], query: TrackerExpensesQuery) => TrackerExpense[]
    ): void => {
      updateState(
        store,
        '[expenses] apply change',
        ({ expenses, query, isRead, hasNoExpenses }) => {
          // Before the first answer, one expense alone would pass for the whole query.
          if (!query || !isRead) {
            return {};
          }

          const changed = change(expenses, query);

          return { expenses: changed, hasNoExpenses: hasNoExpenses && changed.length === 0 };
        }
      );
    };

    /**
     * Reads the expenses of a query.
     *
     * Another query starts with no expenses, so the total of one never shows under another. The same
     * one keeps them meanwhile, and also when it fails. With nobody signed in the store empties and
     * asks nothing.
     * @param {TrackerExpensesQuery} asked The ranges and the tags. `query()` has them normalized.
     * @returns {Promise<void>} Resolves when the load is over. Never rejects.
     */
    const load = async (asked: TrackerExpensesQuery): Promise<void> => {
      const query = normalizedQuery(asked);
      const userId = untracked(store._userId);

      if (userId === null) {
        clear();

        return;
      }

      // The effect that empties the store runs later than the change of user.
      followUser(userId);

      const run = ++loadRun;
      const isCurrent = (): boolean => run === loadRun && untracked(store._userId) === userId;

      updateState(store, '[expenses] load', (state): Partial<TrackerExpensesState> => ({
        ...(isSameQuery(state.query, query) ? {} : initialList),
        query,
        status: 'loading',
      }));

      try {
        const expenses = await firstValueFrom(store._service.getExpenses(query));
        const hasNoExpenses = expenses.length === 0 && isCurrent() && (await hasNone());

        if (isCurrent()) {
          updateState(store, '[expenses] load success', {
            expenses,
            hasNoExpenses,
            isRead: true,
            status: 'loaded',
          });
        }
      } catch {
        if (isCurrent()) {
          updateState(store, '[expenses] load failure', { status: 'error' });
        }
      }
    };

    const reload = async (): Promise<void> => {
      const query = untracked(store.query);

      if (query) {
        await load(query);
      }
    };

    /**
     * Reads the bin. What was there stays meanwhile, and also when it fails.
     * @returns {Promise<void>} Resolves when the load is over. Never rejects.
     */
    const loadBin = async (): Promise<void> => {
      const userId = untracked(store._userId);

      followUser(userId);

      if (userId === null) {
        return;
      }

      const run = ++binRun;
      const isCurrent = (): boolean => run === binRun && untracked(store._userId) === userId;

      updateState(store, '[expenses] load bin', { binStatus: 'loading' });

      try {
        const binned = await firstValueFrom(store._service.getBin('expenses_bin'));

        if (isCurrent()) {
          updateState(store, '[expenses] load bin success', readBin(binned));
        }
      } catch {
        if (isCurrent()) {
          updateState(store, '[expenses] load bin failure', { binStatus: 'error' });
        }
      }
    };

    /**
     * Shows at once what a change did to the bin.
     * @param {(binned: TrackerExpense[]) => TrackerExpense[]} change What it does.
     */
    const applyToBin = (change: (binned: TrackerExpense[]) => TrackerExpense[]): void => {
      updateState(store, '[expenses] apply change to bin', ({ _binned, isBinRead }) =>
        isBinRead ? { _binned: change(_binned) } : {}
      );

      // The answer on its way may be from before the change.
      if (untracked(store.binStatus) === 'loading') {
        void loadBin();
      }
    };

    /**
     * Writes when the changes before this one are over, and then shows it.
     * @template T
     * @param {T} fallback The answer with nobody signed in, or when it fails or the user changes.
     * @param {(userId: string, isSameUser: () => boolean) => Observable<T>} write The request.
     * @param {(answer: T) => void} show Puts the answer among the expenses. Not called with the fallback.
     * @returns {Promise<T>} What the server answered. Never rejects.
     */
    const enqueue = <T>(
      fallback: T,
      write: (userId: string, isSameUser: () => boolean) => Observable<T>,
      show: (answer: T) => void
    ): Promise<T> => {
      const userId = untracked(store._userId);

      if (userId === null) {
        return Promise.resolve(fallback);
      }

      const isSameUser = (): boolean => untracked(store._userId) === userId;
      const run = writes.then(async () => {
        if (!isSameUser()) {
          return fallback;
        }

        try {
          const answer = await firstValueFrom(write(userId, isSameUser));

          if (!isSameUser()) {
            return fallback;
          }

          show(answer);

          return answer;
        } catch {
          return fallback;
        }
      });

      writes = run;

      return run;
    };

    /**
     * Shows a saved expense, and then reads the last query again. It does not wait for that load, which
     * cannot change how the write ended.
     * @param {TrackerExpense | null} saved What the server answered.
     */
    const showSaved = (saved: TrackerExpense | null): void => {
      if (saved) {
        apply((expenses, query) => withSavedExpense(expenses, saved, query));
        applyToBin(binned => withBinnedExpense(binned, saved));
      }

      void reload();
    };

    /**
     * Deletes some expenses of the bin for good, one at a time. It reads the bin before: one that
     * another device recovered until then is not deleted. One recovered after that read still is.
     * @param {readonly string[]} ids The ids of the expenses.
     * @param {() => boolean} isSameUser Whether who asked for it is still signed in.
     * @returns {Promise<TrackerBinEmptying>} How it ended. Rejects when the bin cannot be read.
     */
    const deleteBinned = async (
      ids: readonly string[],
      isSameUser: () => boolean
    ): Promise<TrackerBinEmptying> => {
      const binned = await firstValueFrom(store._service.getBin('expenses_bin_to_empty'));

      if (isSameUser()) {
        // It is newer than a load on its way, which would bring back what is deleted next.
        binRun++;
        updateState(store, '[expenses] read bin to empty', readBin(binned));
      }

      return deleteExpenses(
        store._service,
        binned.filter(({ id }) => ids.includes(id)),
        isSameUser,
        id => applyToBin(shown => shown.filter(expense => expense.id !== id))
      );
    };

    return {
      load,

      /**
       * Reads the last query again.
       * @returns {Promise<void>} Resolves when the load is over. Never rejects.
       */
      reload,

      /**
       * Adds an expense.
       * @param {TrackerExpenseInput} expense What it says.
       * @returns {Promise<TrackerExpense | null>} The expense, or null when it was not saved.
       */
      create(expense: TrackerExpenseInput): Promise<TrackerExpense | null> {
        return enqueue<TrackerExpense | null>(
          null,
          userId => store._service.create({ ...expense, owner: userId }),
          showSaved
        );
      },

      /**
       * Changes an expense. Its owner never changes.
       * @param {string} id The id of the expense.
       * @param {Partial<TrackerExpenseInput>} changes What changes.
       * @returns {Promise<TrackerExpense | null>} The expense, or null when it was not saved.
       */
      update(id: string, changes: Partial<TrackerExpenseInput>): Promise<TrackerExpense | null> {
        return enqueue<TrackerExpense | null>(
          null,
          () => store._service.update(id, changes),
          showSaved
        );
      },

      /**
       * Deletes an expense for good, with no bin: what undoes the one just added.
       * @param {string} id The id of the expense.
       * @returns {Promise<boolean>} Whether it was deleted.
       */
      remove(id: string): Promise<boolean> {
        return enqueue(
          false,
          () => store._service.delete(id),
          () => {
            apply(expenses => expenses.filter(expense => expense.id !== id));
            applyToBin(binned => binned.filter(expense => expense.id !== id));
            void reload();
          }
        );
      },

      loadBin,

      /**
       * Deletes for good the expenses of the bin that somebody has agreed to lose. Each one leaves the
       * bin as it goes, and one that could not be deleted stays.
       * @param {readonly string[]} ids The ids of the expenses. What came to the bin later stays there.
       * @returns {Promise<TrackerBinEmptying>} How it ended. Never rejects.
       */
      emptyBin(ids: readonly string[]): Promise<TrackerBinEmptying> {
        return enqueue<TrackerBinEmptying>(
          { deleted: 0, failed: ids.length },
          (_userId, isSameUser) => from(deleteBinned(ids, isSameUser)),
          () => undefined
        );
      },

      /**
       * Deletes for good what has been in the bin for too long, once for each user. It makes no change
       * wait, because nobody can recover those expenses, and says nothing when it fails: they do not
       * show, and the next call tries again.
       * @returns {Promise<void>} Resolves when it is over. Never rejects.
       */
      async purgeExpired(): Promise<void> {
        const userId = untracked(store._userId);

        if (userId === null || userId === purgedUserId) {
          return;
        }

        purgedUserId = userId;

        let isPurged = false;

        try {
          const today = untracked(store.today);
          // It is for good, so the filter of the request is not enough.
          const expired = (await firstValueFrom(store._service.getExpiredInBin(today))).filter(
            expense => isExpiredInBin(expense, today)
          );
          const { deleted } = await deleteExpenses(
            store._service,
            expired,
            () => untracked(store._userId) === userId
          );

          isPurged = deleted === expired.length;
        } catch {
          // The next call tries again.
        }

        if (!isPurged && purgedUserId === userId) {
          purgedUserId = null;
        }
      },

      /** Empties the store and drops the loads in flight. */
      clear,

      /** Empties the store when the user changes. A load of the new one that is already out goes on. */
      _followUser: followUser,
    };
  }),
  withHooks({
    onInit(store) {
      effect(() => {
        const userId = store._userId();

        untracked(() => store._followUser(userId));
      });
    },
  })
);
