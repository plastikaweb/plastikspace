import { TrackerExpense } from '@plastik/tracker/entities';
import type PocketBase from 'pocketbase';

/** Which expenses to read. Both ends of each range are included, and a null end leaves it open. */
export interface TrackerExpensesQuery {
  /** The first day, as `YYYY-MM-DD`. */
  readonly from: string | null;
  /** The last day. One still to come brings the planned expenses too. */
  readonly to: string | null;
  /** The least amount, in cents and with no sign: a refund of 39.90 € is found as 39.90 €. */
  readonly minCents: number | null;
  /** The greatest amount, in cents and with no sign. */
  readonly maxCents: number | null;
}

/** What is not in the bin, in the filters of PocketBase. */
export const NOT_IN_BIN = 'deletedAt = ""';

/**
 * The PocketBase filter of a query. It never includes what is in the bin.
 * @param {TrackerExpensesQuery} query The query.
 * @param {PocketBase['filter']} bind What quotes the values: `filter()` of the SDK.
 * @returns {string} The filter.
 */
export function trackerExpensesFilter(
  { from, to, minCents, maxCents }: TrackerExpensesQuery,
  bind: PocketBase['filter']
): string {
  return [
    NOT_IN_BIN,
    ...(from === null ? [] : [bind('date >= {:from}', { from })]),
    ...(to === null ? [] : [bind('date <= {:to}', { to })]),
    ...(minCents === null
      ? []
      : [
          bind('(amountCents >= {:min} || amountCents <= {:negative})', {
            min: minCents,
            negative: -minCents,
          }),
        ]),
    ...(maxCents === null
      ? []
      : [
          bind('amountCents <= {:max} && amountCents >= {:negative}', {
            max: maxCents,
            negative: -maxCents,
          }),
        ]),
  ].join(' && ');
}

/**
 * Whether an expense is one of a query, as `trackerExpensesFilter` asks it to the server.
 * @param {TrackerExpense} expense The expense.
 * @param {TrackerExpensesQuery} query The query.
 * @returns {boolean} False for what is in the bin.
 */
export function isInTrackerExpensesQuery(
  { date, amountCents, deletedAt }: TrackerExpense,
  { from, to, minCents, maxCents }: TrackerExpensesQuery
): boolean {
  const cents = Math.abs(amountCents);

  return (
    !deletedAt &&
    (from === null || date >= from) &&
    (to === null || date <= to) &&
    (minCents === null || cents >= minCents) &&
    (maxCents === null || cents <= maxCents)
  );
}

/**
 * Puts a saved expense in its place among the ones of a query. One that is out of it goes.
 * @param {readonly TrackerExpense[]} expenses The expenses, the latest first.
 * @param {TrackerExpense} saved What the server answered.
 * @param {TrackerExpensesQuery} query The query.
 * @returns {TrackerExpense[]} Another list, in the order of the server.
 */
export function withSavedExpense(
  expenses: readonly TrackerExpense[],
  saved: TrackerExpense,
  query: TrackerExpensesQuery
): TrackerExpense[] {
  const others = expenses.filter(({ id }) => id !== saved.id);

  return isInTrackerExpensesQuery(saved, query) ? [...others, saved].sort(compareLatest) : others;
}

/**
 * The order of the server: `-date,-created,-id`.
 * @param {TrackerExpense} one An expense.
 * @param {TrackerExpense} other Another one.
 * @returns {number} Negative when the first one goes before.
 */
function compareLatest(one: TrackerExpense, other: TrackerExpense): number {
  return (
    compareText(other.date, one.date) ||
    compareText(String(other.created), String(one.created)) ||
    compareText(other.id, one.id)
  );
}

/**
 * Compares two texts by their characters, as the server does, and not by the rules of a language.
 * @param {string} one A text.
 * @param {string} other Another one.
 * @returns {number} Negative when the first one goes before.
 */
export function compareText(one: string, other: string): number {
  return Number(one > other) - Number(one < other);
}
