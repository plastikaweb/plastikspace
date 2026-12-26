import { computed, inject } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { CanActivateFn, Router, UrlTree } from '@angular/router';
import { ecoStoreCartStore } from '@plastik/eco-store/cart/data-access';
import { ecoStoreTenantStore } from '@plastik/eco-store/tenant';
import { filter, firstValueFrom } from 'rxjs';
import { CartAddressesService } from '../cart-addresses/cart-addresses.service';

export const shippingInfoGuard: CanActivateFn = async (): Promise<boolean | UrlTree> => {
  const addresses = inject(CartAddressesService);
  const cartStore = inject(ecoStoreCartStore);
  const tenantStore = inject(ecoStoreTenantStore);
  const router = inject(Router);

  const isCartKnown$ = toObservable(computed(() => !cartStore.isAwaitingFirstSync()));
  // The delivery step is where the member can load the addresses again.
  const isDeliveryComplete = computed(
    () => cartStore.isShippingOk() && !tenantStore.hasAddressesError()
  );

  await addresses.whenTenantSettled();
  await firstValueFrom(isCartKnown$.pipe(filter(Boolean)));

  return isDeliveryComplete() || router.createUrlTree(['/cistella/enviament']);
};
