import type { Locator, Page } from '@playwright/test';
import { ADMIN_APP, expect, STORE, test } from './support/test';
import { ADMIN, INVITED_EMAIL } from './support/records';

/**
 * Reads how the focus ring is painted. The styles draw it on `body::after`, around its anchor.
 * @param {Page} page - The page with the focus on a control.
 * @returns {Promise<object>} Whether it shows, its opacity and its contrast with the page.
 */
function readRing(
  page: Page
): Promise<{ isDrawn: boolean; opacity: string; image: string; contrast: number }> {
  return page.evaluate(() => {
    const luminance = (color: string): number => {
      const canvas = new OffscreenCanvas(1, 1).getContext(
        '2d'
      ) as OffscreenCanvasRenderingContext2D;

      canvas.fillStyle = color;
      canvas.fillRect(0, 0, 1, 1);
      const [red, green, blue] = [...canvas.getImageData(0, 0, 1, 1).data].map(channel => {
        const share = channel / 255;

        return share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4;
      });

      return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
    };
    const ring = getComputedStyle(document.body, '::after');
    const probe = document.body.appendChild(document.createElement('div'));

    probe.style.color = 'var(--mat-sys-surface)';
    const [dark, light] = [ring.outlineColor, getComputedStyle(probe).color]
      .map(luminance)
      .sort((one, other) => one - other);

    probe.remove();

    return {
      isDrawn: ring.content === '""' && ring.display === 'block' && ring.outlineStyle === 'solid',
      opacity: ring.opacity,
      image: ring.backgroundImage,
      contrast: (light + 0.05) / (dark + 0.05),
    };
  });
}

// A11Y-046: eco-store painted its background pattern on the same pseudo-element, at 5% opacity.
for (const [app, origin] of [
  ['eco-store', STORE],
  ['eco-admin', ADMIN_APP],
]) {
  test(`${app}: the focus ring can be seen`, async ({ page }) => {
    await page.goto(`${origin}/accedir`);
    await page.locator('button[type="submit"]').press('Enter');
    await expect(page.locator('mat-form-field').first().locator('input')).toBeFocused();

    const ring = await readRing(page);

    expect(ring).toMatchObject({ isDrawn: true, opacity: '1', image: 'none' });
    // WCAG 2.2, 1.4.11: 3:1 for what identifies the state of a control.
    expect(ring.contrast).toBeGreaterThanOrEqual(3);
  });
}

// A11Y-046: the app moves the focus back to the row when the server has answered, after the key.
test.describe('the button of a row, after revoking its invitation', () => {
  test.use({ account: ADMIN, isSignedIn: true });

  for (const { way, choose, bodyClass, anchorName } of [
    {
      way: 'the keyboard',
      choose: (control: Locator) => control.press('Enter'),
      bodyClass: /is-keyboard-active/,
      anchorName: '--focus-element',
    },
    {
      way: 'the pointer',
      choose: (control: Locator) => control.click(),
      bodyClass: /^(?!.*is-keyboard-active)/,
      anchorName: 'none',
    },
  ]) {
    test(`with ${way}`, async ({ page }) => {
      await page.goto(`${ADMIN_APP}/socis/llista-blanca`);
      const button = page.getByRole('button', { name: `Accions per a ${INVITED_EMAIL}` });
      const dialog = page.getByRole('dialog');

      await choose(button);
      await choose(page.getByRole('menuitem', { name: 'Revoca la invitació…' }));
      await choose(dialog.getByRole('button', { name: /^revoca/i }));
      await expect(dialog).toBeHidden();
      await expect(button).toBeFocused();

      await expect(page.locator('body')).toHaveClass(bodyClass);
      await expect(button).toHaveCSS('anchor-name', anchorName);
    });
  }
});

/**
 * Measures how far the focus ring is from the control it goes around, once it has stopped moving.
 * @param {Locator} control - The control with the focus.
 * @returns {Promise<number>} The widest gap between two of their sides, in pixels; the ring of the
 * popover that holds the control counts, since the one of the body stays under it.
 */
function gapToRing(control: Locator): Promise<number> {
  return control.evaluate(element => {
    const painter = element.closest('[popover]') ?? document.body;
    const ring = getComputedStyle(painter, '::after');
    const box = element.getBoundingClientRect();
    const gaps = [
      parseFloat(ring.top) - box.top,
      parseFloat(ring.left) - box.left,
      parseFloat(ring.width) - box.width,
      parseFloat(ring.height) - box.height,
    ].map(Math.abs);

    return ring.display === 'block' ? Math.max(...gaps) : Infinity;
  });
}

// A11Y-046: a menu or a dialog in a popover opens above the page, and the ring stays under it.
test.describe('the focus ring goes around the control', () => {
  test.use({ account: ADMIN, isSignedIn: true });

  test('in a menu and in a dialog', async ({ page }) => {
    await page.goto(`${ADMIN_APP}/socis/llista-blanca`);
    await page.getByRole('button', { name: `Accions per a ${INVITED_EMAIL}` }).press('Enter');
    const option = page.getByRole('menuitem').first();

    await expect(option).toBeFocused();
    await expect.poll(() => gapToRing(option)).toBeLessThan(2);

    await page.getByRole('menuitem', { name: 'Revoca la invitació…' }).press('Enter');
    const cancel = page.getByRole('dialog').getByRole('button', { name: 'Cancel·la' });

    await expect(cancel).toBeFocused();
    await expect.poll(() => gapToRing(cancel)).toBeLessThan(2);
    expect(await page.evaluate(() => getComputedStyle(document.body, '::after').display)).toBe(
      'none'
    );
  });

  test('on a column header that the app focuses after a key', async ({ page }) => {
    await page.goto(`${ADMIN_APP}/socis/llista-blanca`);
    const header = page.locator('.mat-sort-header').locator('visible=true').first();

    await expect(header).toBeVisible();
    await page.keyboard.press('Tab');
    await header
      .locator('.mat-sort-header-container')
      .evaluate(box => (box as HTMLElement).focus());

    await expect(header).toHaveClass(/cdk-program-focused/);
    await expect.poll(() => gapToRing(header)).toBeLessThan(2);
  });
});
