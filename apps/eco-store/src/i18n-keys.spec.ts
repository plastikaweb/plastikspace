import { PocketBaseUserRoles } from '@plastik/core/entities';
import {
  DAYS_MAP,
  EcoStoreTenantLogisticsDeliveryType,
  ORDER_STATUS_LABEL_MAP,
  ProductUnitType,
} from '@plastik/eco/entities';
import { missingTranslationKeys } from '@plastik/eco/util';

import ca from '../public/i18n/ca.json';
import en from '../public/i18n/en.json';
import es from '../public/i18n/es.json';

// Records, so that a new member of one of these types does not compile until it is here.
const UNIT_TYPES: Record<ProductUnitType, true> = {
  unit: true,
  weight: true,
  volume: true,
  unitWithFixedVolume: true,
  unitWithFixedWeight: true,
  unitWithVariableWeight: true,
  unitWithVariableVolume: true,
};
const DELIVERY_TYPES: Record<EcoStoreTenantLogisticsDeliveryType, true> = {
  pickup: true,
  delivery: true,
};
const ROLES: Record<PocketBaseUserRoles, true> = {
  PARTNER: true,
  GLOBAL_ADMIN: true,
  TENANT_ADMIN: true,
};

// The keys that the code builds from parts, which `yarn i18n:validate` cannot read (META-73).
const KEYS = [
  ...Object.values(ORDER_STATUS_LABEL_MAP),
  ...Object.keys(UNIT_TYPES).flatMap(type =>
    ['abbr', 'count', 'measure', 'type'].map(group => `products.unit.${group}.${type}`)
  ),
  ...Object.keys(DAYS_MAP).flatMap(day =>
    ['cart.shipping.weekdaysLabels', 'common.weekdays', 'orders.detail.days'].map(
      group => `${group}.${day}`
    )
  ),
  ...Object.keys(DELIVERY_TYPES).flatMap(type => [
    `cart.summary.${type}`,
    `cart.shipping.method.${type}.title`,
  ]),
  ...Object.keys(ROLES).map(role => `users.role.${role}`),
];

describe('translation keys built at run time', () => {
  it.each([
    ['ca', ca],
    ['es', es],
    ['en', en],
  ])('have a text in %s', (_language, texts) => {
    expect(missingTranslationKeys(texts, KEYS)).toEqual([]);
  });
});
