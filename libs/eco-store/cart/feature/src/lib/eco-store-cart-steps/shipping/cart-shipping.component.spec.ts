import { signal } from '@angular/core';
import {
  ComponentFixture,
  DeferBlockBehavior,
  DeferBlockState,
  TestBed,
} from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { pocketBaseUserProfileStore } from '@plastik/auth/pocketbase/data-access';
import { ecoStoreCartStore } from '@plastik/eco-store/cart/data-access';
import { mockEcoStoreCartStore } from '@plastik/eco-store/cart/data-access/testing';
import { EcoStoreTenantLogisticsDeliveryType } from '@plastik/eco-store/entities';
import { ecoStoreTenantStore } from '@plastik/eco-store/tenant';
import { mockEcoStoreTenantStore } from '@plastik/eco-store/tenant/testing';
import { axe } from 'vitest-axe';
import { CartShippingComponent } from './cart-shipping.component';

describe('CartShippingComponent', () => {
  let component: CartShippingComponent;
  let fixture: ComponentFixture<CartShippingComponent>;

  const cartStore = {
    ...mockEcoStoreCartStore,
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
    loaded: signal(true),
    user: signal({
      id: '1',
      name: 'user',
      email: 'user@example.com',
      role: 'user',
      contacts: [],
    }),
  };

  beforeEach(async () => {
    cartStore.method.set(null);
    deliveryTiers.set(tiers);
    await TestBed.configureTestingModule({
      imports: [CartShippingComponent],
      providers: [
        provideRouter([]),
        provideTranslateService(),
        { provide: ecoStoreCartStore, useValue: cartStore },
        { provide: pocketBaseUserProfileStore, useValue: mockUserProfileStore },
        {
          provide: ecoStoreTenantStore,
          useValue: {
            ...mockEcoStoreTenantStore,
            getTenantDeliveryPriceTiers: deliveryTiers,
          },
        },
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
});
