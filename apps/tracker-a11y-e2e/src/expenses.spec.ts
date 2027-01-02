import { auditInPlace, expectNothingOffTheSides } from '@plastik/shared/util/a11y-audit';
import { TRACKER_URLS } from '@plastik/tracker/entities';
import type { Locator, Page } from '@playwright/test';
import { EXPENSES, FULL_EXPENSE, PLANNED_EXPENSE, REFUND, TODAY } from './support/records';
import { auditScreen, expect, test } from './support/test';

test.use({ isSignedIn: true });

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(`${TODAY}T12:00:00`);
});

/**
 * Opens the detail of an expense from its row.
 * @param { Page } page - The page of the test.
 * @param { string } name - The name of the expense.
 * @returns { Promise<Locator> } The detail.
 */
async function openDetail(page: Page, name: string): Promise<Locator> {
  await page.goto(TRACKER_URLS.expenses);
  await openPlanned(page);
  await page.getByRole('main').getByRole('button', { name }).click();
  const detail = page.getByRole('dialog', { name });

  await expect(detail).toBeVisible();

  return detail;
}

/**
 * Unfolds the planned expenses.
 * @param { Page } page - The page of the test.
 */
async function openPlanned(page: Page): Promise<void> {
  await page.getByRole('button', { name: /^2 previstes/ }).click();
  await expect(page.getByRole('button', { name: PLANNED_EXPENSE.name })).toBeVisible();
}

test.describe('with expenses', () => {
  test.beforeEach(({ server }) => server.list('expenses', EXPENSES));

  test('the list, with the planned ones', async ({ page }, testInfo) => {
    await page.goto(TRACKER_URLS.expenses);
    await openPlanned(page);
    await expect(page.getByRole('main').locator('[data-expense-id]')).toHaveCount(EXPENSES.length);

    await auditScreen(page, testInfo);
  });

  test('the menu of the periods', async ({ page }, testInfo) => {
    await page.goto(TRACKER_URLS.expenses);
    await page.getByRole('button', { name: /^Període: / }).click();
    await expect(page.getByRole('menuitemradio', { name: 'Aquest mes' })).toBeChecked();

    await expectNothingOffTheSides(page);
    // The walk with Tab of the whole audit would close it.
    await auditInPlace(page, testInfo);
  });

  test('several months', async ({ page, server }, testInfo) => {
    server.list('expenses', [
      ...EXPENSES,
      { ...FULL_EXPENSE, id: 'expfixture00030', date: '2026-11-14' },
    ]);
    await page.goto(`${TRACKER_URLS.expenses}?period=last-12-months`);
    await expect(page.getByRole('heading', { name: 'Novembre de 2026' })).toBeVisible();

    await auditScreen(page, testInfo);
  });

  for (const [title, { name }] of [
    ['with everything in it', FULL_EXPENSE],
    ['of a refund', REFUND],
    ['of a planned one', PLANNED_EXPENSE],
  ] as const) {
    test(`the detail ${title}`, async ({ page }, testInfo) => {
      await openDetail(page, name);

      await auditScreen(page, testInfo);
    });
  }

  test('the notice of a deleted one', async ({ page, server }, testInfo) => {
    const detail = await openDetail(page, FULL_EXPENSE.name);

    server.acceptChange('expenses', FULL_EXPENSE);
    server.list(
      'expenses',
      EXPENSES.filter(({ id }) => id !== FULL_EXPENSE.id)
    );
    await detail.getByRole('button', { name: 'Elimina' }).click();
    await expect(detail).toBeHidden();
    await expect(page.getByText(`S'ha eliminat «${FULL_EXPENSE.name}».`).last()).toBeVisible();

    await auditScreen(page, testInfo);
  });

  test('the list that could not be read again', async ({ page, server }, testInfo) => {
    const detail = await openDetail(page, FULL_EXPENSE.name);

    server.acceptChange('expenses', FULL_EXPENSE);
    server.refuse('GET expenses/records', 500);
    await detail.getByRole('button', { name: 'Elimina' }).click();
    await expect(page.getByText("No s'han pogut actualitzar les despeses.")).toBeVisible();

    await auditScreen(page, testInfo);
  });
});

test('a month with none', async ({ page, server }, testInfo) => {
  server.list('expenses', EXPENSES);
  await page.goto(`${TRACKER_URLS.expenses}?month=2026-10`);
  await expect(page.getByRole('heading', { name: 'Cap despesa en aquest període' })).toBeVisible();

  await auditScreen(page, testInfo);
});

test('with no expenses at all', async ({ page }, testInfo) => {
  await page.goto(TRACKER_URLS.expenses);
  await expect(page.getByRole('heading', { name: 'Encara no hi ha cap despesa' })).toBeVisible();

  await auditScreen(page, testInfo);
});

test('that could not be loaded', async ({ page, server }, testInfo) => {
  server.refuse('GET expenses/records', 500);
  await page.goto(TRACKER_URLS.expenses);
  await expect(
    page.getByRole('heading', { name: "No s'han pogut carregar les despeses" })
  ).toBeVisible();

  await auditScreen(page, testInfo);
});
