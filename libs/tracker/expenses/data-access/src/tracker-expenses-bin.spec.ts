import { TrackerExpense } from '@plastik/tracker/entities';
import PocketBase from 'pocketbase';

import {
  daysLeftInBin,
  expiredInBinFilter,
  isExpiredInBin,
  withBinnedExpense,
} from './tracker-expenses-bin';

const TODAY = '2026-12-30';

describe('the time in the bin', () => {
  it.each([
    ['today', '2026-12-30', 30, false],
    ['29 days ago', '2026-12-01', 1, false],
    ['30 days ago', '2026-11-30', 0, false],
    ['31 days ago', '2026-11-29', 0, true],
    ['tomorrow, in a device that is ahead', '2026-12-31', 30, false],
  ])('of an expense deleted %s', (_, deletedAt, daysLeft, isExpired) => {
    expect(daysLeftInBin({ deletedAt }, TODAY)).toBe(daysLeft);
    expect(isExpiredInBin({ deletedAt }, TODAY)).toBe(isExpired);
  });

  it.each(['', 'yesterday', '2026-02-31'])('is never over with «%s» for a date', deletedAt => {
    expect(isExpiredInBin({ deletedAt }, TODAY)).toBe(false);
  });

  it('asks the server for what is over, and never for what is out of the bin', () => {
    const pocketBase = new PocketBase('http://tracker.test');

    expect(
      expiredInBinFilter(TODAY, (expression, params) => pocketBase.filter(expression, params))
    ).toBe('deletedAt != "" && deletedAt < "2026-11-30"');
  });
});

describe('withBinnedExpense', () => {
  const binned = (id: string, deletedAt: string, updated = '2026-12-30 10:00:00.000Z') =>
    ({ id, deletedAt, updated }) as TrackerExpense;
  const bin = [binned('b', '2026-12-20'), binned('a', '2026-12-10')];
  const idsWith = (saved: TrackerExpense): string[] =>
    withBinnedExpense(bin, saved).map(({ id }) => id);

  it('puts the last one deleted first', () => {
    expect(idsWith(binned('c', '2026-12-30'))).toEqual(['c', 'b', 'a']);
    expect(idsWith(binned('c', '2026-12-15'))).toEqual(['b', 'c', 'a']);
  });

  it('sorts the ones of a day by when they changed, and then by id', () => {
    expect(idsWith(binned('a2', '2026-12-20', '2026-12-30 11:00:00.000Z'))).toEqual([
      'a2',
      'b',
      'a',
    ]);
    expect(idsWith(binned('c', '2026-12-20'))).toEqual(['c', 'b', 'a']);
  });

  it('takes out the one that was recovered', () => {
    expect(idsWith(binned('b', ''))).toEqual(['a']);
  });
});
