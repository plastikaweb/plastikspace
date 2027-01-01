import type { Page } from '@playwright/test';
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
  await page.goto('/paperera');
  await expect(page.getByRole('main').getByRole('listitem')).toHaveCount(BINNED.length);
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
});

test('with nothing in it', async ({ page }, testInfo) => {
  await page.goto('/paperera');
  await expect(page.getByRole('heading', { name: 'La paperera és buida' })).toBeVisible();

  await auditScreen(page, testInfo);
});

test('that could not be loaded', async ({ page, server }, testInfo) => {
  server.refuse('GET expenses/records', 500);
  await page.goto('/paperera');
  await expect(
    page.getByRole('heading', { name: "No s'ha pogut carregar la paperera" })
  ).toBeVisible();

  await auditScreen(page, testInfo);
});
