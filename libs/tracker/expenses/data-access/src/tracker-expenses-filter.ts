import { compareText } from '@plastik/shared/objects';
import { TrackerExpense } from '@plastik/tracker/entities';
import type PocketBase from 'pocketbase';

/** Whether an expense needs one of the tags asked for, or every one of them. */
export type TrackerTagsMode = 'any' | 'all';

/** Which expenses to read. Both ends of each range are included, and a null end leaves it open. */
export interface TrackerExpensesQuery {
  /** The first day, as `YYYY-MM-DD`. */
  readonly from: string | null;
  /** The last day. One still to come brings the planned expenses too. */
  readonly to: string | null;
  /** The least amount, in cents and with no sign: a refund of 39.90 € is found as 39.90 €. */
  readonly minCents: number | null;
  /** The greatest amount, in cents and with no sign. */
  readonly maxCents: number | null;
  /** The whole ids of the tags to look for. With none, the tags do not count. */
  readonly tags: readonly string[];
  readonly tagsMode: TrackerTagsMode;
  /** The whole ids of the tags that an expense must not have, not even one of them. */
  readonly withoutTags: readonly string[];
}

/** What is not in the bin, in the filters of PocketBase. */
export const NOT_IN_BIN = 'deletedAt = ""';

/**
 * Writes a query in one way only, so that two that ask for the same expenses are equal.
 *
 * Each tag goes once and in order, and the mode is `any` with fewer than two, where it changes nothing.
 * @param {TrackerExpensesQuery} query The query.
 * @returns {TrackerExpensesQuery} Another one, for the same expenses.
 */
export function normalizedQuery(query: TrackerExpensesQuery): TrackerExpensesQuery {
  const tags = sortedIds(query.tags);

  return {
    ...query,
    tags,
    tagsMode: tags.length > 1 ? query.tagsMode : 'any',
    withoutTags: sortedIds(query.withoutTags),
  };
}

/**
 * Sorts some ids and leaves each one once.
 * @param {readonly string[]} ids The ids.
 * @returns {string[]} Another list.
 */
function sortedIds(ids: readonly string[]): string[] {
  return [...new Set(ids)].sort(compareText);
}

/**
 * The PocketBase filter of a query. It never includes what is in the bin.
 *
 * The tags are looked for with `~`, in the text of the list of ids. `tags.id ?= a && tags.id ?= b`
 * finds nothing: PocketBase asks both of the same tag.
 * @param {TrackerExpensesQuery} query The query.
 * @param {PocketBase['filter']} bind What quotes the values: `filter()` of the SDK.
 * @returns {string} The filter.
 */
export function trackerExpensesFilter(
  { from, to, minCents, maxCents, tags, tagsMode, withoutTags }: TrackerExpensesQuery,
  bind: PocketBase['filter']
): string {
  const withTags = tags.map(tag => bind('tags ~ {:tag}', { tag }));

  return [
    NOT_IN_BIN,
    ...(from === null ? [] : [bind('date >= {:from}', { from })]),
    ...(to === null ? [] : [bind('date <= {:to}', { to })]),
    ...(minCents === null
      ? []
      : [
          bind('(amountCents >= {:min} || amountCents <= {:negative})', {
            min: minCents,
            negative: -minCents,
          }),
        ]),
    ...(maxCents === null
      ? []
      : [
          bind('amountCents <= {:max} && amountCents >= {:negative}', {
            max: maxCents,
            negative: -maxCents,
          }),
        ]),
    ...(tagsMode === 'any' && withTags.length > 1 ? [`(${withTags.join(' || ')})`] : withTags),
    ...withoutTags.map(tag => bind('tags !~ {:tag}', { tag })),
  ].join(' && ');
}

/**
 * Whether an expense is one of a query, as `trackerExpensesFilter` asks it to the server.
 * @param {TrackerExpense} expense The expense.
 * @param {TrackerExpensesQuery} query The query.
 * @returns {boolean} False for what is in the bin.
 */
export function isInTrackerExpensesQuery(
  { date, amountCents, deletedAt, tags: ownTags }: TrackerExpense,
  { from, to, minCents, maxCents, tags, tagsMode, withoutTags }: TrackerExpensesQuery
): boolean {
  const cents = Math.abs(amountCents);
  const hasTag = (tag: string): boolean => ownTags.includes(tag);

  return (
    !deletedAt &&
    (from === null || date >= from) &&
    (to === null || date <= to) &&
    (minCents === null || cents >= minCents) &&
    (maxCents === null || cents <= maxCents) &&
    (tags.length === 0 || (tagsMode === 'all' ? tags.every(hasTag) : tags.some(hasTag))) &&
    !withoutTags.some(hasTag)
  );
}

/**
 * Puts a saved expense in its place among the ones of a query. One that is out of it goes.
 * @param {readonly TrackerExpense[]} expenses The expenses, the latest first.
 * @param {TrackerExpense} saved What the server answered.
 * @param {TrackerExpensesQuery} query The query.
 * @returns {TrackerExpense[]} Another list, in the order of the server.
 */
export function withSavedExpense(
  expenses: readonly TrackerExpense[],
  saved: TrackerExpense,
  query: TrackerExpensesQuery
): TrackerExpense[] {
  const others = expenses.filter(({ id }) => id !== saved.id);

  return isInTrackerExpensesQuery(saved, query) ? [...others, saved].sort(compareLatest) : others;
}

/**
 * The order of the server: `-date,-created,-id`.
 * @param {TrackerExpense} one An expense.
 * @param {TrackerExpense} other Another one.
 * @returns {number} Negative when the first one goes before.
 */
function compareLatest(one: TrackerExpense, other: TrackerExpense): number {
  return (
    compareText(other.date, one.date) ||
    compareText(String(other.created), String(one.created)) ||
    compareText(other.id, one.id)
  );
}
