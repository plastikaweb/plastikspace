import { totalExpenseCents } from './total';

const TODAY = '2026-12-15';

describe('totalExpenseCents', () => {
  it('leaves out the planned expenses and counts the ones of today', () => {
    const expenses = [
      { date: '2026-12-14', amountCents: 1000 },
      { date: TODAY, amountCents: 250 },
      { date: '2026-12-16', amountCents: 9900 },
    ];

    expect(totalExpenseCents(expenses, TODAY)).toBe(1250);
    expect(totalExpenseCents(expenses, '2026-12-16')).toBe(11150);
  });

  it('subtracts the refunds', () => {
    const expenses = [
      { date: TODAY, amountCents: 1000 },
      { date: TODAY, amountCents: -3990 },
    ];

    expect(totalExpenseCents(expenses, TODAY)).toBe(-2990);
  });

  it('is zero with no expenses', () => {
    expect(totalExpenseCents([], TODAY)).toBe(0);
  });
});
