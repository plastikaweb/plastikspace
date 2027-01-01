import { addDays, daysBetween, isCalendarDay } from '@plastik/shared/calendar-day';
import { TrackerExpense } from '@plastik/tracker/entities';
import type PocketBase from 'pocketbase';

import { compareText } from './tracker-expenses-filter';

/** How many days an expense stays in the bin. On the last one it can still be recovered. */
export const TRACKER_BIN_DAYS = 30;

/** What is in the bin, in the filters of PocketBase. */
export const IN_BIN = 'deletedAt != ""';

type BinnedExpense = Pick<TrackerExpense, 'deletedAt'>;

/**
 * Whether the time of an expense in the bin is over, and it can be deleted for good.
 * @param {BinnedExpense} expense The expense.
 * @param {string} today Today, as `YYYY-MM-DD`.
 * @returns {boolean} False for an expense that is not in the bin: an empty text sorts before any date.
 */
export function isExpiredInBin({ deletedAt }: BinnedExpense, today: string): boolean {
  return isCalendarDay(deletedAt) && deletedAt < addDays(today, -TRACKER_BIN_DAYS);
}

/**
 * The PocketBase filter of what `isExpiredInBin` says.
 * @param {string} today Today, as `YYYY-MM-DD`.
 * @param {PocketBase['filter']} bind What quotes the values: `filter()` of the SDK.
 * @returns {string} The filter.
 */
export function expiredInBinFilter(today: string, bind: PocketBase['filter']): string {
  return `${IN_BIN} && ${bind('deletedAt < {:limit}', { limit: addDays(today, -TRACKER_BIN_DAYS) })}`;
}

/**
 * How many days an expense of the bin has left.
 * @param {BinnedExpense} expense The expense.
 * @param {string} today Today, as `YYYY-MM-DD`.
 * @returns {number} Zero on its last day.
 */
export function daysLeftInBin({ deletedAt }: BinnedExpense, today: string): number {
  const days = TRACKER_BIN_DAYS - daysBetween(deletedAt, today);

  // Another device can be on a day that has not come here yet.
  return Math.min(TRACKER_BIN_DAYS, Math.max(0, days));
}

/**
 * Puts a saved expense in its place in the bin, or takes it out when it is no longer there.
 * @param {readonly TrackerExpense[]} binned The bin, the last one deleted first.
 * @param {TrackerExpense} saved What the server answered.
 * @returns {TrackerExpense[]} Another list, in the order of the server.
 */
export function withBinnedExpense(
  binned: readonly TrackerExpense[],
  saved: TrackerExpense
): TrackerExpense[] {
  const others = binned.filter(({ id }) => id !== saved.id);

  return saved.deletedAt ? [...others, saved].sort(compareLastDeleted) : others;
}

/**
 * The order of the server: `-deletedAt,-updated,-id`.
 * @param {TrackerExpense} one An expense.
 * @param {TrackerExpense} other Another one.
 * @returns {number} Negative when the first one goes before.
 */
function compareLastDeleted(one: TrackerExpense, other: TrackerExpense): number {
  return (
    compareText(other.deletedAt, one.deletedAt) ||
    compareText(String(other.updated), String(one.updated)) ||
    compareText(other.id, one.id)
  );
}
