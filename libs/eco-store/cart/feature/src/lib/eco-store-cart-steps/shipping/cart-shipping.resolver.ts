import { computed, inject } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { ResolveFn } from '@angular/router';
import { pocketBaseUserProfileStore } from '@plastik/auth/pocketbase/data-access';
import { ecoStoreCartStore } from '@plastik/eco-store/cart/data-access';
import { ecoStoreTenantStore } from '@plastik/eco-store/tenant';
import { filter, firstValueFrom } from 'rxjs';
import { CartAddressesService } from '../../cart-addresses/cart-addresses.service';

export const cartShippingResolver: ResolveFn<boolean> = async () => {
  const addresses = inject(CartAddressesService);
  const tenantStore = inject(ecoStoreTenantStore);

  addresses.load();
  inject(ecoStoreCartStore).loadAndMergeUserCart();

  // Addresses that failed do not keep the cart closed: it opens, says so and offers to try again.
  const canOpenCart = computed(() => tenantStore.loaded() && addresses.areSettled());

  return firstValueFrom(toObservable(canOpenCart).pipe(filter(Boolean)));
};

/**
 * Loads the addresses of the member at the shipping step. The resolver of the cart does not run again
 * between its steps, and a guest in the cart may sign in from another tab: their addresses are then missing.
 * A request that has already failed is left to the button of the cart that tries again.
 * @returns {Promise<boolean>} True once the request ended, whatever its result.
 */
export const cartUserAddressesResolver: ResolveFn<boolean> = async () => {
  const userProfileStore = inject(pocketBaseUserProfileStore);

  if (!userProfileStore.areAddressesSettled()) {
    await userProfileStore.getUserAddresses();
  }

  return true;
};
