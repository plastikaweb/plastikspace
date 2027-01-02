import { ParamMap, Params } from '@angular/router';
import { isCalendarDay, monthOf } from '@plastik/shared/calendar-day';
import { TrackerExpensesQuery } from '@plastik/tracker/entities';

import { isSamePeriod, periodDays, periodOf, TrackerExpensesPeriod } from './expenses-period';

/** What the address of a list of expenses asks for: a period, and which of its expenses. */
export interface TrackerExpensesFilter extends Omit<TrackerExpensesQuery, 'from' | 'to'> {
  readonly period: TrackerExpensesPeriod;
}

/**
 * How many tags an address can have, the ones to leave out included. PocketBase refuses a filter of over
 * 3,500 characters, which comes at about 118 tags with both dates.
 */
export const TRACKER_MAX_FILTER_TAGS = 100;

/** The largest amount that an address takes. */
export const TRACKER_MAX_FILTER_CENTS = 999_999_999;

/** The first and the last day that an address takes. */
export const TRACKER_FILTER_DAYS = { first: '1900-01-01', last: '2999-12-31' } as const;

const ID = /^[a-z0-9]{15}$/;
const CENTS = /^\d{1,9}$/;

/**
 * Reads the filter of an address, which can have anything in it. What makes no sense does not count.
 * @param {ParamMap} params The query of the address.
 * @param {string} today Today, as `YYYY-MM-DD`.
 * @returns {TrackerExpensesFilter} The filter. With no period, the one of the month of today.
 */
export function filterFromParams(params: ParamMap, today: string): TrackerExpensesFilter {
  const [minCents, maxCents] = inOrder(centsOf(params.get('min')), centsOf(params.get('max')));
  const wanted = idsOf(params, 'tags');
  const unwanted = idsOf(params, 'withoutTags').filter(id => !wanted.includes(id));
  // Only some of them would give a total that looks right and is not.
  const isTooLong = wanted.length + unwanted.length > TRACKER_MAX_FILTER_TAGS;
  const tags = isTooLong ? [] : wanted;

  return {
    period: periodFromParams(params, today),
    minCents,
    maxCents,
    tags,
    tagsMode: tags.length > 1 && params.get('tagsMode') === 'all' ? 'all' : 'any',
    withoutTags: isTooLong ? [] : unwanted,
  };
}

/**
 * Writes a filter in the query of an address, with nothing that goes without saying.
 * @param {TrackerExpensesFilter} filter The filter.
 * @param {string} today Today, as `YYYY-MM-DD`.
 * @returns {Params} The whole query: it takes the place of the one there was.
 */
export function filterToParams(
  { period, minCents, maxCents, tags, tagsMode, withoutTags }: TrackerExpensesFilter,
  today: string
): Params {
  return {
    ...periodToParams(period, today),
    ...(tags.length > 0 && { tags: tags.join(',') }),
    ...(tags.length > 1 && tagsMode === 'all' && { tagsMode }),
    ...(withoutTags.length > 0 && { withoutTags: withoutTags.join(',') }),
    ...(minCents !== null && { min: minCents }),
    ...(maxCents !== null && { max: maxCents }),
  };
}

/**
 * Writes a period in the query of an address.
 * @param {TrackerExpensesPeriod} period The period.
 * @param {string} today Today, as `YYYY-MM-DD`.
 * @returns {Params} Nothing for the month of today, which opens without asking.
 */
export function periodToParams(period: TrackerExpensesPeriod, today: string): Params {
  switch (period.kind) {
    case 'month':
      return period.month === monthOf(today) ? {} : { month: period.month };
    case 'year':
      return { year: period.year };
    case 'last-12-months':
    case 'all':
      return { period: period.kind };
    case 'range':
      return {
        ...(period.from !== null && { from: period.from }),
        ...(period.to !== null && { to: period.to }),
      };
  }
}

/**
 * What the store has to read to have the expenses of a filter.
 * @param {TrackerExpensesFilter} filter The filter.
 * @param {string} today Today, as `YYYY-MM-DD`.
 * @returns {TrackerExpensesQuery} The same filter, with the days of its period.
 */
