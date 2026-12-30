import { TrackerExpense } from '@plastik/tracker/entities';

/**
 * Whether an expense is still to come. It counts in no total until its day arrives, and no field
 * marks it: the date alone says so.
 * @param {Pick<TrackerExpense, 'date'>} expense The expense.
 * @param {string} today Today, as `YYYY-MM-DD`.
 * @returns {boolean} False for one dated today.
 */
export function isPlannedExpense(expense: Pick<TrackerExpense, 'date'>, today: string): boolean {
  return expense.date > today;
}
