import { LiveAnnouncer } from '@angular/cdk/a11y';
import '@angular/compiler';
import { TestBed } from '@angular/core/testing';
import { getState } from '@ngrx/signals';
import { TranslateService } from '@ngx-translate/core';
import { pocketBaseUserProfileStore } from '@plastik/auth/pocketbase/data-access';
import { mockPocketBaseUserProfileStore } from '@plastik/auth/pocketbase/data-access/testing';
import { POCKETBASE_INSTANCE } from '@plastik/core/api-pocketbase';
import { mockPocketBase } from '@plastik/core/api-pocketbase/testing';
import { PocketBaseUser, UserContact } from '@plastik/core/entities';
import { POCKETBASE_ENVIRONMENT } from '@plastik/core/environments';
import { EcoStoreProductWithCategoryName } from '@plastik/eco-store/entities';
import { EcoStoreProductsApiService } from '@plastik/eco-store/products/data-access';
import { ecoStoreTenantStore } from '@plastik/eco-store/tenant';
import { mockEcoStoreTenantStore } from '@plastik/eco-store/tenant/testing';
import { SharedConfirmDialogService } from '@plastik/shared/confirm';
import { StoreNotificationService } from '@plastik/shared/notification/data-access';
import { of, Subject } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ecoStoreCartStore } from './eco-store-cart.store';
import { EcoStoreCartsApiService } from './eco-store-carts-api.service';

