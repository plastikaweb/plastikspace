import { provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { POCKETBASE_INSTANCE } from '@plastik/core/api-pocketbase';
import { mockPocketBase } from '@plastik/core/api-pocketbase/testing';
import { provideEnvironmentPocketBaseMock } from '@plastik/core/environments/testing';
import { ecoStoreOrdersStore } from '@plastik/eco-store/orders/data-access';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { EcoStoreOrdersDetailComponent } from './eco-store-orders-detail.component';

describe('EcoStoreOrdersDetailComponent', () => {
  let component: EcoStoreOrdersDetailComponent;
  let fixture: ComponentFixture<EcoStoreOrdersDetailComponent>;

  const mockOrder = {
    items: [],
    status: 'PENDING',
    created: new Date().toISOString(),
  };

  const mockStore = {
    isLoading: signal(false),
    selectedItemId: signal('1'),
    getItemById: vi.fn().mockReturnValue(mockOrder),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EcoStoreOrdersDetailComponent],
      providers: [
        provideTranslateService(),
        provideZonelessChangeDetection(),
        provideRouter([]),
        ...provideEnvironmentPocketBaseMock(),
        {
          provide: POCKETBASE_INSTANCE,
          useValue: mockPocketBase,
        },
        {
          provide: ecoStoreOrdersStore,
          useValue: mockStore,
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(EcoStoreOrdersDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should print the price of each line of the order, rounded to the cent (BUG-022)', () => {
    mockStore.getItemById.mockReturnValueOnce({
      ...mockOrder,
      items: [
        // 0.3 × 2.55 is 0.7649999999999999, which the currency pipe alone prints as 0.76.
        { productId: 'tomato', name: 'Tomato', lockedPrice: 2.55, requestedQuantity: 0.3 },
        { productId: 'oil', name: 'Oil', lockedPrice: 12.1, requestedQuantity: 2 },
      ].map(line => ({ ...line, categoryName: 'Food', unitType: 'unit', taxRate: 0.1 })),
    });
    mockStore.selectedItemId.set('2');
    fixture.detectChanges();

    const prices = (fixture.nativeElement as HTMLElement).querySelectorAll(
      'eco-cart-product-card mat-card-actions'
    );

    expect(Array.from(prices, price => price.textContent?.trim())).toEqual(['€0.77', '€24.20']);
  });
});
