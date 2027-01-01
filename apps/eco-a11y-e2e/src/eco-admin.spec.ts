import type { Locator, Page } from '@playwright/test';
import {
  audit,
  auditInPlace,
  expectCodeCanBeFilled,
  expectCredentialsCanBeFilled,
} from '@plastik/shared/util/a11y-audit';
import { refusePassword } from './support/pocketbase';
import { ADMIN, INVITED_EMAIL, LOGIN_CODE, RESET_LINK } from './support/records';
import { ADMIN_APP, expect, test } from './support/test';

test.use({ account: ADMIN });

/**
 * Signs the administrator in up to the second step of the login, the code of the email (B-34).
 * @param { Page } page - The page of the test.
 * @returns { Promise<Locator> } The code field, once the step is on screen.
 */
async function reachCodeStep(page: Page): Promise<Locator> {
  await page.goto(`${ADMIN_APP}/accedir`);
  await page.getByRole('textbox', { name: /correu/i }).fill(ADMIN['email'] as string);
  await page
    .getByLabel(/contrasenya/i)
    .first()
    .fill('x'.repeat(12));
  await page.getByRole('button', { name: 'Iniciar sessió' }).click();
  await expect(page.getByRole('heading', { name: 'Revisa el correu' })).toBeVisible();

  return page.getByRole('textbox', { name: 'Codi de verificació' });
}

test.describe('eco-admin', () => {
  test('the sign-in screen', async ({ page }, testInfo) => {
    await page.goto(`${ADMIN_APP}/accedir`);
    await expect(page.getByRole('heading', { name: 'Inici de sessió' })).toBeVisible();

    await expectCredentialsCanBeFilled(
      page.getByRole('textbox', { name: /correu/i }),
      page.getByLabel(/contrasenya/i).first()
    );
    await audit(page, testInfo);
  });

  test('the sign-in screen after a refused password', async ({ page }, testInfo) => {
    await refusePassword(page.context());
    await page.goto(`${ADMIN_APP}/accedir`);
    await page.getByRole('textbox', { name: /correu/i }).fill(ADMIN['email'] as string);
    await page
      .getByLabel(/contrasenya/i)
      .first()
      .fill('x'.repeat(12));
    await page.getByRole('button', { name: 'Iniciar sessió' }).click();
    await expect(page.locator('plastik-shared-alert mat-icon')).toBeVisible();

    await audit(page, testInfo);
  });

  test('the code step of the sign-in screen', async ({ page }, testInfo) => {
    const code = await reachCodeStep(page);
    const wait = page.getByRole('button', { name: /pots demanar-ne un de nou/i });
    const sentTo = page.getByText(/hem enviat un codi de 8 xifres/i);

    await expectCodeCanBeFilled(code);
    // Axe measures no contrast on a control that is off, and this one says how long the wait is:
    // it has to read like the text over the field, which axe does measure.
    await expect(wait).toHaveAttribute('aria-disabled', 'true');
    await expect(wait).toHaveCSS(
      'color',
      await sentTo.evaluate(text => getComputedStyle(text).color)
    );

    await audit(page, testInfo);
  });

  test('the code step after a wrong code', async ({ page }, testInfo) => {
    const code = await reachCodeStep(page);

    await code.fill('0'.repeat(8));
    await page.getByRole('button', { name: 'Verificar el codi' }).click();
    await expect(page.getByRole('alert')).toContainText('El codi no és correcte o ha caducat.');
    // The code stays, to be mended instead of typed again (3.3.7).
    await expect(code).toHaveValue('0'.repeat(8));

    await audit(page, testInfo);
  });

  test('the first screen after signing in', async ({ page }, testInfo) => {
    const code = await reachCodeStep(page);

    await code.fill(LOGIN_CODE);
    await page.getByRole('button', { name: 'Verificar el codi' }).click();
    // A tenant administrator lands on the Tauler section of the shell (AP-0 0.7).
    await expect(page).toHaveURL(`${ADMIN_APP}/tauler`);
    await expect(page.getByRole('heading').first()).toBeVisible();

    await audit(page, testInfo);
  });

  test('the recovery email sent', async ({ page }, testInfo) => {
    await page.goto(`${ADMIN_APP}/recuperar-contrasenya-enviada`);
    await expect(
      page.getByRole('heading', { name: 'Correu de recuperació enviat!' })
    ).toBeVisible();
    await expect(page.locator('[data-status="info"]')).toContainText(/correu brossa/i);

    await audit(page, testInfo);
  });

  test('a recovery link that no longer works', async ({ page }, testInfo) => {
    await page.goto(`${ADMIN_APP}/restablir-contrasenya`);
    await expect(page.getByRole('heading', { name: 'Aquest enllaç ja no serveix' })).toBeVisible();
    await expect(page.locator('[data-status="warning"]')).toContainText(/ha caducat/i);

    await audit(page, testInfo);
  });

  test('the password changed with the recovery link', async ({ page }, testInfo) => {
    await page.goto(`${ADMIN_APP}/restablir-contrasenya?token=${RESET_LINK}`);
    await page.getByLabel('Contrasenya nova', { exact: true }).fill('x'.repeat(12));
    await page.getByLabel('Repeteix la contrasenya', { exact: true }).fill('x'.repeat(12));
    await page.getByRole('button', { name: 'Desar la contrasenya' }).click();
    await expect(page.getByRole('heading', { name: 'Contrasenya canviada' })).toBeVisible();
    await expect(page.locator('[data-status="success"]')).toContainText(
      /ja pots iniciar la sessió/i
    );

    await audit(page, testInfo);
  });

  test.describe('the member allowlist', () => {
    test.use({ isSignedIn: true });

    test('the list, and the menu of a row', async ({ page }, testInfo) => {
      await page.goto(`${ADMIN_APP}/socis/llista-blanca`);
      // The header row and one address in each state.
      await expect(page.getByRole('row')).toHaveCount(4);

      await audit(page, testInfo);

      await page.getByRole('button', { name: `Accions per a ${INVITED_EMAIL}` }).click();
      await expect(page.getByRole('menuitem', { name: 'Revoca la invitació…' })).toBeVisible();

      // Without the walk with Tab, which would close the menu.
      await auditInPlace(page, testInfo);
    });

    test('the add dialog with an address already on the list', async ({ page }, testInfo) => {
      await page.goto(`${ADMIN_APP}/socis/llista-blanca`);
      await page.getByRole('button', { name: 'Afegeix a la llista blanca' }).click();
      await page
        .getByRole('textbox', { name: 'Adreces electròniques' })
        .fill(`una.altra@example.test, ${INVITED_EMAIL}`);
      await expect(page.getByRole('dialog').getByRole('status')).toContainText(
        '1 ja és a la llista'
      );

      await audit(page, testInfo);
    });
  });
});
