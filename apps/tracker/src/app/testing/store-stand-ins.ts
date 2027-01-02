import { computed, signal } from '@angular/core';
import { TrackerExpense, TrackerExpensesQuery, TrackerTag } from '@plastik/tracker/entities';
import {
  isInTrackerExpensesQuery,
  TrackerBinEmptying,
  TrackerExpenseInput,
  TrackerExpensesLoadStatus,
} from '@plastik/tracker/expenses/data-access';
import { TrackerTagsLoadStatus } from '@plastik/tracker/tags/data-access';
import { isPlannedExpense, totalExpenseCents } from '@plastik/tracker/util';

import { TODAY } from './records';

/**
 * Stands in for the store of the expenses. It keeps them in memory, the bin too, and shows the ones of
 * the query, as the real one does.
 * @param {TrackerExpense[]} initial Every expense of the user, the latest first.
 * @returns {object} The store.
 */
export function createAppExpensesStore(initial: TrackerExpense[]) {
  const all = signal(initial);
  const today = signal(TODAY);
  const query = signal<TrackerExpensesQuery | null>(null);
  const status = signal<TrackerExpensesLoadStatus>('idle');
  const isRead = signal(false);
  const expenses = computed(() => {
    const asked = query();

    return all().filter(
      expense => isRead() && asked !== null && isInTrackerExpensesQuery(expense, asked)
    );
  });
  const answer = { next: 'loaded' as TrackerExpensesLoadStatus };
  const binStatus = signal<TrackerExpensesLoadStatus>('idle');
  const isBinRead = signal(false);
  const binnedExpenses = computed(() =>
    all().filter(({ deletedAt }) => isBinRead() && deletedAt !== '')
  );
  const finish = (): void => {
    status.set(answer.next);
    isRead.update(was => was || answer.next === 'loaded');
  };

  return {
    all,
    /** How the next loads end. With `loading` they do not. */
    answer,
    today,
    query,
    status,
    isRead,
    expenses,
    hasNoExpenses: computed(() => isRead() && !all().some(({ deletedAt }) => !deletedAt)),
    spentExpenses: computed(() => expenses().filter(one => !isPlannedExpense(one, today()))),
    plannedExpenses: computed(() => expenses().filter(one => isPlannedExpense(one, today()))),
    totalCents: computed(() => totalExpenseCents(expenses(), today())),
    load: vi.fn(async (asked: TrackerExpensesQuery) => {
      isRead.set(false);
      query.set(asked);
      finish();
    }),
    reload: vi.fn(async () => finish()),
    binnedExpenses,
    binStatus,
    isBinRead,
    loadBin: vi.fn(async () => {
      binStatus.set(answer.next);
      isBinRead.update(was => was || answer.next === 'loaded');
    }),
    emptyBin: vi.fn(async (ids: readonly string[]): Promise<TrackerBinEmptying> => {
      all.update(list => list.filter(({ id }) => !ids.includes(id)));

      return { deleted: ids.length, failed: 0 };
    }),
    purgeExpired: vi.fn(async () => undefined),
    create: vi.fn(async (_fields: TrackerExpenseInput): Promise<TrackerExpense | null> => null),
    remove: vi.fn(async (_id: string): Promise<boolean> => true),
    update: vi.fn(
      async (id: string, changes: Partial<TrackerExpenseInput>): Promise<TrackerExpense | null> => {
        all.update(list => list.map(one => (one.id === id ? { ...one, ...changes } : one)));

        return all().find(one => one.id === id) ?? null;
      }
    ),
  };
}

/**
 * Stands in for the store of the tags.
 * @param {TrackerTag[]} initial The tags of the user.
 * @returns {object} The store.
 */
export function createAppTagsStore(initial: TrackerTag[]) {
  const tags = signal(initial);
  const status = signal<TrackerTagsLoadStatus>('loaded');

  return {
    tags,
    status,
    isRead: computed(() => status() === 'loaded' || tags().length > 0),
    uses: signal<Record<string, number> | null>(null),
    load: vi.fn(async (): Promise<void> => undefined),
  };
}
