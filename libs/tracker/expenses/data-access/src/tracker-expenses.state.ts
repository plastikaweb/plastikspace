import { BasePocketBaseEntityNameless } from '@plastik/core/entities';
import { TrackerExpense } from '@plastik/tracker/entities';

import { TrackerExpensesQuery } from './tracker-expenses-filter';

/** What a new expense says. Its owner is whoever is signed in. */
export type TrackerExpenseInput = Omit<
  TrackerExpense,
  keyof BasePocketBaseEntityNameless | 'owner'
>;

/** Where a load stands. */
export type TrackerExpensesLoadStatus = 'idle' | 'loading' | 'loaded' | 'error';

/** How emptying the bin ended, in expenses. */
export interface TrackerBinEmptying {
  /** The ones that are gone, whoever deleted them. */
  readonly deleted: number;
  /** The ones that could not be deleted, and are still there. */
  readonly failed: number;
}

interface TrackerExpensesListState {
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

interface TrackerBinState {
  /** The bin as it was read. What the screens see is `binnedExpenses`. */
  _binned: TrackerExpense[];
  binStatus: TrackerExpensesLoadStatus;
  /** Whether the bin has been read: a later load may be out, or have failed. */
  isBinRead: boolean;
}

export type TrackerExpensesState = TrackerExpensesListState & TrackerBinState;

export const initialList: TrackerExpensesListState = {
  expenses: [],
  query: null,
  status: 'idle',
  isRead: false,
  hasNoExpenses: false,
};

export const initialState: TrackerExpensesState = {
  ...initialList,
  _binned: [],
  binStatus: 'idle',
  isBinRead: false,
};

/**
 * What the state holds once the bin has been read.
 * @param {TrackerExpense[]} binned What was in it.
 * @returns {TrackerBinState} The state of the bin.
 */
export function readBin(binned: TrackerExpense[]): TrackerBinState {
  return { _binned: binned, binStatus: 'loaded', isBinRead: true };
}

/**
 * Whether two queries ask for the same expenses. Both come from `normalizedQuery`.
 * @param {TrackerExpensesQuery | null} one A query.
 * @param {TrackerExpensesQuery} other Another one.
 * @returns {boolean} False when there is no first query.
 */
export function isSameQuery(
  one: TrackerExpensesQuery | null,
  other: TrackerExpensesQuery
): boolean {
  return (
    one !== null &&
    one.from === other.from &&
    one.to === other.to &&
    one.minCents === other.minCents &&
    one.maxCents === other.maxCents &&
    one.tagsMode === other.tagsMode &&
    hasSameIds(one.tags, other.tags) &&
    hasSameIds(one.withoutTags, other.withoutTags)
  );
}

/**
 * Whether two lists have the same ids in the same order.
 * @param {readonly string[]} one A list.
 * @param {readonly string[]} other Another one.
 * @returns {boolean} True with both empty.
 */
function hasSameIds(one: readonly string[], other: readonly string[]): boolean {
  return one.length === other.length && one.every((id, index) => id === other[index]);
}
