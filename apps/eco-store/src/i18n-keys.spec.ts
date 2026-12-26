import ca from '../public/i18n/ca.json';
import en from '../public/i18n/en.json';
import es from '../public/i18n/es.json';

// META-73 replaces this file: once `yarn i18n:validate` finds the keys that reach the translation
// through a route title or an argument, it covers these three (BUG-051).
describe('translation keys that yarn i18n:validate does not find', () => {
  it.each([
    ['ca', ca],
    ['es', es],
    ['en', en],
  ])('have a text in %s', (_language, texts) => {
    expect(texts).toHaveProperty(
      'cart.shipping.unavailable.headTitle',
      expect.stringMatching(/\S/)
    );
    expect(texts).toHaveProperty('auth.confirmEmailChange.loading', expect.stringMatching(/\S/));
    expect(texts).toHaveProperty('auth.error.userAddresses', expect.stringMatching(/\S/));
  });
});
