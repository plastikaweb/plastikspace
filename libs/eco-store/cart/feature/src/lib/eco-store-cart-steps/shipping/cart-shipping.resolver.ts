import { inject } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { ResolveFn } from '@angular/router';
import { pocketBaseUserProfileStore } from '@plastik/auth/pocketbase/data-access';
import { ecoStoreCartStore } from '@plastik/eco-store/cart/data-access';
import { ecoStoreTenantStore } from '@plastik/eco-store/tenant';
import { combineLatest, filter, firstValueFrom, map, take } from 'rxjs';

export const cartShippingResolver: ResolveFn<boolean> = async () => {
  const userProfileStore = inject(pocketBaseUserProfileStore);
  const tenantStore = inject(ecoStoreTenantStore);
  const cartStore = inject(ecoStoreCartStore);

  userProfileStore.getUserAddresses();
  tenantStore.getTenantAddresses();
  cartStore.loadAndMergeUserCart();

  const tenantLoaded$ = toObservable(tenantStore.loaded);
  const userAddressesLoaded$ = toObservable(userProfileStore.addressesLoaded);
  const tenantAddressesLoaded$ = toObservable(tenantStore.addressesLoaded);

  return firstValueFrom(
    combineLatest([tenantLoaded$, userAddressesLoaded$, tenantAddressesLoaded$]).pipe(
      filter(
        ([tenantLoaded, userLoaded, tenantAddressesLoaded]) =>
          tenantLoaded && userLoaded && tenantAddressesLoaded
      ),
      take(1),
      map(() => true)
    )
  );
};

/**
 * Loads the addresses of the member at the shipping step. The resolver of the cart does not run again
 * between its steps, and a guest in the cart may sign in from another tab: their addresses are then missing.
 * @returns {Promise<boolean>} True once the request ended; a failed one leaves the step open, as before.
 */
export const cartUserAddressesResolver: ResolveFn<boolean> = async () => {
  const userProfileStore = inject(pocketBaseUserProfileStore);

  if (!userProfileStore.addressesLoaded()) {
    await userProfileStore.getUserAddresses();
  }

  return true;
};