describe('ecoStoreCartStore', () => {
  const mockNotificationService = {
    create: vi.fn(),
  };

  type MockCartsService = {
    create: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    getFirstListItem: ReturnType<typeof vi.fn>;
  };

  const mockConfirmService = {
    confirm: vi.fn().mockReturnValue(of(false)),
  };

  const setup = (options?: { cartsServiceOverrides?: Partial<MockCartsService> }) => {
    const mockCartsService: MockCartsService = {
      create: vi.fn().mockReturnValue(of({ id: 'remote-cart-1' })),
      update: vi.fn().mockReturnValue(of({})),
      getFirstListItem: vi.fn().mockReturnValue(of(null)),
      ...options?.cartsServiceOverrides,
    };

    const mockProductsService = {
      getFullList: vi.fn().mockReturnValue(of([])),
    };

    TestBed.configureTestingModule({
      providers: [
        ecoStoreCartStore,
        { provide: POCKETBASE_INSTANCE, useValue: mockPocketBase },
        {
          provide: pocketBaseUserProfileStore,
          useValue: mockPocketBaseUserProfileStore,
        },
        {
          provide: EcoStoreCartsApiService,
          useValue: mockCartsService,
        },
        {
          provide: EcoStoreProductsApiService,
          useValue: mockProductsService,
        },
        {
          provide: ecoStoreTenantStore,
          useValue: mockEcoStoreTenantStore,
        },
        {
          provide: POCKETBASE_ENVIRONMENT,
          useValue: { production: false, environment: 'test' },
        },
        {
          provide: TranslateService,
          useValue: { instant: vi.fn(), getCurrentLang: vi.fn().mockReturnValue('ca') },
        },
        {
          provide: LiveAnnouncer,
          useValue: { announce: vi.fn() },
        },
        {
          provide: StoreNotificationService,
          useValue: mockNotificationService,
        },
        {
          provide: SharedConfirmDialogService,
          useValue: mockConfirmService,
        },
      ],
    });

    return { store: TestBed.inject(ecoStoreCartStore), mockCartsService, mockProductsService };
  };

  beforeEach(() => {
    vi.clearAllMocks();
    mockConfirmService.confirm.mockReturnValue(of(false));
    mockPocketBaseUserProfileStore.isAuthenticated.set(false);
    mockPocketBaseUserProfileStore.user.set(null);
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  const mockProduct: EcoStoreProductWithCategoryName = {
    id: '1',
    name: 'Product 1',
    price: 10,
    priceWithIva: 10,
    iva: 0,
    unitBase: 1,
    tenant: '',
    maxQuantity: 300,
    minQuantity: 1,
    category: 'cat1',
    categoryName: 'Category 1',
    stock: 100,
    unitType: 'unit',
    description: 'desc',
    images: ['img.png'],
    created: new Date(),
    updated: new Date(),
    collectionId: 'colId',
    collectionName: 'colName',
    inStock: true,
    categorySlug: 'cat1',
    categoryColor: '',
    features: [],
  };

  it('should be created', () => {
    const { store } = setup();

    expect(store).toBeTruthy();
  });

  it('should wait for the saved cart only until its first load ends', async () => {
    const answer = new Subject<null>();
    const getFirstListItem = vi.fn().mockReturnValue(answer);
    const { store } = setup({ cartsServiceOverrides: { getFirstListItem } });

    expect(store.isAwaitingFirstSync()).toBe(false);

    mockPocketBaseUserProfileStore.user.set({ id: 'user-1' } as never);
    mockPocketBaseUserProfileStore.isAuthenticated.set(true);
    const loading = store.loadAndMergeUserCart();

    expect(store.isAwaitingFirstSync()).toBe(true);

    answer.next(null);
    answer.complete();
    await loading;

    expect(store.isAwaitingFirstSync()).toBe(false);
  });

  it.each([
    { isStoreOpen: true, products: 1, expected: true },
    { isStoreOpen: true, products: 0, expected: false },
    { isStoreOpen: false, products: 1, expected: false },
  ])(
    'canOrder is $expected with $products products and the store open: $isStoreOpen',
    ({ isStoreOpen, products, expected }) => {
      mockEcoStoreTenantStore.isStoreOpen.mockReturnValueOnce(isStoreOpen);
      const { store } = setup();

      [mockProduct].slice(0, products).forEach(product => store.addToCart(product, 1));

      expect(store.canOrder()).toBe(expected);
    }
  );

  it('should add item to cart', () => {
    const { store } = setup();

    store.addToCart(mockProduct, 2);

    const cartItem = store.items()[0];

    expect(cartItem.quantity).toBe(2);
    expect(cartItem.product.id).toBe(mockProduct.id);
    expect(store.itemsCount()).toBe(1);
    expect(store.subtotal() + store.tax()).toBe(20);
  });

  it('should update item quantity in cart', () => {
    const { store } = setup();

    store.addToCart(mockProduct, 1);
    store.addToCart(mockProduct, 3); // Updates to 3

    expect(store.items()[0].quantity).toBe(3);
    expect(store.itemsCount()).toBe(1);
    expect(store.subtotal() + store.tax()).toBe(30);
  });

  it('should remove item if quantity is <= 0', () => {
    const { store } = setup();

    store.addToCart(mockProduct, 1);
    store.addToCart(mockProduct, 0);

    expect(store.itemsCount()).toBe(0);
    expect(store.isEmpty()).toBe(true);
  });

  it('should clear cart', () => {
    const { store } = setup();

    store.addToCart(mockProduct, 1);
    store.clearCart();

    expect(store.itemsCount()).toBe(0);
  });

  it('should get item count via signal', () => {
    const { store } = setup();

    store.addToCart(mockProduct, 5);

    const countSignal = store.getItemCount('1');

    expect(countSignal()).toBe(5);

    const countSignalEmpty = store.getItemCount('2');

    expect(countSignalEmpty()).toBe(0);
  });

  it('should update logistics and reset day/time when address changes', () => {
    const { store } = setup();
    const mockAddress1 = { id: 'addr1', name: 'Address 1' } as UserContact;
    const mockAddress2 = { id: 'addr2', name: 'Address 2' } as UserContact;

    // Cart must have items, otherwise _resetWhenEmpty() resets logistics state.
    store.addToCart(mockProduct, 1);
    // Update address
    store.updateLogistics({ address: mockAddress1 });
    // Update day
    store.updateLogistics({ day: 'monday' });
    // Update time
    store.updateLogistics({ time: '08:00' });

    expect(store.address()?.id).toBe('addr1');
    expect(store.day()).toBe('monday');
    expect(store.time()).toBe('08:00');

    // Change address
    store.updateLogistics({ address: mockAddress2 });

    expect(store.address()?.id).toBe('addr2');
    expect(store.day()).toBeNull();
    expect(store.time()).toBeNull();
  });

  it('should reset time when day changes', () => {
    const { store } = setup();

    // Cart must have items, otherwise _resetWhenEmpty() resets logistics state.
    store.addToCart(mockProduct, 1);
    store.updateLogistics({ day: 'monday' });
    store.updateLogistics({ time: '08:00' });

    expect(store.day()).toBe('monday');
    expect(store.time()).toBe('08:00');

    // Change day
    store.updateLogistics({ day: 'tuesday' });

    expect(store.day()).toBe('tuesday');
    expect(store.time()).toBeNull();
  });

  it('should group items by category', () => {
    const { store } = setup();
    const product2: EcoStoreProductWithCategoryName = {
      ...mockProduct,
      id: '2',
      category: 'cat2',
      categoryName: 'Category 2',
    };

    store.addToCart(mockProduct, 1);
    store.addToCart(product2, 1);

    const grouped = store.itemsGroupedByCategory();

    expect(grouped.length).toBe(2);
    expect(grouped[0].category).toBe('Category 1');
    expect(grouped[0].items[0].product.id).toBe('1');
    expect(grouped[1].category).toBe('Category 2');
    expect(grouped[1].items[0].product.id).toBe('2');
  });

  it('should return isShippingOk as true if method and address are set and no slots required', () => {
    const { store } = setup();
    const mockAddress = { id: 'addr1', name: 'Address 1' } as UserContact;
    const mockMethod = 'pickup' as const;

    mockEcoStoreTenantStore.getTenantDeliveryOptionSlotsDays.mockReturnValue([]);

    // Cart must have items, otherwise _resetWhenEmpty() resets logistics state.
    store.addToCart(mockProduct, 1);
    store.updateLogistics({ address: mockAddress, method: mockMethod });

    expect(store.isShippingOk()).toBe(true);
  });

  it('should return isShippingOk as false if slots required but not set', () => {
    const { store } = setup();
    const mockAddress = { id: 'addr1', name: 'Address 1' } as UserContact;
    const mockMethod = 'delivery' as const;

    mockEcoStoreTenantStore.getTenantDeliveryOptionSlotsDays.mockReturnValue(['monday']);

    // Cart must have items, otherwise _resetWhenEmpty() resets logistics state.
    store.addToCart(mockProduct, 1);
    store.updateLogistics({ address: mockAddress, method: mockMethod });

    expect(store.isShippingOk()).toBe(false);

    // updateLogistics resets time when day changes, so set them in separate calls.
    store.updateLogistics({ day: 'monday' });
    store.updateLogistics({ time: '08:00 - 10:00' });
    expect(store.isShippingOk()).toBe(true);
  });

  it.each<[string, (store: InstanceType<typeof ecoStoreCartStore>) => void]>([
    ['last item is removed', store => store.removeFromCart(mockProduct.id)],
    ['last item goes down to 0', store => store.addToCart(mockProduct, 0)],
    ['cart is cleared', store => store.clearCart()],
  ])('should reset state when %s', (_when, emptyCart) => {
    const { store } = setup();

    store.addToCart(mockProduct, 1);
    store.updateLogistics({ method: 'pickup' });
    expect(store.method()).toBe('pickup');

    emptyCart(store);
    expect(store.itemsCount()).toBe(0);
    expect(store.method()).toBeNull();
  });

  it('should not keep a delivery method chosen with an empty cart', () => {
    const { store } = setup();

    store.updateLogistics({ method: 'delivery' });

    expect(store.method()).toBeNull();
  });

  describe('loadAndMergeUserCart', () => {
    const localCartState = {
      ids: [mockProduct.id],
      entityMap: {
        [mockProduct.id]: { product: mockProduct, quantity: 2 },
      },
    };

    beforeEach(() => {
      // _loadAndMergeUserCart short-circuits without an authenticated user.
      mockPocketBaseUserProfileStore.isAuthenticated.set(true);
      mockPocketBaseUserProfileStore.user.set({ id: 'user-1' } as PocketBaseUser);
    });

    it('should save localStorage items to PocketBase when no remote cart exists', async () => {
      localStorage.setItem('test-tenant-cart-v1', JSON.stringify(localCartState));

      const { store, mockCartsService } = setup();

      await store.loadAndMergeUserCart();

      expect(mockCartsService.create).toHaveBeenCalledWith(
        expect.objectContaining({
          items: expect.arrayContaining([
            expect.objectContaining({
              product: expect.objectContaining({ id: mockProduct.id }),
              quantity: 2,
            }),
          ]),
        })
      );
      expect(localStorage.getItem('test-tenant-cart-v1')).toBeNull();
    });

    it('should merge localStorage items with existing remote cart', async () => {
      const remoteProduct: EcoStoreProductWithCategoryName = {
        ...mockProduct,
        id: 'remote-product',
        name: 'Remote Product',
      };
      const remoteCart = {
        id: 'remote-cart-1',
        items: [{ product: remoteProduct, quantity: 1 }],
        shipping: 0,
        status: 'ACTIVE',
        deliveryMethod: 'pickup',
        address: null,
        day: null,
        time: null,
        notes: null,
      };

      localStorage.setItem('test-tenant-cart-v1', JSON.stringify(localCartState));

      const { store, mockCartsService } = setup({
        cartsServiceOverrides: {
          getFirstListItem: vi.fn().mockReturnValue(of(remoteCart)),
          update: vi.fn().mockReturnValue(of({})),
        },
      });

      await store.loadAndMergeUserCart();

      expect(mockCartsService.update).toHaveBeenCalledWith(
        'remote-cart-1',
        expect.objectContaining({
          items: expect.arrayContaining([
            expect.objectContaining({ product: expect.objectContaining({ id: mockProduct.id }) }),
            expect.objectContaining({ product: expect.objectContaining({ id: 'remote-product' }) }),
          ]),
        })
      );
      expect(mockConfirmService.confirm).toHaveBeenCalledWith(
        'cart.mergeNotification.title',
        'cart.mergeNotification.message',
        'cart.mergeNotification.ko',
        { label: 'cart.mergeNotification.ok', route: ['/cistella'] },
        null,
        'info'
      );
      expect(localStorage.getItem('test-tenant-cart-v1')).toBeNull();
    });

    it('should sum quantities when the same product exists in both carts', async () => {
      const remoteCart = {
        id: 'remote-cart-1',
        items: [{ product: mockProduct, quantity: 3 }],
        shipping: 0,
        status: 'ACTIVE',
        deliveryMethod: 'pickup',
        address: null,
        day: null,
        time: null,
        notes: null,
      };

      localStorage.setItem('test-tenant-cart-v1', JSON.stringify(localCartState));

      const { store, mockCartsService } = setup({
        cartsServiceOverrides: {
          getFirstListItem: vi.fn().mockReturnValue(of(remoteCart)),
          update: vi.fn().mockReturnValue(of({})),
        },
      });

      await store.loadAndMergeUserCart();

      expect(mockCartsService.update).toHaveBeenCalledWith(
        'remote-cart-1',
        expect.objectContaining({
          items: [expect.objectContaining({ quantity: 5 })], // 3 remote + 2 local
        })
      );
    });

    it('should not call PocketBase and not clear localStorage when both sources are empty', async () => {
      const { store, mockCartsService } = setup();

      await store.loadAndMergeUserCart();

      expect(mockCartsService.create).not.toHaveBeenCalled();
      expect(mockCartsService.update).not.toHaveBeenCalled();
      expect(localStorage.getItem('test-tenant-cart-v1')).toBeNull();
    });

    it('should show price update notification when product price changed', async () => {
      const updatedProduct = { ...mockProduct, priceWithIva: 15, price: 12 };

      localStorage.setItem('test-tenant-cart-v1', JSON.stringify(localCartState));

      const { store, mockProductsService } = setup({
        cartsServiceOverrides: {
          getFirstListItem: vi.fn().mockReturnValue(of(null)),
          create: vi.fn().mockReturnValue(of({ id: 'new-cart' })),
        },
      });

      // The products service returns updated prices.
      mockProductsService.getFullList.mockReturnValue(of([updatedProduct]));

      await store.loadAndMergeUserCart();

      expect(mockConfirmService.confirm).toHaveBeenCalledWith(
        'cart.priceUpdatedNotification.title',
        'cart.priceUpdatedNotification.message',
        'cart.priceUpdatedNotification.ko',
        { label: 'cart.priceUpdatedNotification.ok', route: ['/cistella'] },
        null,
        'info'
      );
    });
  });

  describe('logout behavior', () => {
    it('should clear cart entities and localStorage on logout to prevent quantity doubling on next login', async () => {
      // Start logged in with a remote cart
      mockPocketBaseUserProfileStore.isAuthenticated.set(true);
      mockPocketBaseUserProfileStore.user.set({ id: 'user-1' } as PocketBaseUser);

      const { store } = setup({
        cartsServiceOverrides: {
          getFirstListItem: vi.fn().mockReturnValue(of(null)),
          create: vi.fn().mockReturnValue(of({ id: 'remote-cart-1' })),
        },
      });

      // Merge populates the store and sets isSynced = true
      await store.loadAndMergeUserCart();
      store.addToCart(mockProduct, 2);

      expect(store.itemsCount()).toBe(1);
      expect(store.isSynced()).toBe(true);

      // Simulate logout — the effect must clear entities and LS
      mockPocketBaseUserProfileStore.isAuthenticated.set(false);
      mockPocketBaseUserProfileStore.user.set(null);
      TestBed.flushEffects();

      expect(store.itemsCount()).toBe(0);
      expect(store.isEmpty()).toBe(true);
      expect(store.isSynced()).toBe(false);
      expect(store.remoteCartId()).toBeNull();
      // LS must be empty — if items were written here they would be doubled on next login
      expect(localStorage.getItem(store.storageKey())).toBeNull();
    });

    it('should not persist cart to localStorage after logout', async () => {
      mockPocketBaseUserProfileStore.isAuthenticated.set(true);
      mockPocketBaseUserProfileStore.user.set({ id: 'user-1' } as PocketBaseUser);

      const { store } = setup({
        cartsServiceOverrides: {
          getFirstListItem: vi.fn().mockReturnValue(
            of({
              id: 'remote-cart-1',
              items: [{ product: mockProduct, quantity: 3 }],
              shipping: 0,
              status: 'ACTIVE',
              deliveryMethod: 'pickup',
              address: null,
              day: null,
              time: null,
              notes: null,
            })
          ),
          update: vi.fn().mockReturnValue(of({})),
        },
      });

      await store.loadAndMergeUserCart();
      expect(store.itemsCount()).toBe(1);
      expect(store.items()[0].quantity).toBe(3);

      // Logout
      mockPocketBaseUserProfileStore.isAuthenticated.set(false);
      mockPocketBaseUserProfileStore.user.set(null);
      TestBed.flushEffects();

      // LS must be null — not the 3-item cart that was loaded from PB
      expect(localStorage.getItem(store.storageKey())).toBeNull();
    });

    const signIn = (id: string) => {
      mockPocketBaseUserProfileStore.user.set({ id } as PocketBaseUser);
      mockPocketBaseUserProfileStore.isAuthenticated.set(true);
    };

    const signOut = () => {
      mockPocketBaseUserProfileStore.isAuthenticated.set(false);
      mockPocketBaseUserProfileStore.user.set(null);
      TestBed.flushEffects();
    };

    it('should return to the state of a new cart on logout', async () => {
      const remoteCart = {
        id: 'remote-cart-1',
        items: [{ product: mockProduct, quantity: 3 }],
        status: 'ACTIVE',
        deliveryMethod: 'delivery',
        address: { id: 'address-1' },
        day: '2026-12-28',
        time: '10:00',
        notes: 'Ring twice',
      };
      const { store, mockProductsService } = setup({
        cartsServiceOverrides: { getFirstListItem: vi.fn().mockReturnValue(of(remoteCart)) },
      });
      const newCart = getState(store);

      mockProductsService.getFullList.mockReturnValue(of([{ ...mockProduct, priceWithIva: 15 }]));
      signIn('user-1');
      await store.loadAndMergeUserCart();
      expect(getState(store)).toMatchObject({
        remoteCartId: 'remote-cart-1',
        method: 'delivery',
        address: { id: 'address-1' },
        day: '2026-12-28',
        time: '10:00',
        notes: 'Ring twice',
        priceHasChanged: true,
      });

      signOut();

      expect(getState(store)).toEqual(newCart);
    });

    it('should reset the note on logout', async () => {
      signIn('user-1');

      const address = { id: 'address-1' } as UserContact;
      const { store, mockCartsService } = setup();

      await store.loadAndMergeUserCart();
      store.addToCart(mockProduct, 1);
      store.updateLogistics({ method: 'pickup', address, notes: 'Ring twice' });
      expect(store.toOrder().notes).toBe('Ring twice');

      signOut();
      expect(store.notes()).toBeNull();

      signIn('user-2');
      await store.loadAndMergeUserCart();
      mockCartsService.create.mockClear();
      mockCartsService.update.mockClear();
      store.addToCart(mockProduct, 1);
      store.updateLogistics({ method: 'pickup', address });

      expect(store.toOrder().notes).toBe('');

      const savedCarts = [
        ...mockCartsService.create.mock.calls.map(([cart]) => cart),
        ...mockCartsService.update.mock.calls.map(([, cart]) => cart),
      ];

      expect(savedCarts.length).toBeGreaterThan(0);
      expect(savedCarts.every(cart => !cart.notes)).toBe(true);
    });

    it('should reset the price notice on logout, so the next merge opens its own dialog', async () => {
      const dialogTitles = () => mockConfirmService.confirm.mock.calls.map(([title]) => title);
      const remoteCart = {
        id: 'remote-cart-1',
        items: [{ product: mockProduct, quantity: 1 }],
        status: 'ACTIVE',
        deliveryMethod: 'pickup',
      };
      const { store, mockProductsService } = setup({
        cartsServiceOverrides: { getFirstListItem: vi.fn().mockReturnValue(of(remoteCart)) },
      });

      mockProductsService.getFullList.mockReturnValue(of([{ ...mockProduct, priceWithIva: 15 }]));
      signIn('user-1');
      await store.loadAndMergeUserCart();
      expect(store.priceHasChanged()).toBe(true);
      expect(dialogTitles()).toEqual(['cart.priceUpdatedNotification.title']);

      signOut();
      expect(store.priceHasChanged()).toBe(false);
      mockConfirmService.confirm.mockClear();

      mockProductsService.getFullList.mockReturnValue(of([mockProduct]));
      store.addToCart(mockProduct, 1);
      // The anonymous cart reaches localStorage, which the merge reads.
      TestBed.flushEffects();
      signIn('user-2');
      await store.loadAndMergeUserCart();

      expect(dialogTitles()).toEqual(['cart.mergeNotification.title']);
    });
  });

  describe('when the member changes', () => {
    const otherProduct = { ...mockProduct, id: '2', name: 'Product 2' };

    const cartOf = (member: string, product: EcoStoreProductWithCategoryName) => ({
      id: `cart-${member}`,
      items: [{ product, quantity: 1 }],
      status: 'ACTIVE',
      deliveryMethod: 'pickup',
      address: { id: `address-${member}` },
      notes: `Note of ${member}`,
    });

    /**
     * Puts a member in the session, without running the effects that follow it.
     * @param {string | null} id The member, or null for a guest.
     */
    const signIn = (id: string | null) => {
      mockPocketBaseUserProfileStore.user.set(id ? ({ id } as PocketBaseUser) : null);
      mockPocketBaseUserProfileStore.isAuthenticated.set(id !== null);
    };

    const flush = async () => {
      TestBed.flushEffects();
      await vi.advanceTimersByTimeAsync(0);
    };

    const productIds = (store: ReturnType<typeof setup>['store']) =>
      store.items().map(({ product }) => product.id);

    const savedCarts = ({ create, update }: MockCartsService) => [
      ...create.mock.calls.map(([cart]) => cart),
      ...update.mock.calls.map(([id, cart]) => ({ id, ...cart })),
    ];

    /**
     * Signs Ana in with her cart, and leaves Berta's ready to be read.
     * @returns {object} The store and the mocked services.
     */
    const setupAna = async () => {
      signIn('ana');
      const context = setup({
        cartsServiceOverrides: {
          getFirstListItem: vi.fn((filter: string) =>
            of(filter.includes('ana') ? cartOf('ana', mockProduct) : cartOf('berta', otherProduct))
          ),
        },
      });

      await flush();
      expect(productIds(context.store)).toEqual(['1']);
      context.mockCartsService.create.mockClear();
      context.mockCartsService.update.mockClear();
      mockConfirmService.confirm.mockClear();

      return context;
    };

    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('should load the cart of the new member when there was no logout in between', async () => {
      const { store, mockCartsService } = await setupAna();

      signIn('berta');
      await flush();

      expect(productIds(store)).toEqual(['2']);
      expect(store.remoteCartId()).toBe('cart-berta');
      expect(store.notes()).toBe('Note of berta');
      expect(savedCarts(mockCartsService).every(({ id }) => id === 'cart-berta')).toBe(true);
    });

    it('should start from an empty cart when the new member has none', async () => {
      const { store, mockCartsService } = await setupAna();

      mockCartsService.getFirstListItem.mockReturnValue(of(null));
      signIn('berta');
      await flush();

      expect(store.isEmpty()).toBe(true);
      expect(store.remoteCartId()).toBeNull();
      expect(store.notes()).toBeNull();
      expect(savedCarts(mockCartsService)).toEqual([]);
    });

    it('should not order nor save the products of the previous member before the effects run', async () => {
      const { store, mockCartsService } = await setupAna();

      signIn('berta');

      expect(() => store.toOrder()).toThrow();

      store.addToCart(otherProduct, 1);
      expect(productIds(store)).toEqual(['2']);
      expect(mockCartsService.update).not.toHaveBeenCalled();
      expect(mockCartsService.create).toHaveBeenCalledWith(
        expect.objectContaining({ user: 'berta', notes: null })
      );
    });

    it('should drop a merge that ends in the session of another member', async () => {
      const answer = new Subject<unknown>();

      signIn('ana');
      const { store, mockCartsService } = setup({
        cartsServiceOverrides: {
          getFirstListItem: vi.fn((filter: string) =>
            filter.includes('ana') ? answer : of(cartOf('berta', otherProduct))
          ),
        },
      });

      await flush();
      signIn('berta');
      await flush();
      expect(productIds(store)).toEqual(['2']);

      answer.next(cartOf('ana', mockProduct));
      answer.complete();
      await flush();

      expect(productIds(store)).toEqual(['2']);
      expect(store.remoteCartId()).toBe('cart-berta');
      expect(savedCarts(mockCartsService).every(({ id }) => id === 'cart-berta')).toBe(true);
    });

    it('should drop a merge that ends after the logout', async () => {
      const answer = new Subject<unknown>();

      signIn('ana');
      const { store, mockCartsService } = setup({
        cartsServiceOverrides: { getFirstListItem: vi.fn().mockReturnValue(answer) },
      });

      await flush();
      signIn(null);
      await flush();
      answer.next(cartOf('ana', mockProduct));
      answer.complete();
      await flush();

      expect(store.isEmpty()).toBe(true);
      expect(store.isSyncing()).toBe(false);
      expect(savedCarts(mockCartsService)).toEqual([]);
      expect(localStorage.getItem(store.storageKey())).toBeNull();
    });

    it('should not create a cart for a member whose request was cancelled by the next one', async () => {
      const answer = new Subject<unknown>();
      const { store, mockCartsService } = setup({
        cartsServiceOverrides: {
          getFirstListItem: vi.fn((filter: string) =>
            filter.includes('ana') ? answer : of(cartOf('berta', otherProduct))
          ),
        },
      });

      store.addToCart(mockProduct, 1);
      await flush();
      signIn('ana');
      await flush();
      signIn('berta');
      await flush();
      // The SDK cancels the first request when the second one starts with the same key.
      answer.error({ isAbort: true });
      await flush();

      expect(mockCartsService.create).not.toHaveBeenCalled();
      expect(productIds(store)).toEqual(['2']);
    });

    it('should not write the cart of the previous member when its save ends late', async () => {
      const answer = new Subject<unknown>();
      const mergeOfBerta = new Subject<unknown>();
      const { store, mockCartsService } = await setupAna();

      mockCartsService.update.mockReturnValueOnce(answer);
      store.addToCart(mockProduct, 5);
      expect(store.isSyncing()).toBe(true);

      mockCartsService.getFirstListItem.mockReturnValue(mergeOfBerta);
      signIn('berta');
      await flush();
      expect(store.isEmpty()).toBe(true);
      expect(store.isSyncing()).toBe(true);

      answer.next({});
      answer.complete();
      await flush();
      expect(store.isSyncing()).toBe(true);

      mergeOfBerta.next(cartOf('berta', otherProduct));
      mergeOfBerta.complete();
      await flush();
      expect(productIds(store)).toEqual(['2']);
      expect(store.isSyncing()).toBe(false);
    });

    it('should not keep the id of a cart created for the previous member', async () => {
      const answer = new Subject<unknown>();

      signIn('ana');
      const { store, mockCartsService } = setup();

      await flush();
      mockCartsService.create.mockReturnValueOnce(answer);
      store.addToCart(mockProduct, 1);
      signIn('berta');
      await flush();
      answer.next({ id: 'cart-ana' });
      answer.complete();
      await flush();

      expect(store.remoteCartId()).toBeNull();
      expect(store.isEmpty()).toBe(true);
    });

    it('should keep the cart of a guest who signs in', async () => {
      const { store, mockCartsService } = setup();

      store.addToCart(mockProduct, 2);
      await flush();
      signIn('ana');
      await flush();

      expect(productIds(store)).toEqual(['1']);
      expect(store.items()[0].quantity).toBe(2);
      expect(mockCartsService.create).toHaveBeenCalledWith(
        expect.objectContaining({ user: 'ana' })
      );
    });

    it('should neither merge nor clear again after an order of the same member', async () => {
      const { store, mockCartsService } = await setupAna();

      mockCartsService.getFirstListItem.mockClear();
      store.reset();
      store.addToCart(otherProduct, 1);
      mockPocketBaseUserProfileStore.user.set({ id: 'ana', name: 'New name' } as PocketBaseUser);
      await flush();

      expect(mockCartsService.getFirstListItem).not.toHaveBeenCalled();
      expect(productIds(store)).toEqual(['2']);
    });
  });

  describe('BUG-004: cart toast notifications (TECH-10 groupKey deduplication)', () => {
    it('announces "added" with a per-product groupKey on first add', () => {
      const { store } = setup();

      store.addToCart(mockProduct, 1);

      expect(mockNotificationService.create).toHaveBeenCalledWith(
        'cart.productAdded',
        'success',
        { groupKey: `cart:${mockProduct.id}` },
        expect.objectContaining({ name: mockProduct.name })
      );
    });

    it('announces "updated" (not "added") with the same groupKey when changing an existing quantity', () => {
      const { store } = setup();

      store.addToCart(mockProduct, 1);
      mockNotificationService.create.mockClear();
      store.addToCart(mockProduct, 2);

      expect(mockNotificationService.create).toHaveBeenCalledTimes(1);
      expect(mockNotificationService.create).toHaveBeenCalledWith(
        'cart.productUpdated',
        'success',
        { groupKey: `cart:${mockProduct.id}` },
        expect.objectContaining({ name: mockProduct.name })
      );
    });

    it('announces "removed" with the same groupKey so it replaces a prior add/update toast', () => {
      const { store } = setup();

      store.addToCart(mockProduct, 1);
      mockNotificationService.create.mockClear();
      store.removeFromCart(mockProduct.id);

      expect(mockNotificationService.create).toHaveBeenCalledWith(
        'cart.productRemoved',
        'success',
        { groupKey: `cart:${mockProduct.id}` },
        expect.objectContaining({ name: mockProduct.name })
      );
    });

    it('emits one create() per change, all sharing the product groupKey (store handles collapsing)', () => {
      const { store } = setup();

      store.addToCart(mockProduct, 1);
      store.addToCart(mockProduct, 2);
      store.addToCart(mockProduct, 3);

      // The cart no longer debounces: every change emits a create() sharing the product's groupKey.
      // Collapsing them into a single toast is the notification store's job (see its own spec).
      expect(mockNotificationService.create).toHaveBeenCalledTimes(3);
      for (const call of mockNotificationService.create.mock.calls) {
        expect(call[2]).toEqual({ groupKey: `cart:${mockProduct.id}` });
      }
    });
  });

  describe('BUG-022: amounts and delivery cost', () => {
    const tenant = mockEcoStoreTenantStore.tenant();
    const savedCart = {
      ids: [mockProduct.id],
      entityMap: { [mockProduct.id]: { product: mockProduct, quantity: 2 } },
    };

    const setDeliveryTiers = (tiers: { min: number; cost: number }[]) =>
      mockEcoStoreTenantStore.tenant.set({
        ...tenant,
        logisticsConfig: {
          options: [...tenant.logisticsConfig.options, { type: 'delivery', enabled: true, tiers }],
        },
      });

    const amountsOf = (store: InstanceType<typeof ecoStoreCartStore>) => ({
      subtotal: store.subtotal(),
      tax: store.tax(),
      shipping: store.shipping(),
      total: store.total(),
    });

    const signIn = () => {
      mockPocketBaseUserProfileStore.isAuthenticated.set(true);
      mockPocketBaseUserProfileStore.user.set({ id: 'user-1' } as PocketBaseUser);
    };

    const setupWithRemoteCart = (items: { product: typeof mockProduct; quantity: number }[]) =>
      setup({
        cartsServiceOverrides: {
          getFirstListItem: vi.fn().mockReturnValue(
            of({
              id: 'remote-cart-1',
              items,
              shipping: 99,
              status: 'ACTIVE',
              deliveryMethod: 'delivery',
              address: null,
              day: null,
              time: null,
              notes: null,
            })
          ),
        },
      });

    beforeEach(() => {
      setDeliveryTiers([
        { min: 0, cost: 10 },
        { min: 50, cost: 5 },
        { min: 100, cost: 0 },
      ]);
    });

    afterEach(() => {
      mockEcoStoreTenantStore.tenant.set(tenant);
    });

    it('charges the delivery in the same step that chooses it', () => {
      const { store } = setup();

      store.addToCart(mockProduct, 2);
      expect(amountsOf(store)).toEqual({ subtotal: 20, tax: 0, shipping: 0, total: 20 });

      store.updateLogistics({ method: 'delivery' });
      expect(amountsOf(store)).toEqual({ subtotal: 20, tax: 0, shipping: 10, total: 30 });
    });

    it('changes tier in the same step that changes the quantity, up and down', () => {
      const { store } = setup();

      store.addToCart(mockProduct, 2);
      store.updateLogistics({ method: 'delivery' });

      store.addToCart(mockProduct, 5);
      expect(amountsOf(store)).toEqual({ subtotal: 50, tax: 0, shipping: 5, total: 55 });

      store.addToCart(mockProduct, 10);
      expect(amountsOf(store)).toEqual({ subtotal: 100, tax: 0, shipping: 0, total: 100 });

      store.addToCart(mockProduct, 2);
      expect(amountsOf(store)).toEqual({ subtotal: 20, tax: 0, shipping: 10, total: 30 });
    });

    it('stops charging the delivery when the customer goes back to pickup', () => {
      const { store } = setup();

      store.addToCart(mockProduct, 2);
      store.updateLogistics({ method: 'delivery' });
      store.updateLogistics({ method: 'pickup' });

      expect(amountsOf(store)).toEqual({ subtotal: 20, tax: 0, shipping: 0, total: 20 });
    });

    it('charges what the cooperative charges today for a cart saved in the account', async () => {
      signIn();
      const { store } = setupWithRemoteCart([{ product: mockProduct, quantity: 5 }]);

      await store.loadAndMergeUserCart();

      expect(store.method()).toBe('delivery');
      expect(amountsOf(store)).toEqual({ subtotal: 50, tax: 0, shipping: 5, total: 55 });
    });

    it('charges nothing when the cart saved in the account is empty', async () => {
      signIn();
      const { store } = setupWithRemoteCart([]);

      await store.loadAndMergeUserCart();

      expect(amountsOf(store)).toEqual({ subtotal: 0, tax: 0, shipping: 0, total: 0 });
    });

    it('keeps charging the delivery chosen before signing in when the account has no cart', async () => {
      localStorage.setItem('test-tenant-cart-v1', JSON.stringify(savedCart));
      const { store } = setup();

      TestBed.tick();
      store.updateLogistics({ method: 'delivery' });
      signIn();
      await store.loadAndMergeUserCart();

      expect(amountsOf(store)).toEqual({ subtotal: 20, tax: 0, shipping: 10, total: 30 });
    });

    it('has the amounts of the cart that a visitor left in the browser', () => {
      localStorage.setItem('test-tenant-cart-v1', JSON.stringify(savedCart));
      const { store } = setup();

      TestBed.tick();

      expect(amountsOf(store)).toEqual({ subtotal: 20, tax: 0, shipping: 0, total: 20 });
    });

    it('follows the settings of the cooperative when they change', () => {
      const { store } = setup();

      store.addToCart(mockProduct, 2);
      store.updateLogistics({ method: 'delivery' });
      expect(amountsOf(store)).toEqual({ subtotal: 20, tax: 0, shipping: 10, total: 30 });

      setDeliveryTiers([{ min: 0, cost: 3 }]);
      expect(amountsOf(store)).toEqual({ subtotal: 20, tax: 0, shipping: 3, total: 23 });
    });

    it('adds up to the cent and reaches a tier that the bare sum misses', () => {
      setDeliveryTiers([
        { min: 0, cost: 10 },
        { min: 123, cost: 4.95 },
      ]);
      const { store } = setup();

      // 15 × 8.2 is 122.99999999999999.
      store.addToCart({ ...mockProduct, price: 7.45, priceWithIva: 8.2, iva: 10 }, 15);
      store.updateLogistics({ method: 'delivery' });

      expect(store.itemsTotal()).toBe(123);
      expect(amountsOf(store)).toEqual({
        subtotal: 111.75,
        tax: 11.25,
        shipping: 4.95,
        total: 127.95,
      });
    });

    it('sends in the order, and saves in the account, the amounts that the page shows', () => {
      const { store, mockCartsService } = setup();
      const productWithIva = { ...mockProduct, priceWithIva: 12.1, iva: 21 };
      const amounts = { subtotal: 50, tax: 10.5, shipping: 5, total: 65.5 };

      store.addToCart(productWithIva, 1);
      store.updateLogistics({ method: 'delivery', address: { id: 'address-1' } as UserContact });
      signIn();
      store.addToCart(productWithIva, 5);

      expect(amountsOf(store)).toEqual(amounts);
      expect(store.toOrder()).toMatchObject(amounts);
      expect(mockCartsService.create).toHaveBeenCalledExactlyOnceWith(
        expect.objectContaining(amounts)
      );
    });
  });
});
