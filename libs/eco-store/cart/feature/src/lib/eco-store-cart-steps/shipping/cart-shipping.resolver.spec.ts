import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ResolveFn } from '@angular/router';
import { pocketBaseUserProfileStore } from '@plastik/auth/pocketbase/data-access';
import { describe, expect, it, vi } from 'vitest';
import { ecoStoreCartRoutes } from '../../eco-store-cart.routes';

/**
 * Runs the resolver that the shipping step has in the routes of the cart.
 * @param {boolean} hasAddresses Whether the store holds the addresses of the member already.
 * @returns {Promise<{ result: unknown, getUserAddresses: ReturnType<typeof vi.fn> }>} The resolved value and the request spy.
 */
async function resolveShippingStep(
  hasAddresses: boolean
): Promise<{ result: unknown; getUserAddresses: ReturnType<typeof vi.fn> }> {
  const getUserAddresses = vi.fn(() => Promise.resolve());

  TestBed.configureTestingModule({
    providers: [
      {
        provide: pocketBaseUserProfileStore,
        useValue: { addressesLoaded: signal(hasAddresses), getUserAddresses },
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
});
