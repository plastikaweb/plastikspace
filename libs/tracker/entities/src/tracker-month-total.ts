/**
 * A row of the `monthly_totals` view: what one month adds up to, leaving out the bin and the
 * planned expenses. A month with no expenses has no row.
 */
export interface TrackerMonthTotal {
  readonly id: string;
  readonly owner: string;
  /** The month, as `YYYY-MM`. */
  readonly month: string;
  readonly totalCents: number;
  /** How many expenses it has. */
  readonly count: number;
}

/**
 * A row of the `monthly_tag_totals` view: what one tag adds up to in one month. An expense with
 * several tags counts in each, so the rows of a month can add up to more than its total.
 */
export interface TrackerMonthTagTotal extends TrackerMonthTotal {
  /** The id of the tag. */
  readonly tag: string;
}
