import { TrackerExpense } from '@plastik/tracker/entities';

import { isPlannedExpense } from './planned';

/**
 * What some expenses add up to. Each one counts once, however many tags it has, and a planned one
 * does not count until its day.
 * @param {readonly Pick<TrackerExpense, 'date' | 'amountCents'>[]} expenses The expenses.
 * @param {string} today Today, as `YYYY-MM-DD`.
 * @returns {number} The cents; negative when the refunds weigh more.
 */
export function totalExpenseCents(
  expenses: readonly Pick<TrackerExpense, 'date' | 'amountCents'>[],
  today: string
): number {
  return expenses.reduce(
    (sum, expense) => (isPlannedExpense(expense, today) ? sum : sum + expense.amountCents),
    0
  );
}
