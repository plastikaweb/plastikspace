import { registerLocaleData } from '@angular/common';
import localeCa from '@angular/common/locales/ca';

import { expenseTitle, groupByDay } from './expense-days';
import { monthFromParam, monthQuery, monthTitle } from './expense-month';
import { createExpense, createTag } from './expenses-screen-driver';

registerLocaleData(localeCa);

describe('the days of a list', () => {
  const list = (...expenses: ReturnType<typeof createExpense>[]) =>
    expenses.map(expense => ({ expense, tags: [], isPlanned: false }));

  it('keeps the order, and adds up only the days with more than one expense', () => {
    const days = groupByDay(
      list(
        createExpense('a', { date: '2026-12-28', amountCents: 1000 }),
        createExpense('b', { date: '2026-12-28', amountCents: -250 }),
        createExpense('c', { date: '2026-12-03', amountCents: 500 })
      )
    );

    expect(days.map(({ date, totalCents }) => [date, totalCents])).toEqual([
      ['2026-12-28', 750],
      ['2026-12-03', null],
    ]);
    expect(days[0].expenses.map(({ expense }) => expense.id)).toEqual(['a', 'b']);
  });

  it('calls an expense by its concept or, without one, by its tags', () => {
    const tags = [createTag('menjar'), createTag('casa')];
    const titleOf = (name: string): string =>
      expenseTitle({ expense: createExpense('a', { name }), tags, isPlanned: false });

    expect(titleOf('Dinar')).toBe('Dinar');
    expect(titleOf('  ')).toBe('menjar, casa');
  });
});

describe('the month of the address', () => {
  it.each([
    ['2026-11', '2026-11'],
    [undefined, '2026-12'],
    ['', '2026-12'],
    ['2026-13', '2026-12'],
    ['novembre', '2026-12'],
    ['2026-11-05', '2026-12'],
  ])('takes %s as %s', (param, month) => {
    expect(monthFromParam(param, '2026-12-28')).toBe(month);
  });

  it('goes from its first day to its last one', () => {
    expect(monthQuery('2028-02')).toEqual({
      from: '2028-02-01',
      to: '2028-02-29',
      minCents: null,
      maxCents: null,
      tags: [],
      tagsMode: 'any',
      withoutTags: [],
    });
  });

  it.each([
    ['2026-12', 'Desembre de 2026'],
    ['2026-04', 'Abril de 2026'],
  ])('writes %s as %s', (month, title) => {
    expect(monthTitle(month, 'ca')).toBe(title);
  });
});