export function filterQuery(
  { period, ...others }: TrackerExpensesFilter,
  today: string
): TrackerExpensesQuery {
  return { ...periodDays(period, today), ...others };
}

/**
 * How many filters there are besides the period: each tag is one, and both ends of the amount are one.
 * @param {TrackerExpensesFilter} filter The filter.
 * @returns {number} How many.
 */
export function filterCount({
  tags,
  withoutTags,
  minCents,
  maxCents,
}: TrackerExpensesFilter): number {
  return tags.length + withoutTags.length + (minCents === null && maxCents === null ? 0 : 1);
}

/**
 * A filter that only asks for a period.
 * @param {TrackerExpensesPeriod} period The period.
 * @returns {TrackerExpensesFilter} The filter.
 */
export function onlyPeriod(period: TrackerExpensesPeriod): TrackerExpensesFilter {
  return { period, minCents: null, maxCents: null, tags: [], tagsMode: 'any', withoutTags: [] };
}

/**
 * Whether two filters are the same one.
 * @param {TrackerExpensesFilter} one A filter.
 * @param {TrackerExpensesFilter} other Another one.
 * @returns {boolean} True with the same tags in the same order.
 */
export function isSameFilter(one: TrackerExpensesFilter, other: TrackerExpensesFilter): boolean {
  return (
    isSamePeriod(one.period, other.period) &&
    one.minCents === other.minCents &&
    one.maxCents === other.maxCents &&
    one.tagsMode === other.tagsMode &&
    one.tags.join() === other.tags.join() &&
    one.withoutTags.join() === other.withoutTags.join()
  );
}

/**
 * The period of an address. Two dates win over a named period, then a year, then a month.
 * @param {ParamMap} params The query of the address.
 * @param {string} today Today, as `YYYY-MM-DD`.
 * @returns {TrackerExpensesPeriod} The period, or the month of today.
 */
function periodFromParams(params: ParamMap, today: string): TrackerExpensesPeriod {
  const [from, to] = inOrder(dayOf(params.get('from')), dayOf(params.get('to')));

  if (from !== null || to !== null) {
    return periodOf(from, to);
  }

  const name = params.get('period');

  if (name === 'last-12-months' || name === 'all') {
    return { kind: name };
  }

  const year = params.get('year') ?? '';

  if (dayOf(`${year}-01-01`) !== null) {
    return { kind: 'year', year };
  }

  const month = params.get('month') ?? '';

  return { kind: 'month', month: dayOf(`${month}-01`) === null ? monthOf(today) : month };
}

/**
 * A day of the address, when it is one that the filter takes.
 * @param {string | null} text What the address says, if anything.
 * @returns {string | null} The day, or `null` when it does not exist or is out of the limits.
 */
function dayOf(text: string | null): string | null {
  return text !== null &&
    isCalendarDay(text) &&
    text >= TRACKER_FILTER_DAYS.first &&
    text <= TRACKER_FILTER_DAYS.last
    ? text
    : null;
}

/**
 * An amount of the address, when it is a whole number of cents.
 * @param {string | null} text What the address says, if anything.
 * @returns {number | null} The cents, or `null` when it is not an amount.
 */
function centsOf(text: string | null): number | null {
  return text !== null && CENTS.test(text) ? Number(text) : null;
}

/**
 * The ids of a list of tags, once each.
 * @param {ParamMap} params The query of the address.
 * @param {string} name The name of the list, which can come more than once.
 * @returns {string[]} The ids, in the order of the address. A tag that is gone keeps its own.
 */
function idsOf(params: ParamMap, name: string): string[] {
  const ids = params.getAll(name).flatMap(list => list.split(','));

  return [...new Set(ids)].filter(id => ID.test(id));
}

/**
 * Two ends of a range, or none when the first one goes after the last one.
 * @param {T | null} first The first end.
 * @param {T | null} last The last one.
 * @returns {[T | null, T | null]} Both ends.
 */
function inOrder<T extends string | number>(first: T | null, last: T | null): [T | null, T | null] {
  return first !== null && last !== null && first > last ? [null, null] : [first, last];
}
