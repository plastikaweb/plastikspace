import { EcoStoreCartItem } from '@plastik/eco-store/entities';
import { roundToCents } from '@plastik/eco-store/tenant';

/**
 * @description Amounts of a cart, in euros and rounded to the cent.
 */
export interface EcoStoreCartAmounts {
  /** Products without VAT. */
  subtotal: number;
  /** VAT of the products. */
  tax: number;
  /** Products with VAT: the amount that decides the delivery cost. */
  itemsTotal: number;
  /** Delivery cost. */
  shipping: number;
  /** What the customer pays: `subtotal + tax + shipping`. */
  total: number;
}

/**
 * @description Price of a line of the cart with VAT, rounded to the cent, as the customer reads it.
 * @param { EcoStoreCartItem } item - Product of the line with its quantity.
 * @returns { number } The price of the line.
 */
export function cartLineTotal({ product, quantity }: EcoStoreCartItem): number {
  return roundToCents(quantity * product.priceWithIva);
}

/**
 * @description Works out every amount of a cart from its products.
 * They always add up, to the cent: the lines are `itemsTotal` and `subtotal + tax + shipping` is `total`.
 * That is why each line is rounded before it is added: rounding only their sum can leave a total one cent
 * away from the lines printed above it. An empty cart costs nothing.
 * @param { EcoStoreCartItem[] } items - Products of the cart with their quantities.
 * @param { (itemsTotal: number) => number } deliveryCostOf - Delivery cost for an amount with VAT.
 * @returns { EcoStoreCartAmounts } The amounts of the cart.
 */
export function cartAmounts(
  items: EcoStoreCartItem[],
  deliveryCostOf: (itemsTotal: number) => number
): EcoStoreCartAmounts {
  const itemsTotal = roundToCents(items.reduce((acc, line) => acc + cartLineTotal(line), 0));
  // From the prices, not from the rounded lines: a cart of products with no VAT must show none.
  const tax = roundToCents(
    items.reduce(
      (acc, { quantity, product }) => acc + quantity * (product.priceWithIva - product.price),
      0
    )
  );
  const shipping = items.length > 0 ? deliveryCostOf(itemsTotal) : 0;

  return {
    subtotal: roundToCents(itemsTotal - tax),
    tax,
    itemsTotal,
    shipping,
    total: roundToCents(itemsTotal + shipping),
  };
}
