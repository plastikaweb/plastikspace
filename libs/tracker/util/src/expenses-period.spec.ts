import { registerLocaleData } from '@angular/common';
import localeCa from '@angular/common/locales/ca';

import {
  averageOfDays,
  hasSeveralMonths,
  isSamePeriod,
  monthTitle,
  movePeriod,
  periodChoices,
  periodDays,
  periodOf,
  periodTitle,
  TrackerExpensesPeriod,
} from './expenses-period';

registerLocaleData(localeCa);

const TODAY = '2026-12-28';
const LAST_12_MONTHS: TrackerExpensesPeriod = { kind: 'last-12-months' };
const ALL: TrackerExpensesPeriod = { kind: 'all' };
const month = (name: string): TrackerExpensesPeriod => ({ kind: 'month', month: name });
const year = (name: string): TrackerExpensesPeriod => ({ kind: 'year', year: name });
const range = (from: string | null, to: string | null): TrackerExpensesPeriod => ({
  kind: 'range',
  from,
  to,
});

it('offers the periods that are one tap away', () => {
  expect(periodChoices('2027-01-31').map(({ period }) => period)).toEqual([
    month('2027-01'),
    month('2026-12'),
    LAST_12_MONTHS,
    year('2027'),
  ]);
});

describe('the days of a period', () => {
  it.each([
    [month('2028-02'), '2028-02-01', '2028-02-29'],
    [year('2026'), '2026-01-01', '2026-12-31'],
    [LAST_12_MONTHS, '2025-12-29', '2026-12-28'],
    [ALL, null, null],
    [range('2026-11-03', null), '2026-11-03', null],
  ])('of %o go from %s to %s', (period, from, to) => {
    expect(periodDays(period, TODAY)).toEqual({ from, to });
  });

  it.each([
    ['2026-12-31', '2026-01-01'],
    ['2028-02-29', '2027-03-01'],
    ['2026-11-30', '2025-12-01'],
  ])('of the last 12 months, on %s, start on %s', (today, from) => {
    expect(periodDays(LAST_12_MONTHS, today)).toEqual({ from, to: today });
  });

  it.each([
    [month('2026-12'), false],
    [range('2026-12-03', '2026-12-15'), false],
    [range('2026-11-30', '2026-12-01'), true],
    [range('2026-12-03', null), true],
    [ALL, true],
  ])('of %o are of several months: %s', (period, isSeveral) => {
    expect(hasSeveralMonths(periodDays(period, TODAY))).toBe(isSeveral);
  });
});

describe('the period of two days', () => {
  it.each([
    ['2026-02-01', '2026-02-28', month('2026-02')],
    ['2028-02-01', '2028-02-28', range('2028-02-01', '2028-02-28')],
    ['2026-01-01', '2026-12-31', year('2026')],
    ['2025-01-01', '2026-12-31', range('2025-01-01', '2026-12-31')],
    ['2026-11-01', null, range('2026-11-01', null)],
    [null, '2026-12-31', range(null, '2026-12-31')],
    [null, null, ALL],
  ])('from %s to %s is %o', (from, to, period) => {
    expect(periodOf(from, to)).toEqual(period);
  });
});

describe('whether two periods are the same', () => {
  it('looks at the kind and at the days', () => {
    expect(isSamePeriod(month('2026-12'), month('2026-12'))).toBe(true);
    expect(isSamePeriod(month('2026-12'), month('2026-11'))).toBe(false);
    expect(isSamePeriod(year('2026'), year('2025'))).toBe(false);
    expect(isSamePeriod(range('2026-12-01', null), range('2026-12-01', null))).toBe(true);
    expect(isSamePeriod(range('2026-12-01', null), range('2026-12-01', '2026-12-02'))).toBe(false);
    expect(isSamePeriod(LAST_12_MONTHS, year('2026'))).toBe(false);
    expect(isSamePeriod(ALL, ALL)).toBe(true);
  });
});

