import { missingTranslationKeys } from './missing-translation-keys';

describe('missingTranslationKeys', () => {
  const texts = { orders: { status: { ready: 'Ready', expired: ' ' } }, title: 'Orders' };

  it('should return nothing when every key has a text', () => {
    expect(missingTranslationKeys(texts, ['orders.status.ready', 'title'])).toEqual([]);
  });

  it.each([
    ['a key that is not there', 'orders.status.lost'],
    ['a key in a group that is not there', 'cart.status.ready'],
    ['a key under a text', 'title.ready'],
    ['a group', 'orders.status'],
    ['an empty text', 'orders.status.expired'],
    ['a name that every object inherits', 'orders.toString'],
  ])('should return %s', (_case, key) => {
    expect(missingTranslationKeys(texts, ['title', key])).toEqual([key]);
  });
});
