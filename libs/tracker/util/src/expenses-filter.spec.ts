import { convertToParamMap, Params } from '@angular/router';

import {
  filterCount,
  filterFromParams,
  filterQuery,
  filterToParams,
  isSameFilter,
  onlyPeriod,
  TRACKER_MAX_FILTER_TAGS,
  TrackerExpensesFilter,
} from './expenses-filter';

const TODAY = '2026-12-28';
const FOOD = 'menjar000000000';
const HOME = 'casa00000000000';
const TRIP = 'viatge000000000';
const THIS_MONTH = { kind: 'month', month: '2026-12' };

const read = (params: Params): TrackerExpensesFilter =>
  filterFromParams(convertToParamMap(params), TODAY);
const manyTags = (count: number): string =>
  Array.from({ length: count }, (_, index) => String(index).padStart(15, '0')).join(',');

describe('the filter of an address', () => {
  it('is the month of today when it asks for nothing', () => {
    expect(read({})).toEqual({
      period: THIS_MONTH,
      minCents: null,
      maxCents: null,
      tags: [],
      tagsMode: 'any',
      withoutTags: [],
    });
  });

  it.each([
    [{ month: '2026-11' }, { kind: 'month', month: '2026-11' }],
    [{ year: '2025' }, { kind: 'year', year: '2025' }],
    [{ period: 'last-12-months' }, { kind: 'last-12-months' }],
    [{ period: 'all' }, { kind: 'all' }],
    [{ from: '2026-12-03' }, { kind: 'range', from: '2026-12-03', to: null }],
    [{ to: '2026-12-03' }, { kind: 'range', from: null, to: '2026-12-03' }],
    [
      { from: '2026-12-03', to: '2026-12-03' },
      { kind: 'range', from: '2026-12-03', to: '2026-12-03' },
    ],
    [
      { from: '2026-11-01', to: '2026-11-30' },
      { kind: 'month', month: '2026-11' },
    ],
    // Tomorrow they are not the last 12 months, and the address has the same days.
    [
      { from: '2025-12-29', to: '2026-12-28' },
      { kind: 'range', from: '2025-12-29', to: '2026-12-28' },
    ],
  ])('takes the period of %o', (params, period) => {
    expect(read(params).period).toEqual(period);
  });

  it('takes the dates first, then the named period, the year and the month', () => {
    const month = { month: '2026-10' };
    const year = { ...month, year: '2025' };
    const named = { ...year, period: 'all' };

    expect(read({ ...named, from: '2026-12-03' }).period.kind).toBe('range');
    expect(read(named).period.kind).toBe('all');
    expect(read(year).period.kind).toBe('year');
    // A range that ends before it starts does not count, and neither of its ends does.
    expect(read({ ...year, from: '2026-12-15', to: '2026-12-03' }).period.kind).toBe('year');
  });

  it.each([
    { mes: '2026-11' },
    { month: '2026-13' },
    { month: 'novembre' },
    { month: '2026-11-05' },
    { month: '' },
    { year: '26' },
    { year: '0001' },
    { year: '9999' },
    { period: 'week' },
    { from: '2026-02-30' },
    { from: '9999-12-01' },
  ])('drops the period of %o, which makes no sense', params => {
    expect(read(params).period).toEqual(THIS_MONTH);
  });

  it.each([
    [{ min: '1000', max: '2500' }, 1000, 2500],
    [{ min: '1000', max: '1000' }, 1000, 1000],
    [{ min: '1000' }, 1000, null],
    [{ max: '2500' }, null, 2500],
    [{ min: '2500', max: '1000' }, null, null],
    [{ min: '-5', max: '10.5' }, null, null],
    [{ min: '1e3', max: '99999999999999999999999' }, null, null],
    [{ min: '', max: 'deu' }, null, null],
  ])('takes the amounts of %o', (params, minCents, maxCents) => {
    expect(read(params)).toMatchObject({ minCents, maxCents });
  });

  it('takes the ids of the tags, once each, in one list or in several', () => {
    expect(read({ tags: `${FOOD},${HOME},${FOOD}` }).tags).toEqual([FOOD, HOME]);
    expect(read({ tags: [FOOD, HOME] }).tags).toEqual([FOOD, HOME]);
    expect(read({ tags: `menjar,${HOME},", ,` }).tags).toEqual([HOME]);
  });

  it('looks for a tag that is also in the list of the ones to leave out', () => {
    expect(read({ tags: FOOD, withoutTags: `${FOOD},${TRIP}` })).toMatchObject({
      tags: [FOOD],
      withoutTags: [TRIP],
    });
  });

  it('asks for all the tags only with two at least', () => {
    expect(read({ tags: `${FOOD},${HOME}`, tagsMode: 'all' }).tagsMode).toBe('all');
    expect(read({ tags: `${FOOD},${HOME}`, tagsMode: 'some' }).tagsMode).toBe('any');
    expect(read({ tags: FOOD, tagsMode: 'all' }).tagsMode).toBe('any');
  });

  it('drops the tags, and not only some of them, when the server would refuse so many', () => {
    const most = manyTags(TRACKER_MAX_FILTER_TAGS);

    expect(read({ tags: most }).tags).toHaveLength(TRACKER_MAX_FILTER_TAGS);
    expect(read({ tags: most, withoutTags: FOOD, tagsMode: 'all' })).toMatchObject({
      tags: [],
      tagsMode: 'any',
      withoutTags: [],
    });
  });
});

