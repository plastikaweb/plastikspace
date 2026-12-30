/** With fewer values a line says nothing: two always lie on one. */
const MIN_VALUES = 3;

/** A straight line fitted to a series. */
export interface TrendLine {
  /** How much the line rises from one value to the next; negative when it falls. */
  readonly slope: number;
  /** The height of the line at a position of the series, counted from 0. */
  readonly at: (index: number) => number;
}

/**
 * Fits a straight line to evenly spaced values, by least squares.
 * @param {readonly number[]} values The values, in order.
 * @returns {TrendLine | null} The line, not rounded, or null with fewer than three values.
 */
export function trendLine(values: readonly number[]): TrendLine | null {
  if (values.length < MIN_VALUES) {
    return null;
  }

  const middle = (values.length - 1) / 2;
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  const covariance = values.reduce((sum, value, x) => sum + (x - middle) * (value - mean), 0);
  const variance = values.reduce((sum, _, x) => sum + (x - middle) ** 2, 0);
  const slope = covariance / variance;

  return { slope, at: index => mean + slope * (index - middle) };
}
