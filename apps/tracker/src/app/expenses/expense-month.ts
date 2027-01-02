import { formatDate } from '@angular/common';
import { isCalendarDay, lastDayOfMonth, monthOf } from '@plastik/shared/calendar-day';
import { capitalize } from '@plastik/shared/capitalize';
import { TrackerExpensesQuery } from '@plastik/tracker/expenses/data-access';

/**
 * The month that an address asks for.
 * @param {string | undefined} param The `mes` of the address, which can be any text.
 * @param {string} today Today, as `YYYY-MM-DD`.
 * @returns {string} The month, as `YYYY-MM`: the one of today when there is none or it does not exist.
 */
export function monthFromParam(param: string | undefined, today: string): string {
  return param && isCalendarDay(`${param}-01`) ? param : monthOf(today);
}

/**
 * What the store has to read to have a month.
 * @param {string} month The month, as `YYYY-MM`.
 * @returns {TrackerExpensesQuery} Its first and last day, with any amount and any tag.
 */
export function monthQuery(month: string): TrackerExpensesQuery {
  return {
    from: `${month}-01`,
    to: lastDayOfMonth(month),
    minCents: null,
    maxCents: null,
    tags: [],
    tagsMode: 'any',
    withoutTags: [],
  };
}

/**
 * Writes a month: `Desembre de 2026`.
 * @param {string} month The month, as `YYYY-MM`.
 * @param {string} locale The language.
 * @returns {string} The name and the year.
 */
export function monthTitle(month: string, locale: string): string {
  return capitalize(formatDate(`${month}-01`, "LLLL 'de' y", locale), locale);
}
