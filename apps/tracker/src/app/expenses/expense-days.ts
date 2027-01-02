import { monthOf } from '@plastik/shared/calendar-day';
import { TrackerExpense, TrackerTag } from '@plastik/tracker/entities';

/** An expense with what the list needs to paint it. */
export interface ListedExpense {
  readonly expense: TrackerExpense;
  /** Its tags, in the order it has them. */
  readonly tags: readonly TrackerTag[];
  /** Whether its day is still to come. */
  readonly isPlanned: boolean;
}

/**
 * Puts next to an expense what its row needs.
 * @param {TrackerExpense} expense The expense.
 * @param {ReadonlyMap<string, TrackerTag>} tagsById The tags of the user.
 * @param {boolean} isPlanned Whether its day is still to come.
 * @returns {ListedExpense} The expense, without the tags that are not there.
 */
export function listExpense(
  expense: TrackerExpense,
  tagsById: ReadonlyMap<string, TrackerTag>,
  isPlanned: boolean
): ListedExpense {
  const tags = expense.tags
    .map(id => tagsById.get(id))
    .filter((tag): tag is TrackerTag => tag !== undefined);

  return { expense, tags, isPlanned };
}

/** The expenses of one day. */
export interface ExpenseDay {
  /** The day, as `YYYY-MM-DD`. */
  readonly date: string;
  readonly expenses: readonly ListedExpense[];
  /** What they add up to, in cents. Null with a single one, which already says it. */
  readonly totalCents: number | null;
}

/**
 * Groups expenses by day.
 * @param {readonly ListedExpense[]} expenses The expenses, already sorted by day.
 * @returns {ExpenseDay[]} The days that have any, in the same order.
 */
export function groupByDay(expenses: readonly ListedExpense[]): ExpenseDay[] {
  const groups = new Map<string, ListedExpense[]>();

  for (const listed of expenses) {
    const { date } = listed.expense;
    const group = groups.get(date);

    if (group) {
      group.push(listed);
    } else {
      groups.set(date, [listed]);
    }
  }

  return [...groups].map(([date, group]) => ({
    date,
    expenses: group,
    totalCents:
      group.length > 1 ? group.reduce((sum, { expense }) => sum + expense.amountCents, 0) : null,
  }));
}

/** The days of one month. */
export interface ExpenseMonth {
  /** The month, as `YYYY-MM`. */
  readonly month: string;
  readonly days: readonly ExpenseDay[];
  /** What its expenses add up to, in cents. */
  readonly totalCents: number;
}

/**
 * Groups days by month.
 * @param {readonly ExpenseDay[]} days The days, already sorted.
 * @returns {ExpenseMonth[]} The months that have any, in the same order.
 */
export function groupByMonth(days: readonly ExpenseDay[]): ExpenseMonth[] {
  const groups = new Map<string, ExpenseDay[]>();

  for (const day of days) {
    const month = monthOf(day.date);

    groups.set(month, [...(groups.get(month) ?? []), day]);
  }

  return [...groups].map(([month, group]) => ({
    month,
    days: group,
    totalCents: group
      .flatMap(({ expenses }) => expenses)
      .reduce((sum, { expense }) => sum + expense.amountCents, 0),
  }));
}

/**
 * What an expense is called: its concept or, without one, its tags.
 * @param {ListedExpense} listed The expense.
 * @returns {string} The name.
 */
export function expenseTitle({ expense, tags }: ListedExpense): string {
  return expense.name.trim() || tags.map(({ name }) => name).join(', ');
}
