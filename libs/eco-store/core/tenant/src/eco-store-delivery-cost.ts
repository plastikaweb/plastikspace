import { EcoStoreTenantLogisticsDeliveryOption } from '@plastik/eco-store/entities';

/**
 * @description Rounds an amount to cents.
 * It first drops the error that a sum or a product of decimals carries: 15 × 8.2 is
 * 122.99999999999999, which would miss a tier that starts at 123.
 * @param { number } amount - The amount in euros.
 * @returns { number } The amount with two decimals at most.
 */
export function roundToCents(amount: number): number {
  return Math.round(Number((amount * 100).toPrecision(12))) / 100;
}

/**
 * @description Reads a number of the logistics settings, which are JSON written by hand.
 * @param { unknown } setting - The value found: a number, or a text that holds one.
 * @returns { number } The number, or NaN when there is none to read.
 */
function readNumber(setting: unknown): number {
  const isReadable =
    typeof setting === 'number' || (typeof setting === 'string' && setting.trim() !== '');

  return isReadable ? Number(setting) : NaN;
}

/**
 * @description What a cooperative charges to deliver an order.
 * It is the cost of the highest tier that the amount reaches, whatever their order in the settings,
 * and the cost of the option when it reaches none. A setting that cannot be read does not stop the
 * calculation: such a tier is skipped, such a cost is 0.
 *
 * The PocketBase hook that stores the order (`on_create_order.pb.js`) has to charge the same (BUG-021):
 * `delivery-cost.cases.json` holds the cases for both.
 * @param { EcoStoreTenantLogisticsDeliveryOption | null | undefined } option - The delivery option chosen.
 * @param { number } amount - The products of the order, with VAT, rounded to cents.
 * @returns { number } The delivery cost.
 */
export function deliveryCost(
  option: EcoStoreTenantLogisticsDeliveryOption | null | undefined,
  amount: number
): number {
  if (!option?.enabled) return 0;

  const reachedTier = (Array.isArray(option.tiers) ? option.tiers : [])
    .filter(tier => amount >= readNumber(tier?.min))
    .sort((first, second) => readNumber(second.min) - readNumber(first.min))[0];
  const cost = readNumber((reachedTier ?? option).cost);

  return cost > 0 && Number.isFinite(cost) ? roundToCents(cost) : 0;
}
