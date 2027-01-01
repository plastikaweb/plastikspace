import AxeBuilder from '@axe-core/playwright';
import { expect, type Locator, type Page, type TestInfo } from '@playwright/test';
import { expectControlsTellApart, OWN_RULES } from './controls-alike';

/** WCAG 2.2 AA as axe tags it: every A and AA rule up to 2.2. */
export const WCAG_22_AA = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

/**
 * A violation the suite knows about and lets pass until its task fixes it.
 * It names the rule and the nodes, never a whole rule on a whole page.
 */
export interface KnownViolation {
  /** The axe rule id, or one of the suite's own (`OWN_RULES` in `controls-alike.ts`). */
  rule: string;
  /** Matched against each failing node's selector and opening tag. */
  target: RegExp;
  /** The criterion, what fails, and the task that fixes it. */
  reason: string;
}

/**
 * The audit every screen gets.
 * Axe with the WCAG 2.2 AA rules, the controls told apart, the icons drawn whole and, in the light
 * projects, the 2.4.11 walk with Tab: where focus lands does not depend on the color scheme.
 * @param { Page } page - The page, in the state the user sees it.
 * @param { TestInfo } testInfo - The running test.
 * @param { KnownViolation[] } known - The violations that may stay for now.
 */
export async function audit(
  page: Page,
  testInfo: TestInfo,
  known: KnownViolation[] = []
): Promise<void> {
  await auditInPlace(page, testInfo, known);

  if (testInfo.project.use.colorScheme !== 'dark') await expectFocusNotObscured(page);
}

/**
 * The audit of a state that a key press would end, such as an open menu, which closes on Tab.
 * Axe with the WCAG 2.2 AA rules, the controls told apart and the icons drawn whole, without the
 * walk with Tab.
 * @param { Page } page - The page, in the state the user sees it.
 * @param { TestInfo } testInfo - The running test.
 * @param { KnownViolation[] } known - The violations that may stay for now.
 */
export async function auditInPlace(
  page: Page,
  testInfo: TestInfo,
  known: KnownViolation[] = []
): Promise<void> {
  await loadingOverlayGone(page);
  await animationsDone(page);
  await expectNoAxeViolations(
    page,
    testInfo,
    known.filter(entry => !OWN_RULES.includes(entry.rule))
  );
  await expectControlsTellApart(page, testInfo, known);
  await expectIconsDrawnWhole(page);
}

/**
 * Waits for the loading overlay of eco-store to leave the page.
 * It fades out for 200 ms over content that is already visible, and axe reads its text half
 * transparent: a fast machine gets there first (META-54). An app without it waits for nothing.
 * @param { Page } page - The page to wait on.
 */
async function loadingOverlayGone(page: Page): Promise<void> {
  await expect(page.locator('plastik-shared-activity-ui-overlay')).toHaveCount(0);
}

/**
 * Waits for the animations that are running to end, such as a dialog that fades in.
 * axe reads the colors of a half transparent dialog as a contrast failure. A spinner or a pulsing
 * skeleton never ends, and is not waited for.
 * @param { Page } page - The page to wait on.
 */
export async function animationsDone(page: Page): Promise<void> {
  await page.evaluate(() =>
    Promise.allSettled(
      document
        .getAnimations()
        .filter(
          animation =>
            animation.playState === 'running' &&
            animation.effect?.getComputedTiming().endTime !== Infinity
        )
        .map(animation => animation.finished)
    )
  );
}

/**
 * Fails when something on screen reaches past either side of the window.
 * There it cannot be read at 320 px (1.4.10, which axe does not check).
 * Two Material boxes reach past on purpose and are left out: the tabs of a header, which scrolls
 * them with its arrows, and the label inside the outline of a field, which is cut with an ellipsis.
 * Neither is what is only there for a screen reader.
 * @param { Page } page - The page, in the state the user sees it.
 */
