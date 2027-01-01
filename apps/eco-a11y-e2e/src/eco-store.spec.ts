import type { BrowserContext, Locator, Page } from '@playwright/test';
import { audit, expectCredentialsCanBeFilled } from '@plastik/shared/util/a11y-audit';
import { CART_REMOVE, CATALOGUE_ADD, RATING_LINK, STORE_KNOWN } from './support/known-violations';
import { refuseList, refusePassword, withoutDeliveryMethods } from './support/pocketbase';
import { MEMBER, MEMBER_ADDRESS, PRODUCTS, RESET_LINK } from './support/records';
import { expect, startSession, STORE, test } from './support/test';

const ADDRESSES_FAILED = "No s'han pogut carregar les adreces";
const RETRY = 'Torna-ho a provar';
const GO_TO_DELIVERY = /^Continuar a l.enviament/;

/**
 * Adds the first products of the catalogue to the cart of a visitor, through their buttons.
 * @param { Page } page - The page of the test.
 * @param { number } count - How many products, in catalogue order.
 */
async function addProductsToCart(page: Page, count = 1): Promise<void> {
  await page.goto(`${STORE}/botiga`);

  for (const product of PRODUCTS.slice(0, count)) {
    // The favourites button is also named «Afegir …»: the cart button is exactly «Afegir», and
    // a product already in the cart shows its quantity instead.
    await page.getByRole('button', { name: 'Afegir', exact: true }).first().click();
    await expect
      .poll(() => page.evaluate(() => localStorage.getItem('el-llevat-cart-v1')))
      .toContain(product.id);
  }
}

/**
 * Opens the delivery step as a member with a product, in a tenant with no delivery method.
 * The store sends them to `/cistella/pendent`.
 * @param { Page } page - The page of the test.
 * @param { BrowserContext } context - Its browser context.
 * @param { string } language - The language of the store.
 */
async function openStepWithoutDelivery(
  page: Page,
  context: BrowserContext,
  language: string
): Promise<void> {
  await withoutDeliveryMethods(context);
  await addProductsToCart(page);
  await startSession(page, MEMBER);
  await page.evaluate(code => localStorage.setItem('eco-lang', code), language);
  await page.goto(`${STORE}/cistella/enviament`);

  await expect(page).toHaveURL(/\/cistella\/pendent$/);
  await expect(page.locator('eco-shipping-unavailable h2')).toBeVisible();
}

/**
 * Expects an element to have the focus and to show it: the ring is a shadow, not an outline.
 * @param { Locator } target - The element.
 */
async function expectVisibleFocus(target: Locator): Promise<void> {
  await expect(target).toBeFocused();
  await expect(target).toHaveCSS('box-shadow', /0px 0px 0px [1-9]\d*px/);
}

