import { computed, signal } from '@angular/core';
import {
  EcoStoreTenantLogisticsDeliveryOption,
  EcoStoreTenantLogisticsDeliveryType,
} from '@plastik/eco-store/entities';

import { deliveryCost } from './eco-store-delivery-cost';

const addressesLoaded = signal(true);
const hasAddressesError = signal(false);

export const mockEcoStoreTenantStore = {
  loaded: signal(true),
  addressesLoaded,
  hasAddressesError,
  areAddressesSettled: computed(() => addressesLoaded() || hasAddressesError()),
  getTenantAddresses: vi.fn(() => Promise.resolve()),
  tenant: signal({
    name: 'tenant',
    normalizedName: 'test-tenant',
    id: 'tenant',
    slogan: 'slogan',
    logo: 'logo',
    logisticsConfig: {
      options: [
        {
          type: 'pickup',
          enabled: true,
          instructions: 'Pickup instructions',
          cost: 0,
          tiers: [],
        },
      ] as EcoStoreTenantLogisticsDeliveryOption[],
    },
  }),
  tenantLegalAddress: vi.fn().mockReturnValue({}),
  tenantAddressesContacts: vi.fn().mockReturnValue([]),
  isStoreOpen: vi.fn().mockReturnValue(true),
  storeStatus: vi.fn().mockReturnValue('OPEN'),
  nextOpenDate: vi.fn().mockReturnValue(new Date()),
  is24h: vi.fn().mockReturnValue(false),
  isShippingAvailable: vi.fn().mockReturnValue(true),
  getTenantDeliveryOptionSlotsDays: vi.fn().mockReturnValue([]),
  getTenantDeliveryOptionSlotsTimes: vi.fn().mockReturnValue([]),
  getTenantDeliveryOptionCost: vi.fn(
    (type: EcoStoreTenantLogisticsDeliveryType, amount: number): number =>
      deliveryCost(
        mockEcoStoreTenantStore
          .tenant()
          .logisticsConfig.options.find((option): boolean => option.type === type),
        amount
      )
  ),
  getTenantDeliveryPriceTiers: vi.fn().mockReturnValue([]),
  getTenantAvailableShippingMethods: vi.fn().mockReturnValue([]),
  getTiersOrInstructions: vi.fn().mockReturnValue(null),
  closedReasonTranslated: signal(null),
  tenantDescriptionTranslated: signal(null),
};