export async function expectNothingOffTheSides(page: Page): Promise<void> {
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
 * Runs axe and fails on any violation that `known` does not list.
 * Attaches the full result to the report either way, and annotates each known violation as
 * found or not found.
 * @param { Page } page - The page, in the state the user sees it.
 * @param { TestInfo } testInfo - The running test, for the attachment and the annotations.
 * @param { KnownViolation[] } known - The violations that may stay for now.
 */
async function expectNoAxeViolations(
  page: Page,
  testInfo: TestInfo,
  known: KnownViolation[]
): Promise<void> {
  await iconFontLoaded(page);
  const results = await new AxeBuilder({ page }).withTags(WCAG_22_AA).analyze();
  const unexpected: string[] = [];
  const matched = new Set<KnownViolation>();

  for (const violation of results.violations) {
    for (const node of violation.nodes) {
      const target = node.target.join(' ');
      const allowed = known.find(
        entry => entry.rule === violation.id && entry.target.test(`${target} ${node.html}`)
      );

      if (allowed) {
        matched.add(allowed);
      } else {
        unexpected.push(
          `${violation.id} (${violation.impact}): ${target}\n    ${node.failureSummary}`
        );
      }
    }
  }

  for (const entry of known) {
    testInfo.annotations.push({
      type: matched.has(entry) ? 'known violation' : 'known violation not found',
      description: `${entry.rule} ${entry.target}: ${entry.reason}`,
    });
  }
  await testInfo.attach('axe-violations.json', {
    body: JSON.stringify(results.violations, null, 1),
    contentType: 'application/json',
  });

  expect(
    unexpected,
    `axe found ${unexpected.length} violation(s):\n${unexpected.join('\n')}`
  ).toEqual([]);
}

/**
 * Waits for Material Symbols.
 * Until it loads, an icon is the plain word of its ligature («favorite»), and axe reads that
 * word as the button's visible text. `document.fonts.ready` is not enough: it also resolves when
 * the font failed to load.
 * @param { Page } page - The page to wait on.
 */
async function iconFontLoaded(page: Page): Promise<void> {
  await page
    .waitForFunction(
      () => {
        let isLoaded = false;

        document.fonts.forEach(face => {
          if (face.family.replace(/["']/g, '') === 'Material Symbols Outlined') {
            isLoaded ||= face.status === 'loaded';
          }
        });

        return isLoaded;
      },
      undefined,
      { timeout: 15_000 }
    )
    .catch(() => {
      throw new Error('Material Symbols did not load from /fonts/material-symbols of the app.');
    });
}

/**
 * Fails when a font icon on screen has a line taller than its own box.
 * `mat-icon` hides what overflows it, so such an icon is drawn low and cut at the foot. It happens
 * where the icon lacks the class of its font set (`MAT_ICON_DEFAULT_OPTIONS` not provided there)
 * and inherits the line height of the text around it (0.7d).
 * @param { Page } page - The page, in the state the user sees it.
 */
async function expectIconsDrawnWhole(page: Page): Promise<void> {
  const cut = await page.evaluate(() =>
    Array.from(document.querySelectorAll<HTMLElement>('mat-icon'))
      .filter(icon => icon.getClientRects().length > 0 && !icon.querySelector('svg'))
      .map(icon => {
        const style = getComputedStyle(icon);
        const fontSize = parseFloat(style.fontSize);
        // `normal` has no pixel value: about 1.2 times the font size.
        const lineHeight =
          style.lineHeight === 'normal' ? fontSize * 1.2 : parseFloat(style.lineHeight);

        return lineHeight > icon.clientHeight + 0.5
          ? `«${icon.textContent?.trim()}» .${Array.from(icon.classList).join('.')}: ` +
              `a ${lineHeight}px line in a ${icon.clientHeight}px box`
          : '';
      })
      .filter(Boolean)
  );

  expect(cut, `icons drawn low and cut by their box:\n${cut.join('\n')}`).toEqual([]);
}

/**
 * Checks 2.4.11 Focus Not Obscured (Minimum) by tabbing through the page.
 * Fails when a focused element is wholly covered by fixed or sticky content it does not belong
 * to (a bar, a sheet, a toast), or ends up outside the viewport.
 * @param { Page } page - The page, with nothing focused yet.
 * @param { number } stops - How many Tab presses to check.
 */
async function expectFocusNotObscured(page: Page, stops = 40): Promise<void> {
  const hidden: string[] = [];

  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());

  for (let stop = 1; stop <= stops; stop++) {
    await page.keyboard.press('Tab');
    await scrollSettled(page);
    const verdict = await page.evaluate(focusVerdict);

    if (verdict === 'end') break;
    if (verdict !== 'visible') hidden.push(`Tab ${stop}: ${verdict}`);
  }

  expect(hidden, `focus hidden at:\n${hidden.join('\n')}`).toEqual([]);
}

/**
 * Waits until the page stops scrolling.
 * The storefront scrolls smoothly, so the scroll that brings a focused element into view takes a
 * few frames: read before it ends, an element at the far end of a long page is still outside.
 * @param { Page } page - The page that may be scrolling.
 */
async function scrollSettled(page: Page): Promise<void> {
  await page.evaluate(
    () =>
      new Promise<void>(resolve => {
        const STILL_FRAMES = 3;
        const MAX_FRAMES = 120;
        let last = window.scrollY;
        let still = 0;
        let frames = 0;
        const check = (): void => {
          still = window.scrollY === last ? still + 1 : 0;
          last = window.scrollY;
          frames += 1;

          if (still >= STILL_FRAMES || frames >= MAX_FRAMES) resolve();
          else requestAnimationFrame(check);
        };

        requestAnimationFrame(check);
      })
  );
}

/**
 * Says where the focused element stands; it runs in the page.
 * @returns { string } `end` past the last element, `visible`, or what hides the element.
 */
function focusVerdict(): string {
  const element = document.activeElement;

  if (!element || element === document.body) return 'end';

  const rect = element.getBoundingClientRect();
  const label = (element.getAttribute('aria-label') ?? element.textContent ?? '').trim();
  const name = `${element.tagName.toLowerCase()}${element.id ? `#${element.id}` : ''} «${label.slice(0, 40)}»`;

  if (rect.width === 0 && rect.height === 0) return 'visible';

  const inset = 2;
  const left = Math.max(rect.left + inset, 0);
  const right = Math.min(rect.right - inset, window.innerWidth - 1);
  const top = Math.max(rect.top + inset, 0);
  const bottom = Math.min(rect.bottom - inset, window.innerHeight - 1);

  if (left > right || top > bottom) return `${name} is outside the viewport`;

  const points = [
    [(left + right) / 2, (top + bottom) / 2],
    [left, top],
    [right, top],
    [left, bottom],
    [right, bottom],
  ];
  const coveringLayer = (x: number, y: number): Element | null => {
    let candidate = document.elementFromPoint(x, y);

    if (!candidate || element.contains(candidate) || candidate.contains(element)) return null;

    while (candidate && candidate !== document.body) {
      const { position } = getComputedStyle(candidate);

      if (position === 'fixed' || position === 'sticky') {
        return candidate.contains(element) ? null : candidate;
      }
      candidate = candidate.parentElement;
    }

    return null;
  };
  const layers = points.map(([x, y]) => coveringLayer(x, y));

  if (layers.every(Boolean)) {
    const layer = layers[0] as Element;
    const classes = Array.from(layer.classList).slice(0, 2).join('.');

    return `${name} is covered by ${layer.tagName.toLowerCase()}.${classes}`;
  }

  return 'visible';
}

/**
 * Checks 3.3.8 Accessible Authentication (Minimum) on a credentials form.
 * A password manager can fill the fields (their `autocomplete` tokens), and pasting into them is
 * not blocked.
 * @param { Locator } email - The email field.
 * @param { Locator } password - The password field.
 * @param { string } passwordToken - `current-password` to sign in, `new-password` to set one.
 */
export async function expectCredentialsCanBeFilled(
  email: Locator,
  password: Locator,
  passwordToken: 'current-password' | 'new-password' = 'current-password'
): Promise<void> {
  await expect(email).toHaveAttribute('autocomplete', 'email');
  await expect(password).toHaveAttribute('autocomplete', passwordToken);

  for (const field of [email, password]) await expectPasteAllowed(field);
}

/**
 * Checks 3.3.8 Accessible Authentication (Minimum) on the field of an emailed code.
 * Copying a code by hand is a cognitive test unless the browser or a paste can enter it: the field
 * says it takes a one-time code, asks for the numeric keyboard, and does not block pasting.
 * @param { Locator } code - The code field.
 */
export async function expectCodeCanBeFilled(code: Locator): Promise<void> {
  await expect(code).toHaveAttribute('autocomplete', 'one-time-code');
  await expect(code).toHaveAttribute('inputmode', 'numeric');
  await expectPasteAllowed(code);
}

/**
 * Fails when `field` cancels a paste.
 * @param { Locator } field - A field of a sign-in form.
 */
async function expectPasteAllowed(field: Locator): Promise<void> {
  const isPasteBlocked = await field.evaluate(input => {
    const clipboardData = new DataTransfer();

    clipboardData.setData('text/plain', 'pasted');
    const paste = new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData });

    input.dispatchEvent(paste);

    return paste.defaultPrevented;
  });

  expect(isPasteBlocked, 'pasting into a sign-in field is blocked').toBe(false);
}
