import { monthOf, monthsBetween } from '@plastik/shared/calendar-day';
import { roundCents } from '@plastik/shared/cents';
import { TrendLine, trendLine } from '@plastik/shared/trend-line';
import { TrackerMonthTotal } from '@plastik/tracker/entities';

/** What a year adds up to, and what its closed months say. */
export interface TrackerYearSummary {
  /** The year, as `YYYY`. */
  readonly year: string;
  /** Every month so far, the current one included. */
  readonly totalCents: number;
  /** How many months the average and the trend rest on. */
  readonly closedMonthCount: number;
  /** The average of the closed months, or null with none. */
  readonly averageCents: number | null;
  /** The trend of the closed months, position 0 being the first; null with fewer than three. */
  readonly trend: TrendLine | null;
}

/**
 * Sums up each year from its month totals. A month with no total counts as zero; the current month
 * counts in its year, and in neither the average nor the trend.
 * @param {readonly Pick<TrackerMonthTotal, 'month' | 'totalCents'>[]} totals The totals, in any order.
 * Several of the same month add up; one of a month still to come is left out.
 * @param {string} firstMonth The first month with any expense, as `YYYY-MM`. With filtered totals it is
 * still that of all the expenses, so that the months the filter leaves empty count as zero.
 * @param {string} today Today, as `YYYY-MM-DD`.
 * @returns {TrackerYearSummary[]} The years, the latest first.
 */
export function summarizeYears(
  totals: readonly Pick<TrackerMonthTotal, 'month' | 'totalCents'>[],
  firstMonth: string,
  today: string
): TrackerYearSummary[] {
  const currentMonth = monthOf(today);
  const centsByMonth = new Map<string, number>();

  for (const { month, totalCents } of totals) {
    centsByMonth.set(month, (centsByMonth.get(month) ?? 0) + totalCents);
  }

  const start = [firstMonth, ...centsByMonth.keys()].sort()[0];
  const months = monthsBetween(`${start}-01`, today);
  const years = [...new Set(months.map(month => month.slice(0, 4)))].reverse();
  const centsOf = (list: string[]) => list.map(month => centsByMonth.get(month) ?? 0);

  return years.map(year => {
    const ofYear = months.filter(month => month.startsWith(year));
    const closed = centsOf(ofYear.filter(month => month < currentMonth));

    return {
      year,
      totalCents: sum(centsOf(ofYear)),
      closedMonthCount: closed.length,
      averageCents: closed.length > 0 ? roundCents(sum(closed) / closed.length) : null,
      trend: trendLine(closed),
    };
  });
}

/**
 * Adds numbers up.
 * @param {readonly number[]} numbers The numbers.
 * @returns {number} The sum, 0 with none.
 */
function sum(numbers: readonly number[]): number {
  return numbers.reduce((total, number) => total + number, 0);
}
