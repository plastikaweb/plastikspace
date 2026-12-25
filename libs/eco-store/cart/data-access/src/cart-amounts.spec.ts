import { EcoStoreCartItem } from '@plastik/eco-store/entities';

import { cartAmounts } from './cart-amounts';

const cartItem = (price: number, priceWithIva: number, quantity: number): EcoStoreCartItem =>
  ({ product: { price, priceWithIva }, quantity }) as EcoStoreCartItem;

describe('cartAmounts', () => {
  it('splits the products into subtotal and VAT and adds the delivery to the total', () => {
    const amounts = cartAmounts([cartItem(10, 11, 2), cartItem(5, 6.05, 1)], () => 3);

    expect(amounts).toEqual({
      subtotal: 25,
      tax: 3.05,
      itemsTotal: 28.05,
      shipping: 3,
      total: 31.05,
    });
  });

  it('asks for the delivery cost of the products with VAT, rounded to the cent', () => {
    const deliveryCostOf = vi.fn().mockReturnValue(0);

    // 15 × 8.2 is 122.99999999999999.
    cartAmounts([cartItem(7.45, 8.2, 15)], deliveryCostOf);

    expect(deliveryCostOf).toHaveBeenCalledExactlyOnceWith(123);
  });

  it('reaches a delivery tier with its exact amount, also when several lines add up to it', () => {
    const deliveryCostOf = vi.fn().mockReturnValue(0);

    // 14.2 + 17.9 + 17.9 is 49.99999999999999.
    cartAmounts(
      [cartItem(13, 14.2, 1), cartItem(17, 17.9, 1), cartItem(17, 17.9, 1)],
      deliveryCostOf
    );

    expect(deliveryCostOf).toHaveBeenCalledExactlyOnceWith(50);
  });

  it('adds up to the cent when the bare amounts have more decimals', () => {
    // 0.625 € without VAT and 0.025 € of VAT; 0.65 + 4.95 is 5.6000000000000005.
    const { subtotal, tax, itemsTotal, shipping, total } = cartAmounts(
      [cartItem(1.25, 1.3, 0.5)],
      () => 4.95
    );

    expect({ subtotal, tax, itemsTotal, shipping, total }).toEqual({
      subtotal: 0.62,
      tax: 0.03,
      itemsTotal: 0.65,
      shipping: 4.95,
      total: 5.6,
    });
    expect(Number((subtotal + tax + shipping).toFixed(2))).toBe(total);
  });

  it('rounds the subtotal and the VAT so that they add up to the products', () => {
    // 0.225 € without VAT and 0.045 € of VAT: each rounded on its own, they would add up to 0.28 €.
    expect(cartAmounts([cartItem(0.15, 0.18, 1.5)], () => 4.95)).toEqual({
      subtotal: 0.22,
      tax: 0.05,
      itemsTotal: 0.27,
      shipping: 4.95,
      total: 5.22,
    });
  });

  it('adds the lines as the customer reads them, each one rounded to the cent', () => {
    // 0.3 × 2.55 is 0.7649999999999999, printed as 0.77 €: two lines are 1.54 €, not 1.53 €.
    const line = cartItem(2.45, 2.55, 0.3);

    expect(cartAmounts([line, line], () => 0)).toEqual({
      subtotal: 1.48,
      tax: 0.06,
      itemsTotal: 1.54,
      shipping: 0,
      total: 1.54,
    });
  });

  it('adds the VAT of the lines before rounding it', () => {
    // 0.004 € of VAT in each line: 0.01 € in the two, not 0.
    const line = cartItem(1, 1.04, 0.1);

    expect(cartAmounts([line, line], () => 0)).toMatchObject({
      subtotal: 0.19,
      tax: 0.01,
      itemsTotal: 0.2,
    });
  });

  it('shows no VAT for products without it, whatever the rounding of the lines', () => {
    const line = cartItem(2.55, 2.55, 0.3);

    expect(cartAmounts([line, line], () => 0)).toMatchObject({ subtotal: 1.54, tax: 0 });
  });

  it('charges nothing for an empty cart, whatever the delivery costs', () => {
    expect(cartAmounts([], () => 10)).toEqual({
      subtotal: 0,
      tax: 0,
      itemsTotal: 0,
      shipping: 0,
      total: 0,
    });
  });
});
