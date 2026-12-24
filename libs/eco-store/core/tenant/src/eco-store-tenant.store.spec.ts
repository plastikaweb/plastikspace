import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { EcoStoreTenant, EcoStoreTenantLogisticsDeliveryOption } from '@plastik/eco-store/entities';

import { EcoStoreTenantAddressService } from './eco-store-tenant-address.service';
import { EcoStoreTenantBaseService } from './eco-store-tenant-base.service';
import { ecoStoreTenantStore } from './eco-store-tenant.store';

describe('ecoStoreTenantStore', () => {
  /**
   * Creates the store of a cooperative with the given delivery options.
   * @param { EcoStoreTenantLogisticsDeliveryOption[] | null } options - Its options; `null` while no cooperative is loaded.
   * @returns { InstanceType<typeof ecoStoreTenantStore> } The store.
   */
  function setup(options: EcoStoreTenantLogisticsDeliveryOption[] | null) {
    const tenant = options && ({ id: 'tenant', logisticsConfig: { options } } as EcoStoreTenant);

    TestBed.configureTestingModule({
      providers: [
        provideTranslateService(),
        { provide: EcoStoreTenantAddressService, useValue: {} },
        { provide: EcoStoreTenantBaseService, useValue: { tenant: signal(tenant) } },
      ],
    });

    const store = TestBed.inject(ecoStoreTenantStore);

    TestBed.tick();

    return store;
  }

  describe('getTenantDeliveryOptionCost', () => {
    it('charges what the settings of the method chosen say', () => {
      const store = setup([
        { type: 'pickup', enabled: true, cost: 2 },
        {
          type: 'delivery',
          enabled: true,
          cost: 10,
          tiers: [
            { min: 50, cost: 5 },
            { min: 100, cost: 0 },
          ],
        },
      ]);

      expect(store.getTenantDeliveryOptionCost('pickup', 55)).toBe(2);
      expect(store.getTenantDeliveryOptionCost('delivery', 11)).toBe(10);
      expect(store.getTenantDeliveryOptionCost('delivery', 55)).toBe(5);
      expect(store.getTenantDeliveryOptionCost('delivery', 110)).toBe(0);
    });

    it('reads only the first option of a method', () => {
      const store = setup([
        { type: 'delivery', enabled: false, cost: 4 },
        { type: 'delivery', enabled: true, cost: 7 },
      ]);

      expect(store.getTenantDeliveryOptionCost('delivery', 11)).toBe(0);
    });

    it('charges nothing while no cooperative is loaded', () => {
      expect(setup(null).getTenantDeliveryOptionCost('delivery', 11)).toBe(0);
    });

    it('skips an empty option in the settings', () => {
      const options = [null, { type: 'pickup', enabled: true, cost: 2 }];
      const store = setup(options as EcoStoreTenantLogisticsDeliveryOption[]);

      expect(store.getTenantDeliveryOptionCost('pickup', 11)).toBe(2);
      expect(store.getTenantDeliveryOptionCost('delivery', 11)).toBe(0);
    });

    it('charges nothing when the options are not a list', () => {
      const options: unknown = { type: 'delivery', enabled: true, cost: 4 };
      const store = setup(options as EcoStoreTenantLogisticsDeliveryOption[]);

      expect(store.getTenantDeliveryOptionCost('delivery', 11)).toBe(0);
    });
  });
});
