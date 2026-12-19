import type { Locator, Page, TestInfo } from '@playwright/test';
import { animationsDone, audit, auditInPlace, type KnownViolation } from './support/audit';
import { refuseReplyMail } from './support/pocketbase';
import { ADMIN, REQUESTS } from './support/records';
import { ADMIN_APP, expect, test } from './support/test';

test.use({ account: ADMIN, isSignedIn: true });

const INBOX = `${ADMIN_APP}/sol-licituds`;

/** Material names the button that shows the month after what it does, not after what it shows. */
const MONTH_BUTTON_NAME: KnownViolation = {
  rule: 'label-content-name-mismatch',
  target: /mat-calendar-period-button/,
  reason: "2.5.3: «DES. 2026» is named «Tria el mes i l'any». A11Y-030.",
};

/**
 * Fails when something on screen reaches past either side of the window.
 * There it cannot be read at 320 px (1.4.10, which axe does not check).
 * Two Material boxes reach past on purpose and are left out: the tabs of a header, which scrolls
 * them with its arrows, and the label inside the outline of a field, which is cut with an ellipsis.
 * Neither is what is only there for a screen reader.
 * @param { Page } page - The page, in the state the user sees it.
 */
async function expectNothingOffTheSides(page: Page): Promise<void> {
  // A sheet that slides out, or a calendar that grows from its field, is not where it will stay.
  await animationsDone(page);
  const outside = await page.evaluate(() =>
    Array.from(document.querySelectorAll<HTMLElement>('body *'))
      .filter(element => {
        const rect = element.getBoundingClientRect();

        return (
          !element.closest('.mat-mdc-tab-header, .mdc-notched-outline, .cdk-visually-hidden') &&
          rect.width > 1 &&
          element.checkVisibility({ visibilityProperty: true }) &&
          (rect.right > window.innerWidth + 1 || rect.left < -1)
        );
      })
      .map(element => `${element.tagName.toLowerCase()}.${Array.from(element.classList).join('.')}`)
  );

  expect(outside, `past the sides of the window:\n${outside.join('\n')}`).toEqual([]);
}

/**
 * Fails when a press inside a square around the center of a control lands on something else.
 * @param { Locator } control - The control.
 * @param { number } side - The side of the square, in pixels.
 */
async function expectPressArea(control: Locator, side: number): Promise<void> {
  await control.scrollIntoViewIfNeeded();
  const missed = await control.evaluate(
    (element, half) => {
      const rect = element.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;

      return [
        [x - half, y - half],
        [x + half, y - half],
        [x - half, y + half],
        [x + half, y + half],
      ].filter(([left, top]) => !element.contains(document.elementFromPoint(left, top))).length;
    },
    side / 2 - 0.5
  );

  expect(missed, `corners of a ${side} px square that miss the control`).toBe(0);
}

/**
 * The audit of a screen of the inbox: the suite's, and nothing past the sides of the window.
 * @param { Page } page - The page, in the state the user sees it.
 * @param { TestInfo } testInfo - The running test.
 */
async function auditScreen(page: Page, testInfo: TestInfo): Promise<void> {
  await expectNothingOffTheSides(page);
  await audit(page, testInfo);
}

/**
 * Waits for the sheet of a request to finish opening, which is when it takes the focus.
 * It remembers as the place to go back to whatever has the focus then: a test that moves the focus
 * sooner leaves it with nowhere to return to.
 * @param { Locator } sheet - The detail of a request.
 */
async function sheetOpened(sheet: Locator): Promise<void> {
  await expect(sheet.locator(':focus')).toHaveCount(1);
}

/**
 * Opens a request by its address, which shows its detail over the inbox.
 * @param { Page } page - The page of the test.
 * @param { string } id - The request.
 * @param { string } title - The heading of its detail.
 * @returns { Promise<Locator> } The detail, once it is on screen.
 */
async function openDetail(page: Page, id: string, title: string): Promise<Locator> {
  await page.goto(`${INBOX}/${id}`);
  const sheet = page.getByRole('dialog', { name: title });

  await expect(sheet.getByRole('heading', { level: 2, name: title })).toBeInViewport();

  return sheet;
}

/**
 * Opens the reply dialog from the detail of a request.
 * @param { Locator } sheet - The detail.
 * @param { string } button - The reply button of the detail.
 * @param { string } title - The heading of the dialog.
 * @returns { Promise<Locator> } The dialog.
 */
async function openReply(sheet: Locator, button: string, title: string): Promise<Locator> {
  await sheet.getByRole('button', { name: button, exact: true }).click();
  const dialog = sheet.page().getByRole('dialog', { name: title });

  await expect(dialog.getByRole('textbox', { name: 'Resposta' })).toBeVisible();

  return dialog;
}

