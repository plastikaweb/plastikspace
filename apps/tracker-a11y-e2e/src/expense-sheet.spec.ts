import { TRACKER_URLS } from '@plastik/tracker/entities';
import type { Locator, Page } from '@playwright/test';
import { auditInPlace, expectNothingOffTheSides, gapToRing } from '@plastik/shared/util/a11y-audit';
import { USED_TAG } from './support/records';
import { auditScreen, expect, test } from './support/test';

test.use({ isSignedIn: true });

/**
 * Opens the sheet of a new expense from the navigation: with no expenses, the list has a button too.
 * @param { Page } page - The page of the test.
 * @returns { Promise<Locator> } The sheet, once it has the tags.
 */
async function openSheet(page: Page): Promise<Locator> {
  await page.goto(TRACKER_URLS.expenses);
  await page
    .getByRole('navigation')
    .getByRole('button', { name: /^Afegeix/ })
    .click();
  const sheet = page.getByRole('dialog', { name: 'Nova despesa' });

  await expect(sheet.getByLabel('Etiquetes', { exact: true })).toBeVisible();
  // The sheet takes the focus there twice, the last time when it has finished opening: before that,
  // what is typed would end up in it, and a calendar opened with a key would lose the focus.
  await expect(page.locator('.mdc-dialog--open:not(.mdc-dialog--opening)')).toBeVisible();
  await expect(sheet.getByLabel('Import')).toBeFocused();

  return sheet;
}

test('the sheet of a new expense', async ({ page }, testInfo) => {
  await openSheet(page);

  await auditScreen(page, testInfo);
});

test('saved with nothing in it', async ({ page }, testInfo) => {
  const sheet = await openSheet(page);

  await sheet.getByRole('button', { name: 'Desa', exact: true }).click();
  await expect(sheet.getByText('Escriu un import, per exemple 12,40.')).toBeVisible();
  await expect(sheet.getByText('Posa-hi almenys una etiqueta.')).toBeVisible();

  await auditScreen(page, testInfo);
});

test('with the details and the VAT', async ({ page }, testInfo) => {
  const sheet = await openSheet(page);

  await sheet.getByLabel('Import').fill('12,40');
  await sheet.getByRole('button', { name: USED_TAG.name }).click();
  await sheet.getByRole('button', { name: 'Més detalls' }).click();
  await sheet.getByRole('button', { name: /^21/ }).click();
  await sheet.getByRole('button', { name: 'Altre' }).click();
  await expect(sheet.getByLabel('Altre tipus')).toBeVisible();
  await expect(sheet.getByRole('textbox', { name: 'Base 21 %' })).toBeVisible();

  await auditScreen(page, testInfo);
});

test('with the tags that match what is typed', async ({ page }, testInfo) => {
  const sheet = await openSheet(page);

  await sheet.getByLabel('Etiquetes', { exact: true }).pressSequentially('me');
  await expect(page.getByRole('option').first()).toBeVisible();

  await expectNothingOffTheSides(page);
  await auditInPlace(page, testInfo);
});

test('with the calendar', async ({ page }, testInfo) => {
  const sheet = await openSheet(page);

  await sheet.getByRole('button', { name: 'Obre el calendari' }).click();
  await expect(page.getByRole('grid')).toBeVisible();

  await expectNothingOffTheSides(page);
  await auditInPlace(page, testInfo);
});

// BAS-10: the sheet and the calendar are two popovers, and the ring is of the one with the focus.
test('the focus ring, in the calendar and back in the sheet', async ({ page }) => {
  const sheet = await openSheet(page);
  const toggle = sheet.getByRole('button', { name: 'Obre el calendari' });

  await toggle.press('Enter');
  const day = page.getByRole('grid').locator('button:focus');

  await expect(day).toBeVisible();
  await expect.poll(() => gapToRing(day)).toBeLessThan(2);

  await page.keyboard.press('Escape');
  await expect(toggle).toBeFocused();
  await expect.poll(() => gapToRing(toggle)).toBeLessThan(2);
});

test('with no tags because they could not be loaded', async ({ page, server }, testInfo) => {
  server.refuse('GET tags/records', 500);
  await page.goto(TRACKER_URLS.expenses);
  await page
    .getByRole('navigation')
    .getByRole('button', { name: /^Afegeix/ })
    .click();
  await expect(page.getByText("No s'han pogut carregar les etiquetes.")).toBeVisible();

  await auditScreen(page, testInfo);
});

test('the notice of a saved expense', async ({ page }, testInfo) => {
  const sheet = await openSheet(page);

  await sheet.getByLabel('Import').fill('12,40');
  await sheet.getByRole('button', { name: USED_TAG.name }).click();
  await sheet.getByRole('button', { name: 'Desa', exact: true }).click();
  await expect(sheet).toBeHidden();
  await expect(page.getByText("S'ha desat la despesa.").last()).toBeVisible();

  await auditScreen(page, testInfo);
});
