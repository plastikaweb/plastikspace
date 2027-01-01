import { TRACKER_URLS } from '@plastik/tracker/entities';
import type { Locator, Page } from '@playwright/test';
import { gapToRing } from '@plastik/shared/util/a11y-audit';
import { BINNED, TODAY } from './support/records';
import { auditScreen, expect, test } from './support/test';

test.use({ isSignedIn: true });

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(`${TODAY}T12:00:00`);
});

/**
 * Opens the bin and waits for its expenses.
 * @param { Page } page - The page of the test.
 */
async function openBin(page: Page): Promise<void> {
  await page.goto(TRACKER_URLS.bin);
  await expect(page.getByRole('main').getByRole('listitem')).toHaveCount(BINNED.length);
}

/**
 * Tells whether the focus ring is around an element. The styles draw it on the body, around the
 * element that is its anchor, and only while the body has the class.
 * @param { Locator } target - The element with the focus.
 * @returns { Promise<boolean> } True when the ring shows there.
 */
function hasRing(target: Locator): Promise<boolean> {
  return target.evaluate(
    element =>
      document.body.classList.contains('is-keyboard-active') &&
      getComputedStyle(element).getPropertyValue('anchor-name') === '--focus-element'
  );
}

test.describe('with expenses', () => {
  test.beforeEach(({ server }) => server.list('expenses', BINNED));

  test('the list, with one on its last day', async ({ page }, testInfo) => {
    await openBin(page);
    await expect(page.getByText("És l'últim dia")).toBeVisible();

    await auditScreen(page, testInfo);
  });

  test('the question before emptying it', async ({ page }, testInfo) => {
    await openBin(page);
    await page.getByRole('button', { name: 'Buida-la' }).click();
    const question = page.getByRole('dialog', { name: 'Vols buidar la paperera?' });

    await expect(question).toBeVisible();
    await expect(question.getByRole('button', { name: 'Cancel·la' })).toBeFocused();

    await auditScreen(page, testInfo);
  });

  // BAS-10: the dialog is a popover, above the page, and has to draw the focus ring itself.
  test('the focus ring, in the question before emptying it', async ({ page }) => {
    await openBin(page);
    await page.getByRole('button', { name: 'Buida-la' }).press('Enter');
    const cancel = page.getByRole('dialog').getByRole('button', { name: 'Cancel·la' });

    await expect(cancel).toBeFocused();
    await expect.poll(() => gapToRing(cancel)).toBeLessThan(2);
  });

  test('the notice of a recovered one', async ({ page, server }, testInfo) => {
    const [recovered, ...others] = BINNED;

    await openBin(page);
    server.acceptChange('expenses', recovered);
    server.list('expenses', others);
    await page
      .getByRole('listitem')
      .filter({ hasText: recovered.name })
      .getByRole('button', { name: 'Recupera' })
      .click();
    await expect(page.getByText(`S'ha recuperat «${recovered.name}».`).last()).toBeVisible();
    await expect(page.getByRole('button', { name: 'Mostra-la' })).toBeVisible();

    await auditScreen(page, testInfo);
  });

  // A11Y-046: recovering one takes its button away, and the app moves the focus to the next.
  for (const { way, press, isRingDrawn } of [
    { way: 'the keyboard', press: (button: Locator) => button.press('Enter'), isRingDrawn: true },
    { way: 'the pointer', press: (button: Locator) => button.click(), isRingDrawn: false },
  ]) {
    test(`the next one, after recovering one with ${way}`, async ({ page, server }) => {
      const [recovered, ...others] = BINNED;

      await openBin(page);
      server.acceptChange('expenses', recovered);
      server.list('expenses', others);
      const buttons = page.getByRole('listitem').getByRole('button', { name: 'Recupera' });

      await press(buttons.first());
      await expect(buttons).toHaveCount(others.length);
      await expect(buttons.first()).toBeFocused();

      expect(await hasRing(buttons.first())).toBe(isRingDrawn);
    });
  }
});

test('with nothing in it', async ({ page }, testInfo) => {
  await page.goto(TRACKER_URLS.bin);
  await expect(page.getByRole('heading', { name: 'La paperera és buida' })).toBeVisible();

  await auditScreen(page, testInfo);
});

test('that could not be loaded', async ({ page, server }, testInfo) => {
  server.refuse('GET expenses/records', 500);
  await page.goto(TRACKER_URLS.bin);
  await expect(
    page.getByRole('heading', { name: "No s'ha pogut carregar la paperera" })
  ).toBeVisible();

  await auditScreen(page, testInfo);
});