test.describe('eco-store, signed out', () => {
  test('the catalogue', async ({ page }, testInfo) => {
    await page.goto(`${STORE}/botiga`);
    await expect(page.getByRole('heading', { name: 'Peres conferència' })).toBeVisible();

    await audit(page, testInfo, [...STORE_KNOWN, CATALOGUE_ADD]);
  });

  test('the catalogue sorted by price, 75 a page', async ({ page }, testInfo) => {
    await page.goto(`${STORE}/botiga?perPage=75&page=0&active=priceWithIva&direction=desc`);
    await expect(page.getByRole('heading', { name: 'Pomes golden' })).toBeVisible();

    await audit(page, testInfo, [...STORE_KNOWN, CATALOGUE_ADD]);
  });

  test('a product page', async ({ page }, testInfo) => {
    await page.goto(`${STORE}/botiga/fruita-i-verdura/peres-conferencia`);
    await expect(page.getByRole('heading', { name: 'Peres conferència' })).toBeVisible();
    await expect(page.getByRole('button', { name: /^Afegir( al cabàs)?$/ })).toBeVisible();

    await audit(page, testInfo, [...STORE_KNOWN, RATING_LINK]);
  });

  // Two lines, so that a control each line repeats can be told apart (META-66).
  test('the cart summary with two products in it', async ({ page }, testInfo) => {
    await addProductsToCart(page, 2);
    await page.goto(`${STORE}/cistella/resum`);
    await expect(page).toHaveURL(/\/cistella\/resum$/);
    await expect(page.getByText('Peres conferència').first()).toBeVisible();

    await audit(page, testInfo, [...STORE_KNOWN, CART_REMOVE]);
  });

  test('the sign-in screen', async ({ page }, testInfo) => {
    await page.goto(`${STORE}/accedir`);
    await expect(page.getByRole('heading', { name: 'Inici de sessió' })).toBeVisible();

    await expectCredentialsCanBeFilled(
      page.getByRole('textbox', { name: /correu/i }),
      page.getByLabel(/contrasenya/i).first()
    );
    await audit(page, testInfo);
  });

  test('the sign-in screen after a refused password', async ({ page }, testInfo) => {
    await refusePassword(page.context());
    await page.goto(`${STORE}/accedir`);
    await page.getByRole('textbox', { name: /correu/i }).fill(MEMBER['email'] as string);
    await page
      .getByLabel(/contrasenya/i)
      .first()
      .fill('x'.repeat(12));
    await page.getByRole('button', { name: 'Iniciar sessió' }).click();
    await expect(page.locator('plastik-shared-alert mat-icon')).toBeVisible();

    await audit(page, testInfo);
  });

  test('the password recovery screen', async ({ page }, testInfo) => {
    await page.goto(`${STORE}/recuperar-contrasenya`);
    await expect(page.getByRole('heading', { name: 'Has oblidat la contrasenya?' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: /correu/i })).toHaveAttribute(
      'autocomplete',
      'email'
    );

    await audit(page, testInfo);
  });

  test('the recovery email sent', async ({ page }, testInfo) => {
    await page.goto(`${STORE}/recuperar-contrasenya-enviada`);
    await expect(
      page.getByRole('heading', { name: 'Correu de recuperació enviat!' })
    ).toBeVisible();
    await expect(page.locator('[data-status="info"]')).toContainText(/correu brossa/i);

    await audit(page, testInfo);
  });

  test('a recovery link that no longer works', async ({ page }, testInfo) => {
    await page.goto(`${STORE}/restablir-contrasenya`);
    await expect(page.getByRole('heading', { name: 'Aquest enllaç ja no serveix' })).toBeVisible();
    await expect(page.locator('[data-status="warning"]')).toContainText(/ha caducat/i);

    await audit(page, testInfo);
  });

  test('the password changed with the recovery link', async ({ page }, testInfo) => {
    await page.goto(`${STORE}/restablir-contrasenya?token=${RESET_LINK}`);
    await page.getByLabel('Contrasenya nova', { exact: true }).fill('x'.repeat(12));
    await page.getByLabel('Repeteix la contrasenya', { exact: true }).fill('x'.repeat(12));
    await page.getByRole('button', { name: 'Desar la contrasenya' }).click();
    await expect(page.getByRole('heading', { name: 'Contrasenya canviada' })).toBeVisible();
    await expect(page.locator('[data-status="success"]')).toContainText(
      /ja pots iniciar la sessió/i
    );

    await audit(page, testInfo);
  });

  test('the delivery step, after signing in, offers the saved address', async ({
    page,
  }, testInfo) => {
    await addProductsToCart(page);
    await startSession(page, MEMBER);
    await page.goto(`${STORE}/cistella/enviament`);
    await expect(page).toHaveURL(/\/cistella\/enviament$/);

    // 3.3.7: home delivery offers the address the member saved, instead of asking for it again.
    await page.getByText(/enviament a domicili/i).click();
    await expect(page.getByText(MEMBER_ADDRESS['address'] as string)).toBeVisible();

    await audit(page, testInfo, STORE_KNOWN);
  });

  // BUG-051: the tab showed the key of the title.
  test('the delivery step of a tenant with no delivery method', async ({
    page,
    context,
  }, testInfo) => {
    await openStepWithoutDelivery(page, context, 'ca');
    await expect(page).toHaveTitle('El Llevat - Comanda - lliurament no disponible');

    await audit(page, testInfo, STORE_KNOWN);
  });

  // Not audited: the known violations name the header controls in Catalan (A11Y-028).
  for (const [language, title] of [
    ['es', 'El Llevat - Pedido - entrega no disponible'],
    ['en', 'El Llevat - Order - delivery unavailable'],
  ]) {
    test(`the title of the step with no delivery method, in ${language}`, async ({
      page,
      context,
    }) => {
      await openStepWithoutDelivery(page, context, language);
      await expect(page).toHaveTitle(title);
    });
  }
});

