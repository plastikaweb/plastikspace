import { EcoStoreTenantLogisticsDeliveryOption } from '@plastik/eco-store/entities';

import cases from './delivery-cost.cases.json';
import { deliveryCost, roundToCents } from './eco-store-delivery-cost';

describe('deliveryCost', () => {
  it.each(cases)('$name', ({ option, amount, cost }) => {
    expect(deliveryCost(option as EcoStoreTenantLogisticsDeliveryOption, amount)).toBe(cost);
  });

  it('charges nothing when the cooperative does not have the option', () => {
    expect(deliveryCost(null, 11)).toBe(0);
    expect(deliveryCost(undefined, 11)).toBe(0);
  });

  it('leaves the tiers in the order of the settings', () => {
    const tiers = Object.freeze([
      { min: 0, cost: 10 },
      { min: 50, cost: 5 },
    ]) as EcoStoreTenantLogisticsDeliveryOption['tiers'];

    expect(deliveryCost({ type: 'delivery', enabled: true, tiers }, 55)).toBe(5);
  });
});

describe('roundToCents', () => {
  it.each([
    [15 * 8.2, 123],
    [100 * 0.29, 29],
    [50 * 1.1, 55],
    [0.1 + 0.2, 0.3],
    [1.005, 1.01],
    [2.675, 2.68],
    [9.9, 9.9],
    [0, 0],
  ])('rounds %s to %s', (amount, expected) => {
    expect(roundToCents(amount)).toBe(expected);
  });
});
