import type PocketBase from 'pocketbase';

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
}

/**
 * The PocketBase filter of a query. It never includes what is in the bin.
 * @param {TrackerExpensesQuery} query The query.
 * @param {PocketBase['filter']} bind What quotes the values: `filter()` of the SDK.
 * @returns {string} The filter.
 */
export function trackerExpensesFilter(
  { from, to, minCents, maxCents }: TrackerExpensesQuery,
  bind: PocketBase['filter']
): string {
  return [
    'deletedAt = ""',
    ...(from === null ? [] : [bind('date >= {:from}', { from })]),
    ...(to === null ? [] : [bind('date <= {:to}', { to })]),
    ...(minCents === null
      ? []
      : [
          bind('(amountCents >= {:min} || amountCents <= {:negative})', {
            min: minCents,
            negative: -minCents,
          }),
        ]),
    ...(maxCents === null
      ? []
      : [
          bind('amountCents <= {:max} && amountCents >= {:negative}', {
            max: maxCents,
            negative: -maxCents,
          }),
        ]),
  ].join(' && ');
}
