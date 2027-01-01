import { TRACKER_URLS } from '@plastik/tracker/entities';
import type { Page } from '@playwright/test';
import { expectCredentialsCanBeFilled } from '@plastik/shared/util/a11y-audit';
import { RESET_LINK, USER } from './support/records';
import { auditScreen, expect, test } from './support/test';

const PASSWORD = 'x'.repeat(12);

/**
 * Fills the form of the reset screen and sends it.
 * @param { Page } page - The page of the test.
 * @param { string } confirmation - The second password.
 */
async function sendNewPassword(page: Page, confirmation = PASSWORD): Promise<void> {
  await page.getByLabel('Contrasenya nova', { exact: true }).fill(PASSWORD);
  await page.getByLabel('Repeteix la contrasenya', { exact: true }).fill(confirmation);
  await page.getByRole('button', { name: 'Desa la contrasenya' }).click();
}

test.describe('sign in', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(TRACKER_URLS.login);
    await expect(page.getByRole('heading', { name: 'Entra' })).toBeVisible();
  });

  test('the form', async ({ page }, testInfo) => {
    await expectCredentialsCanBeFilled(
      page.getByLabel('Correu'),
      page.getByLabel('Contrasenya', { exact: true })
    );
    await auditScreen(page, testInfo);
  });

  test('sent empty', async ({ page }, testInfo) => {
    await page.getByRole('button', { name: 'Entra', exact: true }).click();
    await expect(page.getByText('Cal omplir aquest camp.')).toHaveCount(2);

    await auditScreen(page, testInfo);
  });

  test('with a wrong password', async ({ page }, testInfo) => {
    await page.getByLabel('Correu').fill(USER.email);
    await page.getByLabel('Contrasenya', { exact: true }).fill(PASSWORD);
    await page.getByRole('button', { name: 'Entra', exact: true }).click();
    await expect(page.getByRole('alert')).toContainText("No s'ha pogut entrar");

    await auditScreen(page, testInfo);
  });
});

test.describe('recover the password', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(TRACKER_URLS.forgotPassword);
    await expect(page.getByRole('heading', { name: 'Recupera la contrasenya' })).toBeVisible();
  });

  test('the form', async ({ page }, testInfo) => {
    await auditScreen(page, testInfo);
  });

  test('with an address that is none', async ({ page }, testInfo) => {
    await page.getByLabel('Correu').fill('ana');
    await page.getByRole('button', { name: "Envia'm l'enllaç" }).click();
    await expect(page.getByText('No sembla un correu.')).toBeVisible();

    await auditScreen(page, testInfo);
  });

  test('the email sent', async ({ page }, testInfo) => {
    await page.getByLabel('Correu').fill(USER.email);
    await page.getByRole('button', { name: "Envia'm l'enllaç" }).click();
    await expect(page).toHaveURL(TRACKER_URLS.forgotPasswordSent);
    await expect(page.getByText(USER.email)).toBeVisible();

    await auditScreen(page, testInfo);
  });
});

test.describe('set a new password', () => {
  test('the form', async ({ page }, testInfo) => {
    await page.goto(`${TRACKER_URLS.resetPassword}?token=${RESET_LINK}`);
    await expect(page.getByLabel('Contrasenya nova', { exact: true })).toBeVisible();

    await auditScreen(page, testInfo);
  });

  test('with two that are not the same', async ({ page }, testInfo) => {
    await page.goto(`${TRACKER_URLS.resetPassword}?token=${RESET_LINK}`);
    await sendNewPassword(page, 'y'.repeat(12));
    await expect(page.getByText('Les dues contrasenyes no són iguals.')).toBeVisible();

    await auditScreen(page, testInfo);
  });

  test('the password changed', async ({ page }, testInfo) => {
    await page.goto(`${TRACKER_URLS.resetPassword}?token=${RESET_LINK}`);
    await sendNewPassword(page);
    await expect(page.getByRole('heading', { name: 'Contrasenya canviada' })).toBeVisible();

    await auditScreen(page, testInfo);
  });

  test('with a link that no longer works', async ({ page }, testInfo) => {
    await page.goto(`${TRACKER_URLS.resetPassword}?token=caducat`);
    await sendNewPassword(page);
    await expect(page.getByRole('heading', { name: 'Aquest enllaç ja no serveix' })).toBeVisible();

    await auditScreen(page, testInfo);
  });
});
