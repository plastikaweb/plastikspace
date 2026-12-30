import { averageExpense, closedMonths } from './average';

const TODAY = '2027-01-15';

describe('closedMonths', () => {
  it('leaves out the months cut by the period and the current one', () => {
    expect(closedMonths({ from: '2026-10-02', to: '2027-01-31' }, TODAY)).toEqual([
      '2026-11',
      '2026-12',
    ]);
    expect(closedMonths({ from: '2026-10-01', to: '2026-11-29' }, TODAY)).toEqual(['2026-10']);
  });

  it('does not close a month on its last day', () => {
    const period = { from: '2026-12-01', to: '2026-12-31' };

    expect(closedMonths(period, '2026-12-31')).toEqual([]);
    expect(closedMonths(period, '2027-01-01')).toEqual(['2026-12']);
  });
});

describe('averageExpense', () => {
  it('averages the closed months across two years, and leaves the current one out', () => {
    const expenses = [
      { date: '2026-11-03', amountCents: 10_000 },
      { date: '2026-11-20', amountCents: -1_000 },
      { date: '2026-12-31', amountCents: 5_001 },
      { date: '2027-01-02', amountCents: 90_000 },
    ];

    expect(averageExpense(expenses, { from: '2026-11-01', to: '2027-01-31' }, TODAY)).toEqual({
      per: 'month',
      cents: 7_001,
      count: 2,
    });
  });

  it('counts a closed month with no expenses as zero', () => {
    const expenses = [{ date: '2026-10-05', amountCents: 9_000 }];

    expect(averageExpense(expenses, { from: '2026-10-01', to: '2026-12-31' }, TODAY)).toEqual({
      per: 'month',
      cents: 3_000,
      count: 3,
    });
  });

  it('goes by day within one month, over the days gone by', () => {
    const expenses = [
      { date: '2026-12-31', amountCents: 70_000 },
      { date: '2027-01-01', amountCents: 1_000 },
      { date: '2027-01-15', amountCents: 500 },
      { date: '2027-01-16', amountCents: 80_000 },
    ];

    expect(averageExpense(expenses, { from: '2027-01-01', to: '2027-01-31' }, TODAY)).toEqual({
      per: 'day',
      cents: 100,
      count: 15,
    });
  });

  it('goes by day over a whole month that is over, up to its last day', () => {
    const expenses = [{ date: '2026-12-31', amountCents: 1_000 }];

    expect(averageExpense(expenses, { from: '2026-12-01', to: '2026-12-31' }, TODAY)).toEqual({
      per: 'day',
      cents: 32,
      count: 31,
    });
  });

  it('goes by day when no month of the period is closed', () => {
    const expenses = [{ date: '2026-12-20', amountCents: 3_100 }];

    expect(averageExpense(expenses, { from: '2026-12-16', to: '2027-01-31' }, TODAY)).toEqual({
      per: 'day',
      cents: 100,
      count: 31,
    });
  });

  it('goes by day from the second day of the period', () => {
    const expenses = [{ date: TODAY, amountCents: 1_000 }];

    expect(averageExpense(expenses, { from: '2027-01-14', to: '2027-01-31' }, TODAY)).toEqual({
      per: 'day',
      cents: 500,
      count: 2,
    });
  });

  it('gives none before the second day of the period', () => {
    const expenses = [{ date: TODAY, amountCents: 1_000 }];

    expect(averageExpense(expenses, { from: TODAY, to: '2027-01-31' }, TODAY)).toBeNull();
    expect(averageExpense([], { from: '2027-02-01', to: '2027-02-28' }, TODAY)).toBeNull();
  });

  it('gives zero when nothing was spent', () => {
    expect(averageExpense([], { from: '2026-11-01', to: '2026-12-31' }, TODAY)?.cents).toBe(0);
  });
});
