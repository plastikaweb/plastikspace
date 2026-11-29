import type { SharedChipType } from '@plastik/shared/entities';

import { ADMIN_APP, expect, STORE, test } from './support/test';

/** One text on one fill, as the page paints them. */
interface Sample {
  variant: string;
  /** What the text stands on: the fill of its own pair, or a surface of the app. */
  on: string;
  fill: string;
  text: string;
  /** The contrast of the text on the fill, WCAG 2.x. */
  contrast: number;
  /** False when the fill or the text lets through what is under it. */
  isOpaque: boolean;
  /** False when a property the sample reads is empty on the element: nothing binds it. */
  isBound: boolean;
}

const SCREENS = [
  { app: 'eco-store', url: `${STORE}/botiga` },
  { app: 'eco-admin', url: `${ADMIN_APP}/accedir` },
];

/**
 * The floor: every type a component can carry. It is a copy of `SHARED_CHIP_TYPES` and not the
 * constant: importing the value would load its library, and Angular with it, into every worker
 * of the suite. The type check rejects a name here that is no type, and at run time a type
 * listed here whose rule is gone fails the test. A type this list misses is still measured (the
 * variants are read from the page), and the unit spec of eco-admin fails if nothing binds it.
 */
const TYPES = [
  'neutral',
  'info',
  'success',
  'warning',
  'error',
  'inverse',
  'primary',
  'tertiary',
] as const satisfies readonly SharedChipType[];

/**
 * The surfaces a variant may show on as text alone, with no fill of its own under it
 * (`--status-ink`): the Material roles from the page to the panel of a list.
 */
const SURFACES = [
  'surface',
  'surface-container-lowest',
  'surface-container-low',
  'surface-container',
  'surface-container-high',
];

/**
 * The status binding of the eco token source (`libs/eco/styles`), on the stylesheets each app
 * ships: every variant it binds gives a fill that is opaque and a text that reads on it (1.4.3),
 * and a text that reads on the surfaces when it shows with no fill, in the color scheme of the
 * project and with the system asking for more contrast. A chip, a banner, a notification and an
 * option of a list all paint with them, so one check here covers the color of a state wherever
 * it shows.
 *
 * The variants are read from the page, so a new one is checked with no change here; the unit
 * spec of eco-admin (`status-binding.spec.ts`) checks that the binding covers every type a
 * component accepts.
 */
test.describe('the status binding', () => {
  for (const { app, url } of SCREENS) {
    for (const contrast of ['no-preference', 'more'] as const) {
      test(`${app}, contrast ${contrast}: every bound variant reads on its fill and on a surface`, async ({
        page,
      }) => {
        await page.emulateMedia({ contrast });
        await page.goto(url);
        await expect(page.getByRole('heading').first()).toBeVisible();

        const samples = await page.evaluate(paintEveryVariant, SURFACES);

        expect([...new Set(samples.map(sample => sample.variant))]).toEqual(
          expect.arrayContaining([...TYPES])
        );
        expect(unreadable(samples), 'variants that do not read').toEqual([]);
      });
    }
  }
});

/**
 * Lists the samples that fail.
 * @param { Sample[] } samples - The variants, as the page painted them.
 * @returns { string[] } One line for each failure.
 */
function unreadable(samples: Sample[]): string[] {
  return samples
    .filter(sample => !sample.isBound || !sample.isOpaque || !(sample.contrast >= 4.5))
    .map(
      ({ variant, on, fill, text, contrast, isOpaque, isBound }) =>
        `${variant} on ${on}: ${text} on ${fill}, contrast ${contrast.toFixed(2)}:1` +
        `${isOpaque ? '' : ', not opaque'}${isBound ? '' : ', not bound'}`
    );
}

/**
 * Paints every variant the stylesheets bind and measures it; it runs in the page. Each variant
 * is painted twice: with its pair, through the three utilities the components use, and as text
 * alone (`--status-ink`) on each surface.
 * @param { string[] } surfaces - The Material surface roles to stand the text on.
 * @returns { Sample[] } The fill and the text of each sample.
 */
function paintEveryVariant(surfaces: string[]): Sample[] {
  const variants = new Set<string>();
  const collect = (rules: CSSRuleList): void => {
    for (const rule of Array.from(rules)) {
      const selector = (rule as CSSStyleRule).selectorText ?? '';

      // Every variant a selector names, wherever it stands: a rule of the binding that a build
      // merged with another or scoped still gives a sample, which then has to be bound.
      for (const [, variant] of selector.matchAll(/\[data-status=["']?([\w-]+)["']?\]/g)) {
        variants.add(variant);
      }
      if ('cssRules' in rule) collect((rule as CSSGroupingRule).cssRules);
    }
  };

  for (const sheet of Array.from(document.styleSheets)) {
    try {
      collect(sheet.cssRules);
    } catch {
      // A stylesheet from another origin (the icon font) cannot be read, and binds nothing.
    }
  }

  const channels = (color: string): number[] => (color.match(/[\d.]+/g) ?? []).map(Number);
  const luminance = (color: string): number => {
    const [red, green, blue] = channels(color).map(channel => {
      const share = channel / 255;

      return share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4;
    });

    // A color the browser does not give as rgb() is not measured: the sample then fails.
    return color.startsWith('rgb') ? 0.2126 * red + 0.7152 * green + 0.0722 * blue : NaN;
  };
  const isSolid = (color: string): boolean => (channels(color)[3] ?? 1) === 1;
  const board = document.body.appendChild(document.createElement('div'));
  const measure = (
    variant: string,
    on: string,
    fill: string,
    element: HTMLElement,
    properties: string[]
  ): Sample => {
    const style = getComputedStyle(element);
    const [lighter, darker] = [luminance(fill), luminance(style.color)].sort(
      (first, second) => second - first
    );

    return {
      variant,
      on,
      fill,
      text: style.color,
      contrast: (lighter + 0.05) / (darker + 0.05),
      isOpaque: isSolid(fill) && isSolid(style.color),
      isBound: properties.every(name => style.getPropertyValue(name).trim()),
    };
  };

  return [...variants].sort().flatMap(variant => {
    const chip = board.appendChild(document.createElement('span'));

    chip.dataset['status'] = variant;
    chip.className = 'bg-status-bg text-status-fg border border-status-edge';
    chip.textContent = variant;

    const pair = measure(variant, 'its fill', getComputedStyle(chip).backgroundColor, chip, [
      '--status-bg',
      '--status-fg',
    ]);

    return [
      pair,
      ...surfaces.map(surface => {
        const sheet = board.appendChild(document.createElement('div'));
        const text = sheet.appendChild(document.createElement('span'));

        sheet.style.backgroundColor = `var(--mat-sys-${surface})`;
        text.dataset['status'] = variant;
        text.style.color = 'var(--status-ink)';
        text.textContent = variant;

        return measure(variant, surface, getComputedStyle(sheet).backgroundColor, text, [
          '--status-ink',
        ]);
      }),
    ];
  });
}
