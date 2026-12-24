import { LocalizedFields } from '@plastik/core/entities';
import { EcoStoreCartItem, EcoStoreOrderItemSnapshot } from '@plastik/eco-store/entities';
import { latinize } from '@plastik/shared/latinize';
import { cartLineTotal } from './cart-amounts';

/**
 * Converts a cart item into an order item snapshot, locking in the current price.
 * It lives next to the cart store, its only user, and not in the entities library: that one is in
 * the first load of eco-store and would take the 11 kB `latinize` character map with it.
 * @param {EcoStoreCartItem} cartItem - The cart item to convert.
 * @returns {EcoStoreOrderItemSnapshot} An order item snapshot with locked pricing data.
 */
export const toOrderItemSnapshot = (cartItem: EcoStoreCartItem): EcoStoreOrderItemSnapshot => {
  const name = cartItem.product.name;
  const searchName =
    typeof name === 'object' && name !== null
      ? Object.values(name as unknown as LocalizedFields<string>)
          .map(value => latinize(value).toLowerCase())
          .join(' ')
      : latinize(name).toLowerCase();

  return {
    productId: cartItem.product.id,
    name: cartItem.product.name,
    searchName,
    categoryName: cartItem.product.categoryName,
    unitType: cartItem.product.unitType,
    lockedPrice: cartItem.product.priceWithIva,
    taxRate: cartItem.product.iva,
    requestedQuantity: cartItem.quantity,
    isAvailable: cartItem.product.inStock,
    lineTotal: cartLineTotal(cartItem),
  };
};
