import { TrackerExpensesFilter } from '@plastik/tracker/util';

import { TODAY } from './expense-sheet-driver';
import { filterModelOf, filterOfModel, TrackerFilterModel } from './tracker-expense-filter-model';

const LAST_YEAR: TrackerExpensesFilter = {
  period: { kind: 'last-12-months' },
  minCents: 500,
  maxCents: 2000,
  tags: ['a', 'b'],
  tagsMode: 'all',
  withoutTags: ['c'],
};

/**
 * Takes a filter to the fields and back, with something changed on the way.
 * @param {Partial<TrackerFilterModel>} changes What changes.
 * @returns {TrackerExpensesFilter} What the fields ask for.
 */
const changed = (changes: Partial<TrackerFilterModel> = {}): TrackerExpensesFilter =>
  filterOfModel({ ...filterModelOf(LAST_YEAR, TODAY), ...changes }, LAST_YEAR, TODAY);

describe('the fields of the filter', () => {
  it('give back the same filter, its named period too', () => {
    expect(changed()).toEqual(LAST_YEAR);
    expect(changed({ tags: ['a', 'b', 'd'] }).period).toEqual({ kind: 'last-12-months' });
  });

  it('ask for the days once one of them changes', () => {
    expect(changed({ to: new Date(2026, 11, 24) }).period).toMatchObject({ to: '2026-12-24' });
  });

  it('name the month whose first and last days they have', () => {
    expect(changed({ from: new Date(2026, 10, 1), to: new Date(2026, 10, 30) }).period).toEqual({
      kind: 'month',
      month: '2026-11',
    });
  });

  it('ask for the whole history without dates', () => {
    expect(changed({ from: null, to: null }).period).toEqual({ kind: 'all' });
  });

  it('take a minimum of zero as none', () => {
    expect(changed({ minCents: 0 }).minCents).toBeNull();
  });

  it('forget how the tags combine with fewer than two', () => {
    expect(changed({ tags: ['a'] }).tagsMode).toBe('any');
  });
});
