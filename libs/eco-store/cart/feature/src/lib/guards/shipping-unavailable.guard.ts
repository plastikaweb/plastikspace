import { inject } from '@angular/core';
import { CanActivateFn, Router, UrlTree } from '@angular/router';
import { ecoStoreTenantStore } from '@plastik/eco-store/tenant';
import { CartAddressesService } from '../cart-addresses/cart-addresses.service';

export const shippingUnavailableGuard: CanActivateFn = async (): Promise<boolean | UrlTree> => {
  const addresses = inject(CartAddressesService);
  const tenantStore = inject(ecoStoreTenantStore);
  const router = inject(Router);

  // A pickup may have its times in the addresses, so the answer is not known before they end.
  await addresses.whenTenantSettled();

  return !tenantStore.isShippingAvailable() || router.createUrlTree(['/cistella/resum']);
};
