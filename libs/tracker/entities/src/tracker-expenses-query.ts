/** Whether an expense needs one of the tags asked for, or every one of them. */
export type TrackerTagsMode = 'any' | 'all';

/** Which expenses to read. Both ends of each range are included, and a null end leaves it open. */
export interface TrackerExpensesQuery {
  /** The first day, as `YYYY-MM-DD`. */
  readonly from: string | null;
  /** The last day. One still to come brings the planned expenses too. */
  readonly to: string | null;
  /** The least amount, in cents and with no sign: a refund of 39.90 € is found as 39.90 €. */
  readonly minCents: number | null;
  /** The greatest amount, in cents and with no sign. */
  readonly maxCents: number | null;
  /** The whole ids of the tags to look for. With none, the tags do not count. */
  readonly tags: readonly string[];
  readonly tagsMode: TrackerTagsMode;
  /** The whole ids of the tags that an expense must not have, not even one of them. */
  readonly withoutTags: readonly string[];
}
