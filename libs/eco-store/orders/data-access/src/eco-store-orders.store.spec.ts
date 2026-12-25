import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { pocketBaseUserProfileStore } from '@plastik/auth/pocketbase/data-access';
import { mockPocketBaseUserProfileStore } from '@plastik/auth/pocketbase/data-access/testing';
import { POCKETBASE_INSTANCE } from '@plastik/core/api-pocketbase';
import { POCKETBASE_ENVIRONMENT } from '@plastik/core/environments';
import { ecoStoreCartStore } from '@plastik/eco-store/cart/data-access';
import { EcoStoreOrder } from '@plastik/eco-store/entities';
import { activityStore } from '@plastik/shared/activity/data-access';
import { notificationStore } from '@plastik/shared/notification/data-access';
import { of, Subject } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { EcoStoreOrdersApiService } from './eco-store-orders-api.service';
import { ecoStoreOrdersStore } from './eco-store-orders.store';

describe('ecoStoreOrdersStore', () => {
  const mockAddress = {
    id: 'addr-1',
    name: 'Test User',
    address: 'Street 1',
    zip: '12345',
    city: 'City',
    province: undefined,
    country: 'ES',
    phone: undefined,
  };

  const mockOrder: EcoStoreOrder = {
    id: 'order-1',
    name: 'ECO-001',
    normalizedName: 'eco-001',
    orderNumber: 'ECO-001',
    user: 'user-1',
    items: [],
    tenant: 'tenant-1',
    status: 'PENDING',
    paymentStatus: 'UNPAID',
    address: mockAddress,
    deliveryMethod: 'pickup',
    day: null,
    time: null,
    notes: '',
    language: 'ca',
    shipping: 0,
    subtotal: 100,
    tax: 21,
    total: 121,
    created: new Date(),
    updated: new Date(),
    collectionId: 'col1',
    collectionName: 'orders',
  };

  const mockCartStoreValue = {
    toOrder: vi.fn().mockReturnValue({
      orderNumber: 'ECO-001',
      tenant: 'tenant-1',
      user: 'user-1',
      items: [],
    }),
    reset: vi.fn(),
    isSyncing: signal(false),
    isSynced: signal(false),
  };

  const mockActivityStoreValue = {
    setActivity: vi.fn(),
    isActive: signal(false),
    message: signal('loading-data'),
  };

  const mockNotificationStore = {
    show: vi.fn(),
  };

  const mockOrdersApiService = {
    getList: vi.fn().mockReturnValue(
      of({
        items: [],
        totalItems: 0,
        totalPages: 0,
        page: 1,
        perPage: 10,
      })
    ),
    create: vi.fn().mockReturnValue(of(mockOrder)),
    update: vi.fn().mockReturnValue(of(mockOrder)),
    delete: vi.fn().mockReturnValue(of(true)),
    getOne: vi.fn().mockReturnValue(of(mockOrder)),
  };

  const setup = () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        ecoStoreOrdersStore,
        {
          provide: POCKETBASE_INSTANCE,
          useValue: { autoCancellation: vi.fn(), send: vi.fn() },
        },
        {
          provide: pocketBaseUserProfileStore,
          useValue: mockPocketBaseUserProfileStore,
        },
        {
          provide: POCKETBASE_ENVIRONMENT,
          useValue: { production: false, environment: 'test' },
        },
        { provide: ecoStoreCartStore, useValue: mockCartStoreValue },
        { provide: activityStore, useValue: mockActivityStoreValue },
        { provide: EcoStoreOrdersApiService, useValue: mockOrdersApiService },
        { provide: notificationStore, useValue: mockNotificationStore },
      ],
    });

    return TestBed.inject(ecoStoreOrdersStore);
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should be created', () => {
    const store = setup();

    expect(store).toBeTruthy();
  });

  it('should have initial isLoading state as false', () => {
    const store = setup();

    expect(store.isLoading()).toBe(false);
  });

  it('should have status in sortOptions', () => {
    const store = setup();

    expect(store.sortOptions()).toHaveProperty('status');
  });

  describe('createOrder()', () => {
    let store: ReturnType<typeof setup>;
    let router: Router;

    beforeEach(() => {
      store = setup();
      router = TestBed.inject(Router);
      vi.spyOn(router, 'navigate').mockResolvedValue(true);
    });

    it('should set activity loading state to true before creating an order', async () => {
      await store.createOrder();
      expect(mockActivityStoreValue.setActivity).toHaveBeenCalledWith(
        true,
        'cart.finish.creatingOrder'
      );
    });

    it('should set activity loading state to false after the order is created', async () => {
      await store.createOrder();
      expect(mockActivityStoreValue.setActivity).toHaveBeenLastCalledWith(false);
    });

    it('should call toOrder() on cartStore to convert cart to an order payload', async () => {
      await store.createOrder();
      expect(mockCartStoreValue.toOrder).toHaveBeenCalled();
    });

    it('should create the order via the API service', async () => {
      await store.createOrder();
      expect(mockOrdersApiService.create).toHaveBeenCalled();
    });

    it('should reset the cart after a successful order creation', async () => {
      await store.createOrder();
      expect(mockCartStoreValue.reset).toHaveBeenCalled();
    });

    it('should navigate to the order confirmation page with the new order ID', async () => {
      const navigateSpy = vi.spyOn(router, 'navigate');

      await store.createOrder();
      expect(navigateSpy).toHaveBeenCalledWith(['/comandes', 'nova', mockOrder.id]);
    });

    it('should add the newly created order to the store entities', async () => {
      await store.createOrder();
      expect(store.entities()).toContainEqual(mockOrder);
    });

    it('should not reset cart or navigate if order creation fails', async () => {
      mockOrdersApiService.create.mockReturnValue(of(undefined));
      const navigateSpy = vi.spyOn(router, 'navigate');

      await store.createOrder();

      expect(mockCartStoreValue.reset).not.toHaveBeenCalled();
      expect(navigateSpy).not.toHaveBeenCalled();
      expect(mockActivityStoreValue.setActivity).toHaveBeenLastCalledWith(false);
    });
  });

  describe('when the member changes', () => {
    const orderOf = (member: string): EcoStoreOrder => ({
      ...mockOrder,
      id: `order-${member}`,
      orderNumber: `ECO-${member}`,
      user: member,
    });

    const listOf = (...items: EcoStoreOrder[]) =>
      of({ items, totalItems: items.length, totalPages: 1, page: 1, perPage: 10 });

    /**
     * Puts a member in the session, without running the effects that follow it.
     * @param {string | null} id The member, or null for a guest.
     */
    const signIn = (id: string | null) => {
      mockPocketBaseUserProfileStore.user.set(id ? ({ id } as never) : null);
      mockPocketBaseUserProfileStore.isAuthenticated.set(id !== null);
    };

    beforeEach(() => {
      mockOrdersApiService.getList.mockReturnValue(listOf(orderOf('ana')));
      mockOrdersApiService.create.mockReturnValue(of(mockOrder));
      signIn('ana');
    });

    afterEach(() => {
      signIn(null);
      mockOrdersApiService.getList.mockReturnValue(listOf());
    });

    it('should ask for no orders while there is nobody signed in', () => {
      signIn(null);
      setup();
      TestBed.tick();

      expect(mockOrdersApiService.getList).not.toHaveBeenCalled();
    });

    it('should show only the orders of the new member', () => {
      const store = setup();

      TestBed.tick();
      expect(store.entities()).toEqual([orderOf('ana')]);

      mockOrdersApiService.getList.mockReturnValue(listOf(orderOf('berta')));
      signIn('berta');
      TestBed.tick();

      expect(mockOrdersApiService.getList).toHaveBeenCalledTimes(2);
      expect(store.entities()).toEqual([orderOf('berta')]);
    });

    it('should not open an order of the previous member from memory', () => {
      const store = setup();

      TestBed.tick();
      expect(store.findOrder('order-ana')?.orderNumber).toBe('ECO-ana');

      // The guard and the resolvers run right after the change, before any effect.
      signIn('berta');

      expect(store.findOrder('order-ana')).toBeUndefined();
      expect(store.setSelected('order-ana')).toBe(false);
      expect(store.selectedItemId()).toBeNull();
    });

    it('should not touch the cart of the new member when the order arrives late', async () => {
      const answer = new Subject<EcoStoreOrder>();
      const store = setup();
      const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);

      TestBed.tick();
      mockOrdersApiService.create.mockReturnValue(answer);
      const creating = store.createOrder();

      signIn('berta');
      answer.next(orderOf('ana'));
      answer.complete();
      await creating;

      expect(mockCartStoreValue.reset).not.toHaveBeenCalled();
      expect(navigate).not.toHaveBeenCalled();
      expect(store.entities()).toEqual([]);
      expect(mockActivityStoreValue.setActivity).toHaveBeenLastCalledWith(false);
    });
  });
});