/**
 * Discards a pending message from its row, up to the snackbar that offers to undo it.
 * @param { Page } page - The page, on the messages tray.
 * @param { string } name - Who wrote the message.
 * @returns { Promise<Locator> } The snackbar.
 */
async function discardMessage(page: Page, name: string): Promise<Locator> {
  await page.getByRole('button', { name: `Descarta el missatge de ${name}` }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Descarta', exact: true }).click();
  const snackBar = page.locator('eco-admin-undo-snack-bar');

  await expect(snackBar).toContainText('Missatge descartat');

  return snackBar;
}

const signupTitle = `Sol·licitud d'alta — ${REQUESTS.signup['name']}`;
const deletionTitle = `Supressió de compte — ${REQUESTS.deletion['name']}`;
const answeredTitle = `Supressió de compte — ${REQUESTS.deletionAnswered['name']}`;
const messageName = REQUESTS.message['name'] as string;
const spanishName = REQUESTS.messageInSpanish['name'] as string;

test.describe('eco-admin requests', () => {
  test('the pending requests', async ({ page }, testInfo) => {
    await page.goto(INBOX);
    await expect(page.getByRole('heading', { name: 'Supressions RGPD · 4' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Altes i baixes · 2' })).toBeVisible();
    await expect(page.getByRole('listitem').getByText('Resposta enviada')).toBeVisible();
    await expect(page.getByRole('listitem').getByText('Termini superat')).toBeVisible();
    await expect(
      page
        .getByRole('listitem')
        .getByText(/1 comanda en curs/)
        .first()
    ).toBeVisible();

    await auditScreen(page, testInfo);
  });

  test('the pending messages', async ({ page }, testInfo) => {
    await page.goto(`${INBOX}?safata=missatges`);
    const discard = page.getByRole('button', { name: /^Descarta el missatge de/ });

    await expect(discard).toHaveCount(2);
    // The design brief asks 44 px of the «×» of a row, over the 24 px of 2.5.8.
    // What is measured is where a press lands: the box of the button is 40 px, and Material
    // widens what answers with a touch target of its own.
    for (const button of await discard.all()) await expectPressArea(button, 44);

    await auditScreen(page, testInfo);
  });

  for (const [tray, query, names] of [
    ['requests', '?estat=resolts', ['Carla Mir', 'Oriol Sala']],
    ['messages', '?safata=missatges&estat=resolts', ['Anna Prat', 'Publicitat']],
  ] as const) {
    test(`the resolved ${tray}`, async ({ page }, testInfo) => {
      await page.goto(`${INBOX}${query}`);
      for (const name of names) {
        await expect(page.getByRole('link', { name: new RegExp(name) })).toBeVisible();
      }
      await expect(page.getByRole('link', { name: /Obre el detall/ })).toHaveCount(names.length);

      await auditScreen(page, testInfo);
    });
  }

  for (const [kind, request, title] of [
    ['a signup', REQUESTS.signup, signupTitle],
    [
      'a membership termination',
      REQUESTS.termination,
      `Baixa voluntària — ${REQUESTS.termination['name']}`,
    ],
    ['an account deletion', REQUESTS.deletion, deletionTitle],
    ['an answered account deletion', REQUESTS.deletionAnswered, answeredTitle],
    ['a message', REQUESTS.message, messageName],
    ['a resolved message', REQUESTS.messageAnswered, 'Anna Prat'],
  ] as const) {
    test(`the detail of ${kind}`, async ({ page }, testInfo) => {
      await expect(await openDetail(page, request.id, title)).toBeVisible();

      await auditScreen(page, testInfo);
    });
  }

  test('the dialog that dismisses a request', async ({ page }, testInfo) => {
    const sheet = await openDetail(page, REQUESTS.signup.id, signupTitle);

    await sheet.getByRole('button', { name: 'Descarta la sol·licitud' }).click();
    const dialog = page.getByRole('dialog', { name: `Descartar «${signupTitle}»?` });

    await expect(dialog.getByRole('textbox', { name: 'Motiu (opcional)' })).toBeVisible();

    await auditScreen(page, testInfo);
  });

  test('the confirm that discards a message', async ({ page }, testInfo) => {
    await page.goto(`${INBOX}?safata=missatges`);
    await page.getByRole('button', { name: `Descarta el missatge de ${messageName}` }).click();
    await expect(
      page.getByRole('dialog', { name: `Descartar el missatge de ${messageName}?` })
    ).toBeVisible();

    await auditScreen(page, testInfo);
  });

  test('the reply to a message written in another language', async ({ page }, testInfo) => {
    const sheet = await openDetail(page, REQUESTS.messageInSpanish.id, spanishName);
    const dialog = await openReply(sheet, 'Respon', `Respon a ${spanishName}`);

    await expect(dialog.getByText(/castellà/i)).toBeVisible();

    await auditScreen(page, testInfo);
  });

  test('the acknowledgment of a deletion, and its calendar', async ({ page }, testInfo) => {
    const sheet = await openDetail(page, REQUESTS.deletion.id, deletionTitle);
    const dialog = await openReply(
      sheet,
      'Respon al soci',
      `Respon a ${REQUESTS.deletion['name']}`
    );

    await expect(dialog.getByRole('textbox', { name: 'Resposta' })).toHaveValue(/Hem rebut/);

    await auditScreen(page, testInfo);

    await dialog.getByRole('button', { name: 'Obre el calendari' }).click();
    await expect(page.locator('mat-calendar')).toBeVisible();

    // Without the walk with Tab: the calendar is its own trap, over the dialog.
    await expectNothingOffTheSides(page);
    await auditInPlace(page, testInfo, [MONTH_BUTTON_NAME]);
  });

  test('the new date of an answered deletion', async ({ page }, testInfo) => {
    const sheet = await openDetail(page, REQUESTS.deletionAnswered.id, answeredTitle);
    const dialog = await openReply(
      sheet,
      'Respon amb una nova data',
      `Nova data per a ${REQUESTS.deletionAnswered['name']}`
    );

    await expect(
      dialog.getByRole('textbox', { name: 'Nova data prevista de la supressió' })
    ).toBeVisible();

    await auditScreen(page, testInfo);
  });

  test('the alert of a reply that was not sent', async ({ page }, testInfo) => {
    await page.clock.install();
    await refuseReplyMail(page.context());
    const sheet = await openDetail(page, REQUESTS.message.id, messageName);
    const dialog = await openReply(sheet, 'Respon', `Respon a ${messageName}`);

    await dialog.getByRole('textbox', { name: 'Resposta' }).fill('Dilluns a la tarda.');
    await dialog.getByRole('button', { name: 'Envia la resposta' }).click();
    await expect(page.locator('eco-admin-undo-snack-bar')).toBeVisible();
    // The reply goes out when the snackbar closes.
    await page.clock.fastForward(10_000);
    await expect(
      page.getByRole('alertdialog', { name: "No s'ha enviat la resposta" })
    ).toBeVisible();

    await auditScreen(page, testInfo);
  });

  test('the snackbar that offers to undo', async ({ page }, testInfo) => {
    await page.goto(`${INBOX}?safata=missatges`);
    const snackBar = await discardMessage(page, messageName);

    // Under the pointer, the countdown waits.
    await snackBar.hover();
    await expect(snackBar.getByRole('button', { name: 'Desfés' })).toBeVisible();

    await expectNothingOffTheSides(page);
    await auditInPlace(page, testInfo);
  });

  test('the countdown waits for the focus, and Control+Z undoes', async ({ page }) => {
    await page.clock.install();
    await page.goto(`${INBOX}?safata=missatges`);
    const rows = page.getByRole('link', { name: /Obre el detall/ });
    const snackBar = await discardMessage(page, messageName);

    await snackBar.getByRole('button', { name: 'Desfés' }).focus();
    await page.clock.fastForward(30_000);
    await expect(snackBar).toBeVisible();
    await expect(rows).toHaveCount(1);

    await page.keyboard.press('Control+z');

    await expect(snackBar).toHaveCount(0);
    await expect(rows).toHaveCount(2);
  });

  test('a closed dialog gives the focus back', async ({ page }) => {
    await page.goto(INBOX);
    const row = page.getByRole('link', { name: new RegExp(REQUESTS.signup['name'] as string) });
    const sheet = page.getByRole('dialog', { name: signupTitle });

    await row.focus();
    await page.keyboard.press('Enter');
    await sheetOpened(sheet);

    const dismiss = sheet.getByRole('button', { name: 'Descarta la sol·licitud' });
    const dialog = page.getByRole('dialog', { name: `Descartar «${signupTitle}»?` });

    await dismiss.focus();
    await page.keyboard.press('Enter');
    // The dialog takes the focus when it has finished opening; until then Escape reaches the sheet.
    await expect(dialog.getByRole('textbox', { name: 'Motiu (opcional)' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(dismiss).toBeFocused();

    await page.keyboard.press('Escape');
    await expect(sheet).toBeHidden();
    await expect(row).toBeFocused();
  });

  test('a closed reply or confirm gives the focus back', async ({ page }) => {
    const sheet = await openDetail(page, REQUESTS.message.id, messageName);
    const reply = sheet.getByRole('button', { name: 'Respon', exact: true });
    const dialog = page.getByRole('dialog', { name: `Respon a ${messageName}` });

    await reply.focus();
    await page.keyboard.press('Enter');
    await expect(dialog.getByRole('textbox', { name: 'Resposta' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(reply).toBeFocused();

    await page.goto(`${INBOX}?safata=missatges`);
    const discard = page.getByRole('button', { name: `Descarta el missatge de ${messageName}` });

    await discard.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog').locator(':focus')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(discard).toBeFocused();
  });
});
