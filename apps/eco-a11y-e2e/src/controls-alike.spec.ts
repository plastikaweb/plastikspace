import { expect, test } from '@playwright/test';
import {
  controlsAlike,
  REPEATED_NAME,
  TOGGLE_WITHOUT_STATE,
} from '@plastik/shared/util/a11y-audit';

/**
 * The check of controls a screen reader user cannot tell apart (META-66) can fail. No screen the
 * suite visits draws the shared table's expand column, so these pages copy its markup from before
 * and after A11Y-012 (`shared-table-ui.component.html`, commit 09158511b).
 */

/**
 * The expand column of the shared table, three rows.
 * @param { (name: string) => string } button - The opening tag of each row's expand button.
 * @returns { string } The page.
 */
function table(button: (name: string) => string): string {
  const rows = ['Laia Vidal', 'Pau Ferrer', 'Jordi Bosch']
    .map(
      name => `
        <mat-row role="row">
          <mat-cell role="cell">${button(name)}<mat-icon>keyboard_arrow_down</mat-icon></button></mat-cell>
          <mat-cell role="cell">${name}</mat-cell>
        </mat-row>`
    )
    .join('');

  return `<main><mat-table role="table" aria-label="Socis">${rows}</mat-table></main>`;
}

test('the expand buttons of the shared table before A11Y-012 fail both rules', async ({ page }) => {
  await page.setContent(table(() => '<button type="button" aria-label="expand row">'));

  const findings = await controlsAlike(page);

  expect(findings.filter(finding => finding.rule === REPEATED_NAME)).toHaveLength(3);
  expect(findings.filter(finding => finding.rule === TOGGLE_WITHOUT_STATE)).toHaveLength(3);
});

test('the expand buttons of the shared table after A11Y-012 pass', async ({ page }) => {
  await page.setContent(
    table(
      name =>
        `<button type="button" aria-expanded="false" aria-label="Mostra els detalls de ${name}">`
    )
  );

  expect(await controlsAlike(page)).toEqual([]);
});

test('links to one place, and one name in two parts of the page, pass', async ({ page }) => {
  await page.setContent(`
    <header><button type="button">Tanca</button></header>
    <main>
      <ul>
        <li><a href="/botiga">Botiga</a></li>
        <li><a href="/botiga">Botiga</a></li>
      </ul>
    </main>
    <footer><button type="button">Tanca</button></footer>`);

  expect(await controlsAlike(page)).toEqual([]);
});

test('menu triggers, pressed buttons and controls side by side pass', async ({ page }) => {
  await page.setContent(`
    <ul>
      <li><button type="button" aria-haspopup="menu" aria-controls="menu-1">Accions</button></li>
      <li><button type="button" aria-pressed="false" aria-controls="list">Només actius</button></li>
    </ul>
    <div><button type="button">Desa</button><button type="button">Desa</button></div>`);

  expect(await controlsAlike(page)).toEqual([]);
});

test('a role=button pair in a list fails, and counts only the set', async ({ page }) => {
  await page.setContent(`
    <header><div role="button" tabindex="0">Elimina</div></header>
    <ul>
      <li><div role="button" tabindex="0">Elimina</div></li>
      <li><div role="button" tabindex="0">Elimina</div></li>
    </ul>`);

  const findings = await controlsAlike(page);

  expect(findings.map(finding => finding.rule)).toEqual([REPEATED_NAME, REPEATED_NAME]);
  expect(findings[0].detail).toBe('2 buttons named «Elimina» in items of one set');
});
