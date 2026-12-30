import { isPlannedExpense } from './planned';

describe('isPlannedExpense', () => {
  it.each([
    ['2026-12-31', true],
    ['2027-01-01', true],
    ['2026-12-30', false],
    ['2026-12-29', false],
  ])('on 2026-12-30, one dated %s: %s', (date, isPlanned) => {
    expect(isPlannedExpense({ date }, '2026-12-30')).toBe(isPlanned);
  });
});
