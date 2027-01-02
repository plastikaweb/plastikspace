import { auditInPlace, expectNothingOffTheSides } from '@plastik/shared/util/a11y-audit';
import { TRACKER_URLS } from '@plastik/tracker/entities';
import type { Locator, Page } from '@playwright/test';
import { EXPENSES, FULL_EXPENSE, TAGS, TODAY } from './support/records';
import { auditScreen, expect, test } from './support/test';

test.use({ isSignedIn: true });

test.beforeEach(async ({ page, server }) => {
  await page.clock.setFixedTime(`${TODAY}T12:00:00`);
  server.list('expenses', EXPENSES);
});

const [FOOD, LIGHT, WATER] = TAGS;
const PHONE = { width: 390, height: 844 };
const WIDE = { width: 1280, height: 900 };

const filtersButton = (page: Page): Locator => page.getByRole('button', { name: /^Filtres/ });
const rows = (page: Page): Locator => page.getByRole('main').locator('[data-expense-id]');

test('the list with filters', async ({ page }, testInfo) => {
  const query = `tags=${FOOD.id},${LIGHT.id}&withoutTags=${WATER.id}&min=1000`;

  await page.goto(`${TRACKER_URLS.expenses}?${query}`);
  await expect(page.getByRole('group', { name: 'Filtres actius' })).toBeVisible();
  await expect(rows(page).first()).toBeAttached();

  await auditScreen(page, testInfo);
});

test('the list with filters that nothing passes', async ({ page }, testInfo) => {
  await page.goto(`${TRACKER_URLS.expenses}?month=2026-10&tags=${FOOD.id}`);
  await expect(page.getByRole('button', { name: 'Mostra-les' })).toBeVisible();

  await auditScreen(page, testInfo);
});

test('the sheet of the filters', async ({ page }, testInfo) => {
  await page.setViewportSize(PHONE);
  await page.goto(`${TRACKER_URLS.expenses}?tags=${FOOD.id},${LIGHT.id}&min=1000`);
  await filtersButton(page).click();

  const sheet = page.getByRole('dialog', { name: 'Filtres' });

  await expect(sheet.getByRole('button', { name: /^Mostra \d+ despes/ })).toBeVisible();

  await auditScreen(page, testInfo);
});

test('the sheet of the filters with what it cannot read', async ({ page }, testInfo) => {
  await page.setViewportSize(PHONE);
  await page.goto(TRACKER_URLS.expenses);
  await filtersButton(page).click();

  const sheet = page.getByRole('dialog', { name: 'Filtres' });

  await sheet.getByLabel('Mínim').fill('abc');
  await sheet.getByLabel('Màxim').focus();
  await expect(sheet.locator('mat-error')).toBeVisible();

  await auditScreen(page, testInfo);
});

test('the filters next to the list', async ({ page }, testInfo) => {
  await page.setViewportSize(WIDE);
  await page.goto(TRACKER_URLS.expenses);
  await filtersButton(page).click();
  await expect(page.getByLabel('Mínim')).toBeVisible();
  await page.getByLabel('Mínim').fill('1000');
  await page.getByLabel('Màxim').focus();
  await expect(rows(page)).toHaveCount(1);
  await expect(page.getByRole('button', { name: FULL_EXPENSE.name })).toBeVisible();
  await expect(page.getByLabel('Màxim')).toBeFocused();

  // The walk with Tab of the whole audit would close the calendar and the list of tags it opens.
  await expectNothingOffTheSides(page);
  await auditInPlace(page, testInfo);
});
