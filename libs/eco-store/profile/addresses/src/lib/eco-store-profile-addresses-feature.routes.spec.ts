import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ResolveFn } from '@angular/router';
import { pocketBaseUserProfileStore } from '@plastik/auth/pocketbase/data-access';
import { firstValueFrom, Observable } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { ecoStoreProfileAddressesFeatureRoutes } from './eco-store-profile-addresses-feature.routes';

describe('the routes of the saved addresses', () => {
  it.each(['', 'nova', ':id'])('open "%s" when the addresses fail to load', async path => {
    const hasAddressesError = signal(false);
    const getUserAddresses = vi.fn(async () => hasAddressesError.set(true));

    TestBed.configureTestingModule({
      providers: [
        {
          provide: pocketBaseUserProfileStore,
          useValue: {
            addressesLoaded: signal(false),
            hasAddressesError,
            areAddressesSettled: hasAddressesError,
            getUserAddresses,
          },
        },
      ],
    });

    const route = ecoStoreProfileAddressesFeatureRoutes.find(route => route.path === path);
    const resolver = route?.resolve?.['addressesLoaded'] as ResolveFn<boolean>;
    const result = TestBed.runInInjectionContext(() =>
      resolver({} as never, {} as never)
    ) as Observable<boolean>;
    const opened = firstValueFrom(result);

    TestBed.tick();

    expect(await opened).toBe(true);
    expect(getUserAddresses).toHaveBeenCalledTimes(1);
  });
});
