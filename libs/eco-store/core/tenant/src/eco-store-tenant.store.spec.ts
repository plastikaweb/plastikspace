import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { EcoStoreTenant, EcoStoreTenantLogisticsDeliveryOption } from '@plastik/eco-store/entities';
import { of, Subject, throwError } from 'rxjs';

import { EcoStoreTenantAddressService } from './eco-store-tenant-address.service';
import { EcoStoreTenantBaseService } from './eco-store-tenant-base.service';
import { ecoStoreTenantStore } from './eco-store-tenant.store';

describe('ecoStoreTenantStore', () => {
  /**
   * Creates the store of a cooperative with the given delivery options.
   * @param { EcoStoreTenantLogisticsDeliveryOption[] | null } options - Its options; `null` while no cooperative is loaded.
   * @param { () => unknown } getFullList - What answers the request of its addresses.
   * @returns { InstanceType<typeof ecoStoreTenantStore> } The store.
   */
  function setup(
    options: EcoStoreTenantLogisticsDeliveryOption[] | null,
    getFullList = vi.fn(() => of<unknown[]>([]))
  ) {
    const tenant = options && ({ id: 'tenant', logisticsConfig: { options } } as EcoStoreTenant);

    TestBed.configureTestingModule({
      providers: [
        provideTranslateService(),
        { provide: EcoStoreTenantAddressService, useValue: { getFullList } },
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

  describe('getTenantAddresses', () => {
    const pickupByAddress: EcoStoreTenantLogisticsDeliveryOption[] = [
      { type: 'pickup', enabled: true, cost: 0 },
    ];
    const address = { id: 'point', instructions: 'Ring the bell' };
    const failure = throwError(() => ({ code: 400 }));

    it('says that the addresses failed, and keeps the cooperative loaded', async () => {
      const store = setup(
        pickupByAddress,
        vi.fn(() => failure)
      );

      await store.getTenantAddresses();

      expect(store.hasAddressesError()).toBe(true);
      expect(store.areAddressesSettled()).toBe(true);
      expect(store.addressesLoaded()).toBe(false);
      expect(store.loaded()).toBe(true);
    });

    it('forgets the failure when a new request starts, and loads the addresses', async () => {
      const store = setup(
        pickupByAddress,
        vi.fn(() => of<unknown[]>([address])).mockReturnValueOnce(failure)
      );

      await store.getTenantAddresses();
      const retrying = store.getTenantAddresses();

      expect(store.hasAddressesError()).toBe(false);
      expect(store.areAddressesSettled()).toBe(false);
      await retrying;

      expect(store.hasAddressesError()).toBe(false);
      expect(store.addressesLoaded()).toBe(true);
      expect(store.addresses()).toEqual([address]);
    });

    it('leaves a cancelled request to the one that replaced it', async () => {
      const cancelled = new Subject<unknown[]>();
      const store = setup(
        pickupByAddress,
        vi.fn(() => of<unknown[]>([address])).mockReturnValueOnce(cancelled)
      );
      const loading = store.getTenantAddresses();

      await store.getTenantAddresses();
      cancelled.error({ code: 0, originalError: { isAbort: true } });
      await loading;

      expect(store.hasAddressesError()).toBe(false);
      expect(store.addressesLoaded()).toBe(true);
    });

    it('does not take a pickup for missing while its addresses are unknown', async () => {
      const store = setup(
        pickupByAddress,
        vi.fn(() => failure)
      );

      expect(store.isShippingAvailable()).toBe(false);
      await store.getTenantAddresses();
      expect(store.isShippingAvailable()).toBe(true);
    });

    it('still has no delivery method when none is enabled', async () => {
      const store = setup(
        [{ type: 'pickup', enabled: false, cost: 0 }],
        vi.fn(() => failure)
      );

      await store.getTenantAddresses();

      expect(store.isShippingAvailable()).toBe(false);
    });
  });
});