describe('the period before and the one after', () => {
  it.each([
    [month('2026-12'), month('2026-11'), month('2027-01')],
    [year('2026'), year('2025'), year('2027')],
    // Three whole months move three months, whatever their days.
    [
      range('2026-10-01', '2026-12-31'),
      range('2026-07-01', '2026-09-30'),
      range('2027-01-01', '2027-03-31'),
    ],
    [
      range('2026-11-15', '2026-12-14'),
      range('2026-10-15', '2026-11-14'),
      range('2026-12-15', '2027-01-14'),
    ],
    [
      range('2026-12-03', '2026-12-15'),
      range('2026-11-20', '2026-12-02'),
      range('2026-12-16', '2026-12-28'),
    ],
    [
      range('2026-12-01', '2026-12-01'),
      range('2026-11-30', '2026-11-30'),
      range('2026-12-02', '2026-12-02'),
    ],
  ])('of %o are %o and %o', (period, previous, next) => {
    expect(movePeriod(period, -1, TODAY)).toEqual(previous);
    expect(movePeriod(period, 1, TODAY)).toEqual(next);
  });

  it.each(['2026-12-28', '2028-02-29', '2026-11-30'])(
    'come back to the last 12 months by their name, on %s',
    today => {
      const previous = movePeriod(LAST_12_MONTHS, -1, today) as TrackerExpensesPeriod;

      expect(previous.kind).toBe('range');
      expect(movePeriod(previous, 1, today)).toEqual(LAST_12_MONTHS);
    }
  );

  it.each<[TrackerExpensesPeriod, 1 | -1]>([
    [range('2026-01-30', '2026-02-27'), 1],
    [range('2026-08-31', '2026-09-29'), 1],
    [range('2028-02-29', '2029-02-27'), -1],
    [range('2025-12-31', '2026-12-30'), 1],
  ])('come back to %o, which starts on a day that not every month has', (period, step) => {
    const moved = movePeriod(period, step, TODAY) as TrackerExpensesPeriod;

    expect(moved).not.toEqual(period);
    expect(movePeriod(moved, -step, TODAY)).toEqual(period);
  });

  it('keep a year a year on its last day, when it has the days of the last 12 months', () => {
    expect(movePeriod(year('2025'), 1, '2026-12-31')).toEqual(year('2026'));
  });

  it.each([ALL, range('2026-12-01', null), range(null, '2026-12-01')])(
    'do not exist for %o',
    period => {
      expect(movePeriod(period, 1, TODAY)).toBeNull();
    }
  );
});

describe('the name of a period', () => {
  const DATES = 'expenses.period.dates';

  it.each([
    [month('2026-12'), DATES, { dates: 'Desembre de 2026' }],
    [year('2026'), 'expenses.period.year', { year: '2026' }],
    [LAST_12_MONTHS, 'expenses.period.last12Months', {}],
    [ALL, 'expenses.period.all', {}],
    [range('2026-12-03', '2026-12-03'), DATES, { dates: '3 des. 2026' }],
    [range('2026-12-03', '2026-12-15'), DATES, { dates: '3 – 15 des. 2026' }],
    [range('2026-11-03', '2026-12-15'), DATES, { dates: '3 nov. – 15 des. 2026' }],
    [range('2025-11-03', '2026-12-15'), DATES, { dates: '3 nov. 2025 – 15 des. 2026' }],
    [range('2026-12-03', null), 'expenses.period.since', { article: 'full', dates: '3 des. 2026' }],
    [
      range('2026-12-01', null),
      'expenses.period.since',
      { article: 'elided', dates: '1 des. 2026' },
    ],
    [
      range(null, '2026-12-11'),
      'expenses.period.until',
      { article: 'elided', dates: '11 des. 2026' },
    ],
  ])('of %o', (period, key, params) => {
    expect(periodTitle(period, 'ca')).toEqual({ key, params });
  });

  it('writes a month with the preposition that it takes', () => {
    expect(monthTitle('2026-04', 'ca')).toBe('Abril de 2026');
  });
});

describe('the average of some days', () => {
  const EXPENSES = [
    { date: '2026-12-10', amountCents: 9000 },
    { date: '2026-11-20', amountCents: 3000 },
    { date: '2026-09-01', amountCents: 6000 },
  ];

  it('closes an open start with the oldest expense, and an open end with today', () => {
    // September, October and November: December is not over.
    expect(averageOfDays(EXPENSES, { from: null, to: null }, TODAY)).toEqual({
      per: 'month',
      cents: 3000,
      count: 3,
    });
  });

  it('keeps the ends that there are', () => {
    expect(averageOfDays(EXPENSES, { from: '2026-07-01', to: '2026-12-31' }, TODAY)).toEqual({
      per: 'month',
      cents: 1800,
      count: 5,
    });
  });

  it('is none with no expense', () => {
    expect(averageOfDays([], { from: '2026-07-01', to: '2026-12-31' }, TODAY)).toBeNull();
  });
});
