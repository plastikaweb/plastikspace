import { computed, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ResolveFn } from '@angular/router';
import { pocketBaseUserProfileStore } from '@plastik/auth/pocketbase/data-access';
import { ecoStoreCartStore } from '@plastik/eco-store/cart/data-access';
import { ecoStoreTenantStore } from '@plastik/eco-store/tenant';
import { describe, expect, it, vi } from 'vitest';
import { ecoStoreCartRoutes } from '../../eco-store-cart.routes';

/**
 * Runs the resolver that the shipping step has in the routes of the cart.
 * @param {boolean} hasAddresses Whether the store holds the addresses of the member already.
 * @param {boolean} hasFailed Whether their request failed when the cart opened.
 * @returns {Promise<{ result: unknown, getUserAddresses: ReturnType<typeof vi.fn> }>} The resolved value and the request spy.
 */
async function resolveShippingStep(
  hasAddresses: boolean,
  hasFailed = false
): Promise<{ result: unknown; getUserAddresses: ReturnType<typeof vi.fn> }> {
  const getUserAddresses = vi.fn(() => Promise.resolve());

  TestBed.configureTestingModule({
    providers: [
      {
        provide: pocketBaseUserProfileStore,
        useValue: {
          addressesLoaded: signal(hasAddresses),
          hasAddressesError: signal(hasFailed),
          areAddressesSettled: signal(hasAddresses || hasFailed),
          getUserAddresses,
        },
      },
    ],
  });

  const step = ecoStoreCartRoutes[0].children?.find(({ path }) => path === 'enviament');
  const resolver = step?.resolve?.['userAddresses'] as ResolveFn<boolean>;
  const result = await TestBed.runInInjectionContext(() => resolver({} as never, {} as never));

  return { result, getUserAddresses };
}

describe('the addresses of the shipping step', () => {
  it('load when the member signed in after the cart opened', async () => {
    const { result, getUserAddresses } = await resolveShippingStep(false);

    expect(getUserAddresses).toHaveBeenCalledTimes(1);
    expect(result).toBe(true);
  });

  it('are not requested again when the cart loaded them', async () => {
    const { result, getUserAddresses } = await resolveShippingStep(true);

    expect(getUserAddresses).not.toHaveBeenCalled();
    expect(result).toBe(true);
  });

  it('are not requested again when they have just failed: the cart offers to try again', async () => {
    const { result, getUserAddresses } = await resolveShippingStep(false, true);

    expect(getUserAddresses).not.toHaveBeenCalled();
    expect(result).toBe(true);
  });
});

describe('the addresses of the cart', () => {
  type Outcome = 'loaded' | 'failed';

  /**
   * Runs the resolver of the cart over two requests of addresses that are still on their way.
   * @returns {object} The result of the resolver, whether it has ended, and what ends each request.
   */
  function openCart() {
    const addressStore = () => {
      const addressesLoaded = signal(false);
      const hasAddressesError = signal(false);
      const end = (outcome: Outcome) =>
        (outcome === 'loaded' ? addressesLoaded : hasAddressesError).set(true);

      const areAddressesSettled = computed(() => addressesLoaded() || hasAddressesError());

      return {
        end,
        value: { loaded: signal(true), addressesLoaded, hasAddressesError, areAddressesSettled },
      };
    };
    const member = addressStore();
    const tenant = addressStore();
    const hasEnded = vi.fn();

    TestBed.configureTestingModule({
      providers: [
        {
          provide: pocketBaseUserProfileStore,
          useValue: { ...member.value, getUserAddresses: vi.fn() },
        },
        {
          provide: ecoStoreTenantStore,
          useValue: { ...tenant.value, getTenantAddresses: vi.fn(() => Promise.resolve()) },
        },
        { provide: ecoStoreCartStore, useValue: { loadAndMergeUserCart: vi.fn() } },
      ],
    });

    const resolver = ecoStoreCartRoutes[0].resolve?.['addresses'] as ResolveFn<boolean>;
    const result = TestBed.runInInjectionContext(() =>
      resolver({} as never, {} as never)
    ) as Promise<boolean>;

    result.then(hasEnded);

    return { result, hasEnded, member, tenant };
  }

  it.each<[Outcome, Outcome]>([
    ['loaded', 'loaded'],
    ['failed', 'loaded'],
    ['loaded', 'failed'],
    ['failed', 'failed'],
  ])('open it once those of the member %s and those of the cooperative %s', async (own, shared) => {
    const { result, hasEnded, member, tenant } = openCart();

    member.end(own);
    TestBed.tick();
    await Promise.resolve();
    expect(hasEnded).not.toHaveBeenCalled();

    tenant.end(shared);
    TestBed.tick();

    expect(await result).toBe(true);
  });
});
