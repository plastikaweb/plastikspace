import {
  updateState,
  withDevtools,
  withDevToolsStub,
  withImmutableState,
} from '@angular-architects/ngrx-toolkit';
import { computed, effect, inject, isDevMode, untracked } from '@angular/core';
import { signalStore, withComputed, withHooks, withMethods, withProps } from '@ngrx/signals';
import { BasePocketBaseEntityNameless } from '@plastik/core/entities';
import { trackerSessionStore } from '@plastik/tracker/auth/data-access';
import { TrackerExpense } from '@plastik/tracker/entities';
import { isPlannedExpense, totalExpenseCents } from '@plastik/tracker/util';
import { firstValueFrom, Observable } from 'rxjs';

import { currentDay } from './current-day';
import { TrackerExpensesQuery, withSavedExpense } from './tracker-expenses-filter';
import { TrackerExpensesService } from './tracker-expenses.service';

/** What a new expense says. Its owner is whoever is signed in. */
export type TrackerExpenseInput = Omit<
  TrackerExpense,
  keyof BasePocketBaseEntityNameless | 'owner'
>;

/** Where a load stands. */
export type TrackerExpensesLoadStatus = 'idle' | 'loading' | 'loaded' | 'error';

export interface TrackerExpensesState {
  /** Every expense of the query, the planned ones too, the latest first. */
  expenses: TrackerExpense[];
  /** The last query asked for, set when its load starts. */
  query: TrackerExpensesQuery | null;
  status: TrackerExpensesLoadStatus;
  /** Whether the expenses are the ones of the query: a later load may be out, or have failed. */
  isRead: boolean;
  /** Whether the user has no expense at all, in this query or out of it. Only known with none read. */
  hasNoExpenses: boolean;
}

const initialState: TrackerExpensesState = {
  expenses: [],
  query: null,
  status: 'idle',
  isRead: false,
  hasNoExpenses: false,
};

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
    _userId: computed(() => store._session.user()?.id ?? null),
  })),
  withMethods(store => {
    /** The newest load; an answer of an older one is dropped. */
    let loadRun = 0;
    /** Whose expenses the store holds or is reading. */
    let owner = untracked(store._userId);
    /** The end of the last change asked for. */
    let writes: Promise<unknown> = Promise.resolve();

    const clear = (): void => {
      loadRun++;
      updateState(store, '[expenses] clear', initialState);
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
        ...(hasSameOwner && isSameQuery(state.query, query) ? {} : initialState),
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
     * Writes when the changes before this one are over, shows it, and then reads the last query again. It
     * does not wait for that load, which cannot change how the write ended.
     * @template T
     * @param {T} fallback The answer with nobody signed in, or when it fails or the user changes.
     * @param {(userId: string) => Observable<T>} write The request.
     * @param {(answer: T) => void} show Puts the answer among the expenses.
     * @returns {Promise<T>} What the server answered. Never rejects.
     */
    const enqueue = <T>(
      fallback: T,
      write: (userId: string) => Observable<T>,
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
          const answer = await firstValueFrom(write(userId));

          if (!isSameUser()) {
            return fallback;
          }

          show(answer);
          void reload();

          return answer;
        } catch {
          return fallback;
        }
      });

      writes = run;

      return run;
    };

    const showSaved = (saved: TrackerExpense | null): void => {
      if (saved) {
        apply((expenses, query) => withSavedExpense(expenses, saved, query));
      }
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
          () => apply(expenses => expenses.filter(expense => expense.id !== id))
        );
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
          writes = Promise.resolve();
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
