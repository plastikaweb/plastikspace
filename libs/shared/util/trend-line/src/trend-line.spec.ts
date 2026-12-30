import { trendLine } from './trend-line';

describe('trendLine', () => {
  it('has no line with fewer than three values', () => {
    expect(trendLine([])).toBeNull();
    expect(trendLine([1, 2])).toBeNull();
  });

  it('follows values that already lie on a line', () => {
    const line = trendLine([10, 20, 30, 40]);

    expect(line?.slope).toBeCloseTo(10);
    expect(line?.at(0)).toBeCloseTo(10);
    expect(line?.at(3)).toBeCloseTo(40);
    expect(line?.at(4)).toBeCloseTo(50);
  });

  it('fits the closest line to scattered values', () => {
    // By hand: mean 3, slope (−1·1 + 0·6 + 1·2) / 2 = 0.5.
    const line = trendLine([1, 6, 2]);

    expect(line?.slope).toBeCloseTo(0.5);
    expect(line?.at(0)).toBeCloseTo(2.5);
    expect(line?.at(2)).toBeCloseTo(3.5);
  });

  it('is flat for equal values and falls for smaller ones', () => {
    expect(trendLine([5, 5, 5])?.slope).toBe(0);
    expect(trendLine([-1, -2, -3])?.slope).toBeCloseTo(-1);
  });
});
