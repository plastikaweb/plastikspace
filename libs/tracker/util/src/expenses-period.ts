import { formatDate } from '@angular/common';
import {
  addDays,
  addMonths,
  daysBetween,
  lastDayOfMonth,
  monthOf,
  monthsBetween,
} from '@plastik/shared/calendar-day';
import { capitalize } from '@plastik/shared/capitalize';
import { TrackerExpense, TrackerExpensesQuery } from '@plastik/tracker/entities';

import { averageExpense, TrackerAverage } from './average';

/**
 * The days that a list of expenses covers. The last 12 months move with today, and a null end of a
 * range leaves it open.
 */
export type TrackerExpensesPeriod =
  | { readonly kind: 'month'; readonly month: string }
  | { readonly kind: 'year'; readonly year: string }
  | { readonly kind: 'last-12-months' }
  | { readonly kind: 'all' }
  | { readonly kind: 'range'; readonly from: string | null; readonly to: string | null };

/** The first and the last day of a period, both included. A null one leaves that end open. */
export type TrackerPeriodDays = Pick<TrackerExpensesQuery, 'from' | 'to'>;

/** The name of a period: a text of the application, and what goes in it. */
export interface TrackerPeriodTitle {
  readonly key: string;
  readonly params: Readonly<Record<string, string>>;
}

/** A period that is one tap away, with the key of its text. */
export interface TrackerPeriodChoice {
  readonly key: string;
  readonly period: TrackerExpensesPeriod;
}

/**
 * The periods that are one tap away.
 * @param {string} today Today, as `YYYY-MM-DD`.
 * @returns {TrackerPeriodChoice[]} The periods.
 */
export function periodChoices(today: string): TrackerPeriodChoice[] {
  const lastMonth = monthOf(addMonths(`${monthOf(today)}-01`, -1));

  return [
    { key: 'expenses.period.thisMonth', period: { kind: 'month', month: monthOf(today) } },
    { key: 'expenses.period.lastMonth', period: { kind: 'month', month: lastMonth } },
    { key: 'expenses.period.last12Months', period: { kind: 'last-12-months' } },
    { key: 'expenses.period.thisYear', period: { kind: 'year', year: today.slice(0, 4) } },
  ];
}

/**
 * The period of two days, by its name when it is a whole month or a whole year.
 * @param {string | null} from The first day, as `YYYY-MM-DD`.
 * @param {string | null} to The last day, not before the first one.
 * @returns {TrackerExpensesPeriod} The period. The last 12 months stay as a range: an address with their
 * dates has to open the same days tomorrow.
 */
export function periodOf(from: string | null, to: string | null): TrackerExpensesPeriod {
  if (from === null && to === null) {
    return { kind: 'all' };
  }

  if (from !== null && from === `${monthOf(from)}-01` && to === lastDayOfMonth(monthOf(from))) {
    return { kind: 'month', month: monthOf(from) };
  }

  const year = from?.slice(0, 4) ?? '';

  return from === `${year}-01-01` && to === `${year}-12-31`
    ? { kind: 'year', year }
    : { kind: 'range', from, to };
}

/**
 * The days of a period.
 * @param {TrackerExpensesPeriod} period The period.
 * @param {string} today Today, as `YYYY-MM-DD`.
 * @returns {TrackerPeriodDays} Its first and its last day.
 */
export function periodDays(period: TrackerExpensesPeriod, today: string): TrackerPeriodDays {
  switch (period.kind) {
    case 'month':
      return { from: `${period.month}-01`, to: lastDayOfMonth(period.month) };
    case 'year':
      return { from: `${period.year}-01-01`, to: `${period.year}-12-31` };
    case 'last-12-months':
      return { from: addDays(addMonths(today, -12), 1), to: today };
    case 'all':
      return { from: null, to: null };
    case 'range':
      return { from: period.from, to: period.to };
  }
}

/**
 * Whether two periods are the same one. This year and the last 12 months are not, even on the 31st of
 * December, when they have the same days.
 * @param {TrackerExpensesPeriod} one A period.
 * @param {TrackerExpensesPeriod} other Another one.
 * @returns {boolean} True for the same kind with the same days.
 */
export function isSamePeriod(one: TrackerExpensesPeriod, other: TrackerExpensesPeriod): boolean {
  return (
    one.kind === other.kind &&
    (one.kind !== 'month' || one.month === (other as typeof one).month) &&
    (one.kind !== 'year' || one.year === (other as typeof one).year) &&
    (one.kind !== 'range' ||
      (one.from === (other as typeof one).from && one.to === (other as typeof one).to))
  );
}

/**
 * Whether a period has days of more than one month.
 * @param {TrackerPeriodDays} days Its days.
 * @returns {boolean} True with an open end.
 */
export function hasSeveralMonths({ from, to }: TrackerPeriodDays): boolean {
  return from === null || to === null || monthOf(from) !== monthOf(to);
}

/**
 * The period of the same length that goes before or after another one, with no day between them.
 * @param {TrackerExpensesPeriod} period The period.
 * @param {number} count How many periods after it, negative for before.
 * @param {string} today Today, as `YYYY-MM-DD`.
 * @returns {TrackerExpensesPeriod | null} The period, or null for one with an open end, which has no
 * length.
 */
