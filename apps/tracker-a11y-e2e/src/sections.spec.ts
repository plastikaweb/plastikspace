import { TRACKER_URLS } from '@plastik/tracker/entities';
import { auditScreen, expect, test } from './support/test';

test.use({ isSignedIn: true });

test('the page is painted in the theme of the project', async ({ page }, testInfo) => {
  await page.goto(TRACKER_URLS.settings);
  await expect(page.getByRole('heading', { name: 'Tema' })).toBeVisible();

  // Otherwise the dark projects would audit the light theme again. The color can be in any
  // notation, so the browser paints it and the pixel is read.
  const brightness = await page.evaluate(() => {
    const canvas = document.createElement('canvas').getContext('2d') as CanvasRenderingContext2D;

    canvas.fillStyle = getComputedStyle(document.body).backgroundColor;
    canvas.fillRect(0, 0, 1, 1);
    const [red, green, blue, alpha] = canvas.getImageData(0, 0, 1, 1).data;

    return alpha === 255 ? (red + green + blue) / 3 / 255 : null;
  });

  expect(brightness, 'the background of the page is opaque').not.toBeNull();
  expect(Number(brightness) < 0.5).toBe(testInfo.project.use.colorScheme === 'dark');
});

for (const [path, heading] of [
  [TRACKER_URLS.more, 'Més'],
  [TRACKER_URLS.settings, 'Ajustos'],
]) {
  test(`«${heading}»`, async ({ page }, testInfo) => {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();

    await auditScreen(page, testInfo);
  });
}

test('a screen that could not be opened', async ({ page }, testInfo) => {
  await page.goto(TRACKER_URLS.expenses);
  await expect(page.getByRole('heading', { level: 1, name: 'Despeses' })).toBeVisible();
  // The files of a section are asked for when it opens.
  await page.route('**/*.js', route => route.abort());
  await page.evaluate(url => {
    history.pushState(null, '', url);
    dispatchEvent(new PopStateEvent('popstate'));
  }, TRACKER_URLS.settings);
  await expect(
    page.getByRole('heading', { name: "No s'ha pogut obrir la pantalla" })
  ).toBeVisible();

  await auditScreen(page, testInfo);
});

// A11Y-046: the focus goes to the main content, which has no ring, and the one of the link must not
// grow to the edges of the window on its way out.
test('no focus ring is left after opening a screen with the keyboard', async ({ page }) => {
  await page.goto(TRACKER_URLS.more);
  const link = page.getByRole('link', { name: 'Despeses' }).locator('visible=true').first();

  await link.press('Enter');
  await expect(page.getByRole('heading', { level: 1, name: 'Despeses' })).toBeVisible();
  await expect(page.getByRole('main')).toBeFocused();

  await expect(page.locator('body')).toHaveClass(/is-keyboard-active/);
  expect(await page.evaluate(() => getComputedStyle(document.body, '::after').display)).toBe(
    'none'
  );
});