test.describe('eco-store, first visit', () => {
  test.use({ hasPwaSheet: true });

  test('the catalogue with the install sheet open', async ({ page }, testInfo) => {
    await page.goto(`${STORE}/botiga`);
    await expect(page.getByRole('heading', { name: 'Peres conferència' })).toBeVisible();
    // Chrome offers the install once the app qualifies; the event is what opens the sheet.
    await page.evaluate(() =>
      window.dispatchEvent(
        Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
          prompt: () => Promise.resolve(),
          userChoice: Promise.resolve({ outcome: 'dismissed' }),
        })
      )
    );
    await expect(page.getByRole('dialog').first()).toBeVisible();

    await audit(page, testInfo, STORE_KNOWN);
  });
});

test.describe('eco-store, a member with a cart', () => {
  // BUG-052: the guard waited for addresses that nobody had asked for, and no page opened.
  test('a direct visit to the confirmation, with no delivery details, opens the delivery step', async ({
    page,
  }) => {
    await addProductsToCart(page);
    await startSession(page, MEMBER);
    await page.goto(`${STORE}/cistella/confirmacio`);

    await expect(page).toHaveURL(/\/cistella\/enviament$/);
    await expect(page.locator('eco-cart-shipping plastik-shared-form-feature')).toBeVisible();
  });

  // BUG-052: the cart never opened.
  for (const collection of ['user_addresses', 'tenant_addresses']) {
    test(`the cart when ${collection} fail to load, and after a retry`, async ({
      page,
      context,
    }, testInfo) => {
      await addProductsToCart(page);
      await startSession(page, MEMBER);

      const allowList = await refuseList(context, collection);

      await page.goto(`${STORE}/cistella/resum`);
      await expect(page.locator('plastik-shared-retry-alert')).toContainText(ADDRESSES_FAILED);
      // The page says it, so a notification would say it twice.
      await expect(page.locator('hot-toast-component')).toHaveCount(0);
      await audit(page, testInfo, [...STORE_KNOWN, CART_REMOVE]);

      await page.getByRole('button', { name: GO_TO_DELIVERY }).click();
      await expect(page).toHaveURL(/\/cistella\/enviament$/);
      await expect(page.locator('plastik-shared-retry-alert')).toContainText(ADDRESSES_FAILED);
      await expect(page.locator('eco-cart-shipping plastik-shared-form-feature')).toHaveCount(0);

      await allowList();
      await page.getByRole('button', { name: RETRY }).press('Enter');

      await expect(page.locator('eco-cart-shipping plastik-shared-form-feature')).toBeVisible();
      await expect(page.getByRole('button', { name: RETRY })).toHaveCount(0);
      await expectVisibleFocus(page.getByRole('group', { name: 'Lliurament', exact: true }));
    });
  }
});

test.describe('eco-store, signed in as a member', () => {
  test.use({ isSignedIn: true });

  test('the personal details form', async ({ page }, testInfo) => {
    await page.goto(`${STORE}/perfil/dades-personals`);
    const name = page.getByRole('textbox', { name: /nom/i }).first();

    await expect(name).toBeVisible();
    // 1.3.5: the fields that ask for the member's own data say which data they hold.
    await expect(name).toHaveAttribute('autocomplete', 'name');
    await expect(page.getByRole('textbox', { name: /telèfon/i })).toHaveAttribute(
      'autocomplete',
      'tel'
    );

    await audit(page, testInfo, STORE_KNOWN);
  });

  // BUG-052: these pages never opened.
  for (const path of ['', '/nova', `/${MEMBER_ADDRESS.id}`]) {
    test(`/perfil/adreces${path} when the addresses fail to load`, async ({
      page,
      context,
    }, testInfo) => {
      await refuseList(context, 'user_addresses');
      await page.goto(`${STORE}/perfil/adreces${path}`);

      await expect(page.locator('plastik-shared-retry-alert')).toContainText(ADDRESSES_FAILED);
      await expect(page.getByText('Encara no tens cap adreça desada')).toHaveCount(0);
      // The page says it, so a notification would say it twice.
      await expect(page.locator('hot-toast-component')).toHaveCount(0);

      await audit(page, testInfo, STORE_KNOWN);
    });
  }

  test('an address opens for editing after a retry', async ({ page, context }) => {
    const allowList = await refuseList(context, 'user_addresses');

    await page.goto(`${STORE}/perfil/adreces/${MEMBER_ADDRESS.id}`);
    await expect(page.locator('plastik-shared-retry-alert')).toContainText(ADDRESSES_FAILED);

    await allowList();
    await page.getByRole('button', { name: RETRY }).press('Enter');

    await expect(page.locator('plastik-shared-form-feature')).toBeVisible();
    await expect(page.getByRole('button', { name: RETRY })).toHaveCount(0);
    await expectVisibleFocus(page.getByRole('region', { name: 'Les meves adreces' }));
  });
});