export function movePeriod(
  period: TrackerExpensesPeriod,
  count: number,
  today: string
): TrackerExpensesPeriod | null {
  const { from, to } = periodDays(period, today);

  if (from === null || to === null) {
    return null;
  }

  const months = wholeMonths(from, to);
  const dayCount = daysBetween(from, to) + 1;
  const moved =
    months === null
      ? { from: addDays(from, count * dayCount), to: addDays(to, count * dayCount) }
      : {
          from: addMonths(from, count * months),
          to: addDays(addMonths(from, (count + 1) * months), -1),
        };
  const lastYear = periodDays({ kind: 'last-12-months' }, today);

  // Somebody who goes back from the last 12 months and forth again finds them by their name.
  return period.kind !== 'year' && moved.from === lastYear.from && moved.to === lastYear.to
    ? { kind: 'last-12-months' }
    : periodOf(moved.from, moved.to);
}

/**
 * How many months go from one day to another, such as from the 15th to the 14th.
 * @param {string} from The first day, as `YYYY-MM-DD`.
 * @param {string} to The last day, included.
 * @returns {number | null} The months, or null when some days are left over, or when moving by months
 * would not come back to the same days: some months have no 29th, 30th or 31st.
 */
function wholeMonths(from: string, to: string): number | null {
  const touched = monthsBetween(from, to).length;
  const isInEveryMonth = from.slice(8) <= '28';
  const isInEveryYear = !from.endsWith('-02-29');

  return (
    [touched - 1, touched].find(
      months =>
        months > 0 &&
        addDays(addMonths(from, months), -1) === to &&
        (isInEveryMonth || (isInEveryYear && months % 12 === 0))
    ) ?? null
  );
}

/**
 * The name of a period: «Desembre de 2026», «Any 2026», «3 nov. – 15 des. 2026».
 * @param {TrackerExpensesPeriod} period The period.
 * @param {string} locale The language.
 * @returns {TrackerPeriodTitle} The key of its text and what goes in it.
 */
export function periodTitle(period: TrackerExpensesPeriod, locale: string): TrackerPeriodTitle {
  switch (period.kind) {
    case 'month':
      return { key: 'expenses.period.dates', params: { dates: monthTitle(period.month, locale) } };
    case 'year':
      return { key: 'expenses.period.year', params: { year: period.year } };
    case 'last-12-months':
      return { key: 'expenses.period.last12Months', params: {} };
    case 'all':
      return { key: 'expenses.period.all', params: {} };
    case 'range':
      return rangeTitle(period, locale);
  }
}

/**
 * Writes a month: «Desembre de 2026».
 * @param {string} month The month, as `YYYY-MM`.
 * @param {string} locale The language.
 * @returns {string} The name and the year.
 */
export function monthTitle(month: string, locale: string): string {
  return capitalize(formatDate(`${month}-01`, "LLLL 'de' y", locale), locale);
}

/**
 * The name of some days. The month and the year go once when both ends share them.
 * @param {TrackerPeriodDays} days The days, with one end at least.
 * @param {string} locale The language.
 * @returns {TrackerPeriodTitle} The key of its text and what goes in it.
 */
function rangeTitle({ from, to }: TrackerPeriodDays, locale: string): TrackerPeriodTitle {
  const write = (day: string, format = 'd LLL y'): string => formatDate(day, format, locale);

  if (from === null || to === null) {
    const day = from ?? to ?? '';

    return {
      key: from === null ? 'expenses.period.until' : 'expenses.period.since',
      params: {
        // In Catalan the article loses its vowel before «1» and «11»: «des de l’1», «des del 2».
        article: ['01', '11'].includes(day.slice(8)) ? 'elided' : 'full',
        dates: write(day),
      },
    };
  }

  const shared = [
    { isShared: from === to, format: '' },
    { isShared: monthOf(from) === monthOf(to), format: 'd' },
    { isShared: from.slice(0, 4) === to.slice(0, 4), format: 'd LLL' },
  ].find(({ isShared }) => isShared);
  const start = shared?.format === '' ? '' : `${write(from, shared?.format)} – `;

  return { key: 'expenses.period.dates', params: { dates: `${start}${write(to)}` } };
}

/**
 * The average of the expenses of a period. An open end closes with the oldest expense, or with today.
 * @param {readonly Pick<TrackerExpense, 'date' | 'amountCents'>[]} expenses The expenses of the period.
 * @param {TrackerPeriodDays} days The days of the period.
 * @param {string} today Today, as `YYYY-MM-DD`.
 * @returns {TrackerAverage | null} The average, or null with no expense, or with fewer than two days gone
 * by.
 */
export function averageOfDays(
  expenses: readonly Pick<TrackerExpense, 'date' | 'amountCents'>[],
  { from, to }: TrackerPeriodDays,
  today: string
): TrackerAverage | null {
  if (expenses.length === 0) {
    return null;
  }

  const oldest = expenses.reduce((day, { date }) => (date < day ? date : day), today);

  return averageExpense(expenses, { from: from ?? oldest, to: to ?? today }, today);
}
