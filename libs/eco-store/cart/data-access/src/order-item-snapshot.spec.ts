import { EcoStoreCartItem } from '@plastik/eco-store/entities';
import { describe, expect, it } from 'vitest';
import { toOrderItemSnapshot } from './order-item-snapshot';

const cartItem = {
  product: {
    id: 'product-1',
    name: 'Préssec de Lleida',
    categoryName: 'Fruita',
    unitType: 'weight',
    priceWithIva: 2.5,
    iva: 4,
    inStock: true,
  },
  quantity: 3,
} as unknown as EcoStoreCartItem;

describe('toOrderItemSnapshot', () => {
  it('locks the price, the quantity and the total of the cart item', () => {
    expect(toOrderItemSnapshot(cartItem)).toEqual({
      productId: 'product-1',
      name: 'Préssec de Lleida',
      searchName: 'pressec de lleida',
      categoryName: 'Fruita',
      unitType: 'weight',
      lockedPrice: 2.5,
      taxRate: 4,
      requestedQuantity: 3,
      isAvailable: true,
      lineTotal: 7.5,
    });
  });

  it('locks the total rounded to the cent, as the cart prints it', () => {
    const weighed = {
      product: { ...cartItem.product, priceWithIva: 2.55 },
      quantity: 0.3,
    } as unknown as EcoStoreCartItem;

    // 0.3 × 2.55 is 0.7649999999999999.
    expect(toOrderItemSnapshot(weighed).lineTotal).toBe(0.77);
  });

  it('puts the name of every language in the search name, with no accents', () => {
    const localized = {
      ...cartItem,
      product: { ...cartItem.product, name: { ca: 'Préssec', es: 'Melocotón' } },
    } as unknown as EcoStoreCartItem;

    expect(toOrderItemSnapshot(localized).searchName).toBe('pressec melocoton');
  });
});
