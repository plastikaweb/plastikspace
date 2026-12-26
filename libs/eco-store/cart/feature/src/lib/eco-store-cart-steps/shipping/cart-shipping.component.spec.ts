import { signal } from '@angular/core';
import {
  ComponentFixture,
  DeferBlockBehavior,
  DeferBlockState,
  TestBed,
} from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { pocketBaseUserProfileStore } from '@plastik/auth/pocketbase/data-access';
import { ecoStoreCartStore } from '@plastik/eco-store/cart/data-access';
import { mockEcoStoreCartStore } from '@plastik/eco-store/cart/data-access/testing';
import { EcoStoreTenantLogisticsDeliveryType } from '@plastik/eco-store/entities';
import { EcoStorePriceSummaryComponent } from '@plastik/eco-store/price-summary';
import { ecoStoreTenantStore } from '@plastik/eco-store/tenant';
import { mockEcoStoreTenantStore } from '@plastik/eco-store/tenant/testing';
import { axe } from 'vitest-axe';
import { CartShippingComponent } from './cart-shipping.component';

describe('CartShippingComponent', () => {
  let component: CartShippingComponent;
  let fixture: ComponentFixture<CartShippingComponent>;

  const cartStore = {
    ...mockEcoStoreCartStore,
    itemsCount: signal(2),
    canOrder: signal(true),
    isAwaitingFirstSync: signal(false),
    method: signal<EcoStoreTenantLogisticsDeliveryType | null>(null),
    shipping: signal(5),
    total: signal(126),
  };
  const tiers = [
    { min: 0, cost: 5 },
    { min: 110, cost: 3 },
    { min: 125, cost: 0 },
  ];
  const deliveryTiers = signal(tiers);

  const mockUserProfileStore = {
    getUserContacts: signal([]),
    addressesLoaded: signal(true),
    hasAddressesError: signal(false),
    isLoading: signal(false),
    loaded: signal(true),
    user: signal({
      id: '1',
      name: 'user',
      email: 'user@example.com',
      role: 'user',
      contacts: [],
    }),
  };

  const tenantStore = {
    ...mockEcoStoreTenantStore,
    getTenantDeliveryPriceTiers: deliveryTiers,
    getTenantAvailableShippingMethods: vi.fn(),
  };

  beforeEach(async () => {
    mockUserProfileStore.addressesLoaded.set(true);
    mockUserProfileStore.hasAddressesError.set(false);
    mockUserProfileStore.isLoading.set(false);
    tenantStore.addressesLoaded.set(true);
    tenantStore.hasAddressesError.set(false);
    tenantStore.getTenantAvailableShippingMethods.mockReset().mockReturnValue([]);
    cartStore.method.set(null);
    cartStore.canOrder.set(true);
    cartStore.isAwaitingFirstSync.set(false);
    deliveryTiers.set(tiers);
    await TestBed.configureTestingModule({
      imports: [CartShippingComponent],
      providers: [
        provideRouter([]),
        provideTranslateService(),
        { provide: ecoStoreCartStore, useValue: cartStore },
        { provide: pocketBaseUserProfileStore, useValue: mockUserProfileStore },
        { provide: ecoStoreTenantStore, useValue: tenantStore },
      ],
      deferBlockBehavior: DeferBlockBehavior.Manual,
    }).compileComponents();

    fixture = TestBed.createComponent(CartShippingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show the amounts of the cart, with the delivery cost in the total', () => {
    const summary = fixture.nativeElement.querySelector('eco-store-price-summary').textContent;

    expect(summary.match(/€[\d.]+/g)).toEqual(['€100.00', '€21.00', '€5.00', '€126.00']);
  });

  it('should measure the tiers on the products, without the delivery cost (BUG-022)', async () => {
    cartStore.method.set('delivery');
    fixture.detectChanges();

    const [tierStrip] = await fixture.getDeferBlocks();

    await tierStrip.render(DeferBlockState.Complete);

    // 121 € of products (100 € without VAT) and 5 € of delivery: the free delivery from 125 € is still to reach.
    expect(fixture.nativeElement.querySelector('.tier-label.active').textContent).toContain('€110');
    expect(
      fixture.nativeElement.querySelector('.cart-order-price-slots__shipping').dataset['status']
    ).toBe('info');
  });

  it('should show no tiers for a pickup', async () => {
    cartStore.method.set('pickup');
    fixture.detectChanges();

    expect(await fixture.getDeferBlocks()).toHaveLength(0);
  });

  it('should show no tiers when the cooperative has a fixed delivery cost (BUG-022)', async () => {
    deliveryTiers.set([]);
    cartStore.method.set('delivery');
    fixture.detectChanges();

    expect(await fixture.getDeferBlocks()).toHaveLength(0);
  });

  it('should have no accessibility violations', async () => {
    const results = await axe(fixture.nativeElement);

    expect(results).toHaveNoViolations();
  });

  it('should not go on to the confirmation when the cart cannot be ordered', () => {
    const submitAvailable = (): boolean =>
      fixture.debugElement
        .query(By.directive(EcoStorePriceSummaryComponent))
        .componentInstance.submitAvailable();

    component.onFormValidChange(true);
    fixture.detectChanges();
    expect(submitAvailable()).toBe(true);

    cartStore.canOrder.set(false);
    fixture.detectChanges();
    expect(submitAvailable()).toBe(false);
  });

  it('should show its skeleton while the saved cart loads for the first time', () => {
    cartStore.isAwaitingFirstSync.set(true);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[data-testid="shipping-skeleton"]')).not.toBeNull();
  });

  describe('while the addresses are missing', () => {
    const form = (): Element | null =>
      fixture.nativeElement.querySelector('plastik-shared-form-feature');
    const skeleton = (): Element | null =>
      fixture.nativeElement.querySelector('[data-testid="shipping-skeleton"]');
    const summary = (): EcoStorePriceSummaryComponent =>
      fixture.debugElement.query(By.directive(EcoStorePriceSummaryComponent)).componentInstance;

    it('should show no form when those of the member failed', () => {
      mockUserProfileStore.addressesLoaded.set(false);
      mockUserProfileStore.hasAddressesError.set(true);
      fixture.detectChanges();

      expect(form()).toBeNull();
      expect(skeleton()).toBeNull();
    });

    it('should show no form when those of the cooperative failed', () => {
      tenantStore.addressesLoaded.set(false);
      tenantStore.hasAddressesError.set(true);
      fixture.detectChanges();

      expect(form()).toBeNull();
      expect(skeleton()).toBeNull();
    });

    it('should show its skeleton while they load again', () => {
      mockUserProfileStore.addressesLoaded.set(false);
      mockUserProfileStore.isLoading.set(true);
      fixture.detectChanges();

      expect(form()).toBeNull();
      expect(skeleton()).not.toBeNull();
    });

    it('should not let a form that was valid before go on to the confirmation', () => {
      component.onFormValidChange(true);
      fixture.detectChanges();
      expect(summary().submitAvailable()).toBe(true);

      tenantStore.addressesLoaded.set(false);
      tenantStore.hasAddressesError.set(true);
      fixture.detectChanges();

      expect(summary().submitAvailable()).toBe(false);
    });

    it('should build the form again, with the methods that need them, once they load', () => {
      tenantStore.addressesLoaded.set(false);
      tenantStore.hasAddressesError.set(true);
      fixture.detectChanges();

      tenantStore.getTenantAvailableShippingMethods.mockReturnValue(['pickup']);
      tenantStore.hasAddressesError.set(false);
      tenantStore.addressesLoaded.set(true);
      fixture.detectChanges();

      expect(form()?.querySelectorAll('mat-radio-button, [role="radio"]')).toHaveLength(1);
    });
  });
});
