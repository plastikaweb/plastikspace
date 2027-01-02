import { TrackerExpense } from '@plastik/tracker/entities';
import PocketBase from 'pocketbase';

import {
  isInTrackerExpensesQuery,
  normalizedQuery,
  trackerExpensesFilter,
  TrackerExpensesQuery,
  withSavedExpense,
} from './tracker-expenses-filter';

const OPEN: TrackerExpensesQuery = {
  from: null,
  to: null,
  minCents: null,
  maxCents: null,
  tags: [],
  tagsMode: 'any',
  withoutTags: [],
};

describe('trackerExpensesFilter', () => {
  const pocketBase = new PocketBase('http://tracker.test');
  const filterOf = (query: Partial<TrackerExpensesQuery>): string =>
    trackerExpensesFilter({ ...OPEN, ...query }, (expression, params) =>
      pocketBase.filter(expression, params)
    );

  it('leaves out only the bin with no ranges', () => {
    expect(filterOf({})).toBe('deletedAt = ""');
  });

  it('includes both ends of the dates, and either may be open', () => {
    expect(filterOf({ from: '2026-12-01', to: '2026-12-31' })).toBe(
      `deletedAt = "" && date >= "2026-12-01" && date <= "2026-12-31"`
    );
    expect(filterOf({ from: '2026-12-01' })).toBe(`deletedAt = "" && date >= "2026-12-01"`);
    expect(filterOf({ to: '2026-12-31' })).toBe(`deletedAt = "" && date <= "2026-12-31"`);
  });

  it('looks for an amount with either sign', () => {
    expect(filterOf({ minCents: 3000 })).toBe(
      'deletedAt = "" && (amountCents >= 3000 || amountCents <= -3000)'
    );
    expect(filterOf({ maxCents: 5000 })).toBe(
      'deletedAt = "" && amountCents <= 5000 && amountCents >= -5000'
    );
  });

  it('takes a limit of zero as a limit', () => {
    expect(filterOf({ maxCents: 0 })).toBe(
      'deletedAt = "" && amountCents <= 0 && amountCents >= 0'
    );
  });

  it('looks for one of the tags or for all of them', () => {
    expect(filterOf({ tags: ['food', 'out'], to: '2026-12-31' })).toBe(
      'deletedAt = "" && date <= "2026-12-31" && (tags ~ "food" || tags ~ "out")'
    );
    expect(filterOf({ tags: ['food', 'out'], tagsMode: 'all' })).toBe(
      'deletedAt = "" && tags ~ "food" && tags ~ "out"'
    );
    expect(filterOf({ tags: ['food'] })).toBe('deletedAt = "" && tags ~ "food"');
  });

  it('leaves out what has any of the tags it must not have', () => {
    expect(filterOf({ tags: ['food'], withoutTags: ['out', 'home'] })).toBe(
      'deletedAt = "" && tags ~ "food" && tags !~ "out" && tags !~ "home"'
    );
  });

  it('quotes a day or a tag that is not one', () => {
    expect(filterOf({ tags: ['" || owner != "'] })).toBe(
      String.raw`deletedAt = "" && tags ~ "\" || owner != \""`
    );
    expect(filterOf({ from: '" || owner != "' })).toBe(
      String.raw`deletedAt = "" && date >= "\" || owner != \""`
    );
  });
});

const expenseOf = (fields: Partial<TrackerExpense>): TrackerExpense =>
  ({
    id: 'dinner',
    date: '2026-12-10',
    amountCents: 3000,
    deletedAt: '',
    tags: ['food', 'out'],
    ...fields,
  }) as TrackerExpense;

describe('isInTrackerExpensesQuery', () => {
  it.each<[string, Partial<TrackerExpense>, Partial<TrackerExpensesQuery>, boolean]>([
    ['the first day', {}, { from: '2026-12-10' }, true],
    ['the day before the first', {}, { from: '2026-12-11' }, false],
    ['the last day', {}, { to: '2026-12-10' }, true],
    ['the day after the last', {}, { to: '2026-12-09' }, false],
    ['a refund of the least amount', { amountCents: -3000 }, { minCents: 3000 }, true],
    ['a refund over the greatest amount', { amountCents: -3001 }, { maxCents: 3000 }, false],
    ['what is in the bin', { deletedAt: '2026-12-12' }, {}, false],
    ['one of two tags', {}, { tags: ['food', 'home'] }, true],
    ['none of two tags', {}, { tags: ['gifts', 'home'] }, false],
    ['all of two tags', {}, { tags: ['food', 'out'], tagsMode: 'all' }, true],
    ['one of two tags when it needs both', {}, { tags: ['food', 'home'], tagsMode: 'all' }, false],
    ['no tags to look for, in either mode', {}, { tagsMode: 'all' }, true],
    ['a tag it must not have', {}, { withoutTags: ['home', 'out'] }, false],
    ['tags it does not have', {}, { withoutTags: ['home', 'gifts'] }, true],
    ['a tag to look for with one to avoid', {}, { tags: ['food'], withoutTags: ['out'] }, false],
  ])('answers for %s as the server does', (_, fields, query, isIn) => {
    expect(isInTrackerExpensesQuery(expenseOf(fields), { ...OPEN, ...query })).toBe(isIn);
  });
});

describe('normalizedQuery', () => {
  it('leaves each tag once and in order, and the query it was given as it was', () => {
    const query: TrackerExpensesQuery = {
      ...OPEN,
      from: '2026-12-01',
      tags: ['out', 'food', 'out'],
      tagsMode: 'all',
      withoutTags: ['home', 'gifts', 'home'],
    };

    expect(normalizedQuery(query)).toEqual({
      ...OPEN,
      from: '2026-12-01',
      tags: ['food', 'out'],
      tagsMode: 'all',
      withoutTags: ['gifts', 'home'],
    });
    expect(query.tags).toEqual(['out', 'food', 'out']);
  });

  it.each([[[]], [['food']], [['food', 'food']]])('has no mode to choose with %j', tags => {
    expect(normalizedQuery({ ...OPEN, tags, tagsMode: 'all' }).tagsMode).toBe('any');
  });
});

describe('withSavedExpense', () => {
  it('puts those of one day by when they were added, and then by their id', () => {
    const expenses = [
      expenseOf({ id: 'late', created: '2026-12-10 20:00:00.000Z' }),
      expenseOf({ id: 'a', created: '2026-12-10 09:00:00.000Z' }),
    ];
    const saved = expenseOf({ id: 'b', created: '2026-12-10 09:00:00.000Z' });

    expect(withSavedExpense(expenses, saved, OPEN).map(({ id }) => id)).toEqual(['late', 'b', 'a']);
  });
});