describe('the address of a filter', () => {
  it.each<Params>([
    {},
    { month: '2026-11' },
    { year: '2025' },
    { period: 'last-12-months' },
    { period: 'all' },
    { from: '2026-12-03' },
    { to: '2026-12-03' },
    { from: '2026-11-03', to: '2026-12-15' },
    { tags: `${FOOD},${HOME}`, tagsMode: 'all', withoutTags: TRIP, min: 1000, max: 2500 },
    { year: '2026', tags: FOOD, min: 0 },
  ])('is %o again after reading it', params => {
    const written = Object.fromEntries(
      Object.entries(params).map(([name, value]) => [name, String(value)])
    );

    expect(filterToParams(read(written), TODAY)).toEqual(params);
  });

  it('says nothing of what does not count', () => {
    expect(
      filterToParams(
        read({ month: '2026-12', tags: FOOD, tagsMode: 'all', min: 'deu', other: '1' }),
        TODAY
      )
    ).toEqual({ tags: FOOD });
  });
});

it('asks the store for the days of the period and for the rest of the filter', () => {
  expect(filterQuery(read({ year: '2026', tags: FOOD, max: '2500' }), TODAY)).toEqual({
    from: '2026-01-01',
    to: '2026-12-31',
    minCents: null,
    maxCents: 2500,
    tags: [FOOD],
    tagsMode: 'any',
    withoutTags: [],
  });
});

describe('how many filters there are', () => {
  it.each<[Params, number]>([
    [{ year: '2026' }, 0],
    [{ tags: `${FOOD},${HOME}`, withoutTags: TRIP }, 3],
    [{ min: '1000' }, 1],
    [{ max: '0' }, 1],
    // Both ends are one filter, as they are read and removed together.
    [{ min: '1000', max: '2500', tags: FOOD }, 2],
  ])('in %o', (params, count) => {
    expect(filterCount(read(params))).toBe(count);
  });
});

it('keeps only the period when the filters are removed', () => {
  const filter = read({ year: '2025', tags: `${FOOD},${HOME}`, tagsMode: 'all', min: '5' });

  expect(filterToParams(onlyPeriod(filter.period), TODAY)).toEqual({ year: '2025' });
});

describe('whether two filters are the same', () => {
  const all = {
    year: '2025',
    tags: `${FOOD},${HOME}`,
    tagsMode: 'all',
    withoutTags: TRIP,
    min: '5',
    max: '9',
  };

  it('is true for two readings of an address', () => {
    expect(isSameFilter(read(all), read(all))).toBe(true);
  });

  it.each<Params>([
    { year: '2026' },
    { tags: FOOD },
    { tagsMode: 'any' },
    { withoutTags: '' },
    { min: '6' },
    { max: '8' },
  ])('is false with %o', change => {
    expect(isSameFilter(read(all), read({ ...all, ...change }))).toBe(false);
  });
});
