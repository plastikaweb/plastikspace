import { TRACKER_URLS } from '@plastik/tracker/entities';
import type { Locator, Page } from '@playwright/test';
import { ARCHIVED_TAG, TAGS, UNUSED_TAG, USED_TAG } from './support/records';
import { auditScreen, expect, test } from './support/test';

test.use({ isSignedIn: true });

/**
 * Opens the sheet of a tag from its row.
 * @param { Page } page - The page of the test.
 * @param { string } name - The name of the tag.
 * @returns { Promise<Locator> } The sheet.
 */
async function openTag(page: Page, name: string): Promise<Locator> {
  await page.goto(TRACKER_URLS.tags);
  await page.getByRole('main').getByRole('button', { name }).click();
  const sheet = page.getByRole('dialog', { name: "Edita l'etiqueta" });

  await expect(sheet).toBeVisible();

  return sheet;
}

test.describe('the list', () => {
  test('with a tag of each color, one with none and an archived one', async ({
    page,
  }, testInfo) => {
    await page.goto(TRACKER_URLS.tags);
    await expect(page.getByRole('main').getByRole('listitem')).toHaveCount(TAGS.length);
    await expect(page.getByRole('heading', { name: 'Arxivades' })).toBeVisible();

    await auditScreen(page, testInfo);
  });

  test('with nothing that matches the search', async ({ page }, testInfo) => {
    await page.goto(TRACKER_URLS.tags);
    await page.getByLabel('Cerca una etiqueta').fill('zzz');
    await expect(page.getByRole('heading', { name: 'Cap etiqueta amb aquest nom' })).toBeVisible();

    await auditScreen(page, testInfo);
  });

  test('with no tags', async ({ page, server }, testInfo) => {
    server.list('tags', []);
    await page.goto(TRACKER_URLS.tags);
    await expect(page.getByRole('heading', { name: 'Encara no hi ha cap etiqueta' })).toBeVisible();

    await auditScreen(page, testInfo);
  });

  test('that could not be loaded', async ({ page, server }, testInfo) => {
    server.refuse('GET tags/records', 500);
    await page.goto(TRACKER_URLS.tags);
    await expect(
      page.getByRole('heading', { name: "No s'han pogut carregar les etiquetes" })
    ).toBeVisible();

    await auditScreen(page, testInfo);
  });
});

test.describe('the sheet of a tag', () => {
  test('with expenses', async ({ page }, testInfo) => {
    const sheet = await openTag(page, USED_TAG.name);

    await expect(sheet.getByRole('button', { name: 'Arxiva' })).toBeVisible();
    await auditScreen(page, testInfo);
  });

  test('with no expenses', async ({ page }, testInfo) => {
    const sheet = await openTag(page, UNUSED_TAG.name);

    await expect(sheet.getByRole('button', { name: 'Elimina' })).toBeVisible();
    await auditScreen(page, testInfo);
  });

  test('archived', async ({ page }, testInfo) => {
    const sheet = await openTag(page, ARCHIVED_TAG.name);

    await expect(sheet.getByRole('button', { name: 'Recupera' })).toBeVisible();
    await auditScreen(page, testInfo);
  });

  test('with the name of another one', async ({ page }, testInfo) => {
    const sheet = await openTag(page, USED_TAG.name);

    await sheet.getByLabel('Nom').fill(ARCHIVED_TAG.name);
    await sheet.getByRole('button', { name: 'Desa' }).click();
    await expect(sheet.getByText('Tria un altre nom.')).toBeVisible();

    await auditScreen(page, testInfo);
  });

  test('that could not be saved', async ({ page, server }, testInfo) => {
    server.refuse(`PATCH tags/records/${USED_TAG.id}`, 500);
    const sheet = await openTag(page, USED_TAG.name);

    await sheet.getByLabel('Nom').fill('queviures');
    await sheet.getByRole('button', { name: 'Desa' }).click();
    await expect(sheet.getByRole('alert')).toContainText("No s'ha pogut desar.");

    await auditScreen(page, testInfo);
  });
});
