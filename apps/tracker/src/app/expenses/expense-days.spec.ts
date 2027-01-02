import { expenseTitle, groupByDay, groupByMonth } from './expense-days';
import { createExpense, createTag } from './expenses-screen-driver';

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

  it('adds up each month, the days with a single expense too', () => {
    const months = groupByMonth(
      groupByDay(
        list(
          createExpense('a', { date: '2026-12-28', amountCents: 1000 }),
          createExpense('b', { date: '2026-12-28', amountCents: -250 }),
          createExpense('c', { date: '2026-12-03', amountCents: 500 }),
          createExpense('d', { date: '2025-12-03', amountCents: 700 })
        )
      )
    );

    expect(months.map(({ month, days, totalCents }) => [month, days.length, totalCents])).toEqual([
      ['2026-12', 2, 1250],
      ['2025-12', 1, 700],
    ]);
  });

  it('calls an expense by its concept or, without one, by its tags', () => {
    const tags = [createTag('menjar'), createTag('casa')];
    const titleOf = (name: string): string =>
      expenseTitle({ expense: createExpense('a', { name }), tags, isPlanned: false });

    expect(titleOf('Dinar')).toBe('Dinar');
    expect(titleOf('  ')).toBe('menjar, casa');
  });
});
