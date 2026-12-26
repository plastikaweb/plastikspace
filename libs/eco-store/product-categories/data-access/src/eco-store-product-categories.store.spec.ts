import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { ecoStoreTenantStore } from '@plastik/eco-store/tenant';
import { notificationStore } from '@plastik/shared/notification/data-access';
import { throwError } from 'rxjs';
import { EcoStoreProductCategoriesStatsService } from './eco-store-product-categories-stats.service';
import { ecoStoreProductCategoriesStore } from './eco-store-product-categories.store';

describe('ecoStoreProductCategoriesStore', () => {
  it('offers to close the error of a failed load, with a key the language files have', () => {
    const show = vi.fn();

    TestBed.configureTestingModule({
      providers: [
        provideTranslateService(),
        { provide: notificationStore, useValue: { show } },
        {
          provide: ecoStoreTenantStore,
          useValue: { loaded: signal(true), tenant: signal({ id: 'tenant1' }) },
        },
        {
          provide: EcoStoreProductCategoriesStatsService,
          useValue: { getFullList: () => throwError(() => new Error('Something went wrong.')) },
        },
      ],
    });
    TestBed.inject(ecoStoreProductCategoriesStore);
    TestBed.tick();

    expect(show).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ type: 'error', action: 'common.close' })
    );
  });
});
