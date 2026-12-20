import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import {
  provideTranslateCompiler,
  provideTranslateService,
  TranslateService,
} from '@ngx-translate/core';
import { POCKETBASE_INSTANCE } from '@plastik/core/api-pocketbase';
import { mockPocketBase } from '@plastik/core/api-pocketbase/testing';
import { provideEnvironmentPocketBaseTranslationMock } from '@plastik/core/environments/testing';
import { ecoStoreCartStore } from '@plastik/eco-store/cart/data-access';
import { mockEcoStoreCartStore } from '@plastik/eco-store/cart/data-access/testing';
import { ecoStoreProductsStore } from '@plastik/eco-store/products/data-access';
import { mockEcoStoreProductsStore } from '@plastik/eco-store/products/data-access/testing';
import { ecoStoreTenantStore } from '@plastik/eco-store/tenant';
import { mockEcoStoreTenantStore } from '@plastik/eco-store/tenant/testing';
import { TranslateFormatJsCompiler } from 'ngx-translate-formatjs-compiler';
import { axe } from 'vitest-axe';
import EcoStoreProductFeatureComponent from './eco-store-product-feature.component';

describe('EcoStoreProductFeatureComponent', () => {
  let component: EcoStoreProductFeatureComponent;
  let fixture: ComponentFixture<EcoStoreProductFeatureComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EcoStoreProductFeatureComponent],
      providers: [
        provideTranslateService(),
        provideEnvironmentPocketBaseTranslationMock(),
        provideRouter([]),
        {
          provide: POCKETBASE_INSTANCE,
          useValue: mockPocketBase,
        },
        {
          provide: ecoStoreTenantStore,
          useValue: mockEcoStoreTenantStore,
        },
        {
          provide: ecoStoreCartStore,
          useValue: mockEcoStoreCartStore,
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(EcoStoreProductFeatureComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have no accessibility violations', async () => {
    const results = await axe(fixture.nativeElement);

    expect(results).toHaveNoViolations();
  }, 10000);
});

describe('EcoStoreProductFeatureComponent thumbnails', () => {
  let fixture: ComponentFixture<EcoStoreProductFeatureComponent>;

  const product = {
    id: 'prod1',
    collectionId: 'products',
    name: 'Oli d’oliva',
    slug: 'oli-oliva',
    categoryName: 'Rebost',
    categorySlug: 'rebost',
    categoryIcon: 'kitchen',
    images: ['front.jpg', 'back.jpg'],
    priceWithIva: 5.5,
    unitType: 'unit',
    unitBase: 1,
    minQuantity: 1,
    stock: 10,
  };

  const thumbnails = (): HTMLButtonElement[] =>
    Array.from(fixture.nativeElement.querySelectorAll('.media-thumbnails button'));

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EcoStoreProductFeatureComponent],
      providers: [
        provideTranslateService({
          compiler: provideTranslateCompiler(TranslateFormatJsCompiler),
        }),
        provideEnvironmentPocketBaseTranslationMock(),
        provideRouter([]),
        { provide: POCKETBASE_INSTANCE, useValue: mockPocketBase },
        { provide: ecoStoreTenantStore, useValue: mockEcoStoreTenantStore },
        {
          provide: ecoStoreCartStore,
          useValue: { ...mockEcoStoreCartStore, entityMap: signal({}) },
        },
        {
          provide: ecoStoreProductsStore,
          useValue: {
            ...mockEcoStoreProductsStore,
            selectedItemId: signal(product.id),
            productsWithTranslatedText: signal([product]),
            sort: signal({ active: 'name', direction: 'asc' }),
            pagination: signal({ page: 1, perPage: 10 }),
          },
        },
      ],
    }).compileComponents();

    const translate = TestBed.inject(TranslateService);

    translate.setTranslation('ca', { products: { selectThumbnail: '{name}: imatge {index}' } });
    translate.use('ca');

    fixture = TestBed.createComponent(EcoStoreProductFeatureComponent);
    await fixture.whenStable();
  });

  it('should name each thumbnail in the active language, counting from 1', () => {
    expect(thumbnails().map(button => button.querySelector('img')?.alt)).toEqual([
      'Oli d’oliva: imatge 1',
      'Oli d’oliva: imatge 2',
    ]);
  });

  it('should mark the thumbnail of the image on screen as current', async () => {
    const current = () => thumbnails().map(button => button.getAttribute('aria-current'));

    expect(current()).toEqual(['true', null]);

    thumbnails()[1].click();
    await fixture.whenStable();

    expect(current()).toEqual([null, 'true']);
  });

  it('should have no accessibility violations in the thumbnails', async () => {
    const results = await axe(fixture.nativeElement.querySelector('.media-thumbnails'));

    expect(results).toHaveNoViolations();
  }, 10000);
});
