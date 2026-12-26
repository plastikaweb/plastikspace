import { computed, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CanActivateFn, provideRouter } from '@angular/router';
import { pocketBaseUserProfileStore } from '@plastik/auth/pocketbase/data-access';
import { mockPocketBaseUserProfileStore } from '@plastik/auth/pocketbase/data-access/testing';
import { ecoStoreCartStore } from '@plastik/eco-store/cart/data-access';
import { ecoStoreTenantStore } from '@plastik/eco-store/tenant';
import { describe, expect, it } from 'vitest';
import { shippingAvailableGuard } from './shipping-available.guard';
import { shippingInfoGuard } from './shipping-info.guard';
import { shippingUnavailableGuard } from './shipping-unavailable.guard';

/**
 * Runs a guard of the cart on a direct visit: nobody has asked for the addresses of the cooperative.
 * @param {CanActivateFn} guard The guard.
 * @param {object} state What the stores say.
 * @param {boolean} state.hasFailed Whether the addresses of the cooperative failed to load.
 * @param {boolean} state.isAvailable Whether the cooperative has a delivery method, known once the
 *   request has ended.
 * @param {boolean} state.isShippingOk Whether the delivery details of the cart are complete.
 * @returns {Promise<string>} The decision, as text.
 */
async function runGuard(
  guard: CanActivateFn,
  { hasFailed = false, isAvailable = true, isShippingOk = true }
): Promise<string> {
  const addressesLoaded = signal(false);
  const hasAddressesError = signal(false);
  const areAddressesSettled = computed(() => addressesLoaded() || hasAddressesError());

  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      {
        provide: ecoStoreTenantStore,
        useValue: {
          loaded: signal(true),
          addressesLoaded,
          hasAddressesError,
          areAddressesSettled,
          isShippingAvailable: computed(() => areAddressesSettled() && isAvailable),
          getTenantAddresses: async (): Promise<void> => {
            await Promise.resolve();
            addressesLoaded.set(!hasFailed);
            hasAddressesError.set(hasFailed);
          },
        },
      },
      { provide: pocketBaseUserProfileStore, useValue: mockPocketBaseUserProfileStore },
      {
        provide: ecoStoreCartStore,
        useValue: {
          isShippingOk: signal(isShippingOk),
          isAwaitingFirstSync: signal(false),
        },
      },
    ],
  });

  const decision = TestBed.runInInjectionContext(() => guard({} as never, {} as never));

  TestBed.tick();

  return String(await decision);
}

describe('the delivery guards of the cart', () => {
  it('open the confirmation when the delivery details are complete', async () => {
    expect(await runGuard(shippingInfoGuard, {})).toBe('true');
  });

  it('go back to the delivery step when they are not', async () => {
    expect(await runGuard(shippingInfoGuard, { isShippingOk: false })).toBe('/cistella/enviament');
  });

  it('go back to the delivery step, which says why, when the addresses failed', async () => {
    expect(await runGuard(shippingInfoGuard, { hasFailed: true })).toBe('/cistella/enviament');
  });

  it('open the delivery step when the method is only known from the addresses', async () => {
    expect(await runGuard(shippingAvailableGuard, {})).toBe('true');
  });

  it('close the page of no delivery method when the method is only known from the addresses', async () => {
    expect(await runGuard(shippingUnavailableGuard, {})).toBe('/cistella/resum');
  });

  it.each([true, false])(
    'send to one page only when the addresses failed (a method available: %s)',
    async isAvailable => {
      const state = { hasFailed: true, isAvailable };
      const available = await runGuard(shippingAvailableGuard, state);

      TestBed.resetTestingModule();
      const unavailable = await runGuard(shippingUnavailableGuard, state);

      expect([available, unavailable].filter(decision => decision === 'true')).toHaveLength(1);
    }
  );
});
