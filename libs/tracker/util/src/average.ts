import { daysBetween, lastDayOfMonth, monthOf, monthsBetween } from '@plastik/shared/calendar-day';
import { roundCents } from '@plastik/shared/cents';
import { TrackerExpense } from '@plastik/tracker/entities';

/** The days a report covers, both included, as `YYYY-MM-DD`. */
export interface TrackerPeriod {
  readonly from: string;
  readonly to: string;
}

/** What is spent on average, and over how many months or days. */
export interface TrackerAverage {
  readonly per: 'month' | 'day';
  readonly cents: number;
  readonly count: number;
}

/**
 * The months that lie whole inside a period and are already over.
 * @param {TrackerPeriod} period The period.
 * @param {string} today Today, as `YYYY-MM-DD`. Its month is not over, not even on its last day.
 * @returns {string[]} The months in order, as `YYYY-MM`.
 */
export function closedMonths({ from, to }: TrackerPeriod, today: string): string[] {
  return monthsBetween(from, to).filter(
    month => `${month}-01` >= from && lastDayOfMonth(month) <= to && month < monthOf(today)
  );
}

/**
 * The average of a period. It goes by month over its closed months, one with no expenses included, or
 * by day over the days gone by when it has no closed month or lies within a single one.
 * @param {readonly Pick<TrackerExpense, 'date' | 'amountCents'>[]} expenses The expenses. Those outside
 * the period and the planned ones are left out.
 * @param {TrackerPeriod} period The period.
 * @param {string} today Today, as `YYYY-MM-DD`.
 * @returns {TrackerAverage | null} The average, or null with fewer than two days gone by.
 */
export function averageExpense(
  expenses: readonly Pick<TrackerExpense, 'date' | 'amountCents'>[],
  period: TrackerPeriod,
  today: string
): TrackerAverage | null {
  const { from } = period;
  const months = monthOf(from) === monthOf(period.to) ? [] : closedMonths(period, today);

  if (months.length > 0) {
    const closed = new Set(months);
    const cents = sumCents(expenses.filter(({ date }) => closed.has(monthOf(date))));

    return { per: 'month', cents: roundCents(cents / months.length), count: months.length };
  }

  const lastDay = period.to < today ? period.to : today;
  const dayCount = daysBetween(from, lastDay) + 1;

  if (dayCount < 2) {
    return null;
  }

  const cents = sumCents(expenses.filter(({ date }) => date >= from && date <= lastDay));

  return { per: 'day', cents: roundCents(cents / dayCount), count: dayCount };
}

/**
 * What some expenses add up to.
 * @param {readonly Pick<TrackerExpense, 'amountCents'>[]} expenses The expenses.
 * @returns {number} The cents.
 */
function sumCents(expenses: readonly Pick<TrackerExpense, 'amountCents'>[]): number {
  return expenses.reduce((sum, { amountCents }) => sum + amountCents, 0);
}
