import { calendarDayOf, dateOf } from '@plastik/shared/calendar-day';
import { periodDays, periodOf, TrackerExpensesFilter } from '@plastik/tracker/util';

/** What the fields of the filter have. */
export interface TrackerFilterModel {
  tags: readonly string[];
  withoutTags: readonly string[];
  from: Date | null;
  to: Date | null;
  minCents: number | null;
  maxCents: number | null;
}

/** What a filter has apart from its fields. */
export type TrackerFilterBase = Pick<TrackerExpensesFilter, 'period' | 'tagsMode'>;

/**
 * Fills the fields with a filter.
 * @param {TrackerExpensesFilter} filter The filter.
 * @param {string} today Today, as `YYYY-MM-DD`.
 * @returns {TrackerFilterModel} The fields, with the days of its period.
 */
export function filterModelOf(
  { period, tags, withoutTags, minCents, maxCents }: TrackerExpensesFilter,
  today: string
): TrackerFilterModel {
  const { from, to } = periodDays(period, today);

  return {
    tags,
    withoutTags,
    from: from === null ? null : dateOf(from),
    to: to === null ? null : dateOf(to),
    minCents,
    maxCents,
  };
}

/**
 * The filter that the fields ask for. Give it valid ones.
 * @param {TrackerFilterModel} model The fields.
 * @param {TrackerFilterBase} base The mode of the tags, and the period that last filled the dates. While
 * they are the ones of its days it stays, so that «the last 12 months» are still those tomorrow.
 * @param {string} today Today, as `YYYY-MM-DD`.
 * @returns {TrackerExpensesFilter} The filter, as its address would give it back.
 */
export function filterOfModel(
  model: TrackerFilterModel,
  base: TrackerFilterBase,
  today: string
): TrackerExpensesFilter {
  const from = model.from && calendarDayOf(model.from);
  const to = model.to && calendarDayOf(model.to);
  const days = periodDays(base.period, today);

  return {
    period: days.from === from && days.to === to ? base.period : periodOf(from, to),
    // From zero on is every amount.
    minCents: model.minCents || null,
    maxCents: model.maxCents,
    tags: model.tags,
    tagsMode: model.tags.length > 1 ? base.tagsMode : 'any',
    withoutTags: model.withoutTags,
  };
}
