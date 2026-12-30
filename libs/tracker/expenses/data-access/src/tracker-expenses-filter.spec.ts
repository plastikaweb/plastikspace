import PocketBase from 'pocketbase';

import { trackerExpensesFilter, TrackerExpensesQuery } from './tracker-expenses-filter';

describe('trackerExpensesFilter', () => {
  const pocketBase = new PocketBase('http://tracker.test');
  const filterOf = (query: Partial<TrackerExpensesQuery>): string =>
    trackerExpensesFilter(
      { from: null, to: null, minCents: null, maxCents: null, ...query },
      (expression, params) => pocketBase.filter(expression, params)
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

  it('quotes a day that is not one', () => {
    expect(filterOf({ from: '" || owner != "' })).toBe(
      String.raw`deletedAt = "" && date >= "\" || owner != \""`
    );
  });
});
