import { expect, test } from '@playwright/test';
import { controlsAlike, REPEATED_NAME, TOGGLE_WITHOUT_STATE } from './support/controls-alike';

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
