import {
  updateState,
  withDevtools,
  withDevToolsStub,
  withImmutableState,
} from '@angular-architects/ngrx-toolkit';
import { computed, effect, inject, isDevMode, untracked } from '@angular/core';
import { signalStore, withComputed, withHooks, withMethods, withProps } from '@ngrx/signals';
import { trackerSessionStore } from '@plastik/tracker/auth/data-access';
import { TrackerExpense } from '@plastik/tracker/entities';
import { isPlannedExpense, totalExpenseCents } from '@plastik/tracker/util';
import { firstValueFrom } from 'rxjs';

import { currentDay } from './current-day';
import { TrackerExpensesQuery } from './tracker-expenses-filter';
import { TrackerExpensesService } from './tracker-expenses.service';

/** Where a load stands. */
export type TrackerExpensesLoadStatus = 'idle' | 'loading' | 'loaded' | 'error';

export interface TrackerExpensesState {
  /** Every expense of the query, the planned ones too, the latest first. */
  expenses: TrackerExpense[];
  /** The last query asked for, set when its load starts. */
  query: TrackerExpensesQuery | null;
  status: TrackerExpensesLoadStatus;
}

const initialState: TrackerExpensesState = { expenses: [], query: null, status: 'idle' };

/**
 * Whether two queries ask for the same expenses.
 * @param {TrackerExpensesQuery | null} one A query.
 * @param {TrackerExpensesQuery} other Another one.
 * @returns {boolean} False when there is no first query.
 */
function isSameQuery(one: TrackerExpensesQuery | null, other: TrackerExpensesQuery): boolean {
  return (
    one !== null &&
    one.from === other.from &&
    one.to === other.to &&
    one.minCents === other.minCents &&
    one.maxCents === other.maxCents
  );
}

/**
 * The expenses of a query, and what they add up to.
 *
 * It holds them all, not a page, so the total is always the one of the list. What is planned comes from
 * the date and from `today`, and no field stores it: at midnight an expense of the new day starts to
 * count with no request.
 *
 * It loads nothing by itself, and empties when the session changes user.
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
    _userId: computed(() => store._session.user()?.id ?? null),
  })),
  withMethods(store => {
    /** The newest load; an answer of an older one is dropped. */
    let loadRun = 0;
    /** Whose expenses the store holds or is reading. */
    let owner = untracked(store._userId);

    const clear = (): void => {
      loadRun++;
      updateState(store, '[expenses] clear', initialState);
    };

    /**
     * Reads the expenses of a query.
     *
     * Another query starts with no expenses, so the total of one never shows under another. The same
     * one keeps them meanwhile, and also when it fails. With nobody signed in the store empties and
     * asks nothing.
     * @param {TrackerExpensesQuery} query The ranges.
     * @returns {Promise<void>} Resolves when the load is over. Never rejects.
     */
    const load = async (query: TrackerExpensesQuery): Promise<void> => {
      const userId = untracked(store._userId);

      if (userId === null) {
        clear();

        return;
      }

      const run = ++loadRun;
      const hasSameOwner = owner === userId;

      owner = userId;

      // The effect that empties the store runs later than the change of user.
      const isCurrent = (): boolean => run === loadRun && untracked(store._userId) === userId;

      updateState(store, '[expenses] load', (state): Partial<TrackerExpensesState> => ({
        query,
        status: 'loading',
        expenses: hasSameOwner && isSameQuery(state.query, query) ? state.expenses : [],
      }));

      try {
        const expenses = await firstValueFrom(store._service.getExpenses(query));

        if (isCurrent()) {
          updateState(store, '[expenses] load success', { expenses, status: 'loaded' });
        }
      } catch {
        if (isCurrent()) {
          updateState(store, '[expenses] load failure', { status: 'error' });
        }
      }
    };

    return {
      load,

      /**
       * Reads the last query again.
       * @returns {Promise<void>} Resolves when the load is over. Never rejects.
       */
      async reload(): Promise<void> {
        const query = untracked(store.query);

        if (query) {
          await load(query);
        }
      },

      /** Empties the store and drops the load in flight. */
      clear,

      /**
       * Empties the store when it holds the expenses of someone else. A load of the new user that is
       * already out goes on.
       * @param {string | null} userId Who is signed in.
       */
      _followUser(userId: string | null): void {
        if (userId !== owner) {
          owner = userId;
          clear();
        }
      },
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
