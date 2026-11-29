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
  /** The color an icon takes inside the sample. */
  icon: string;
}

/** What the page painted. */
interface Painted {
  samples: Sample[];
  /** The color of an icon that stands in no variant, where the icons were given one. */
  strayIcon: string;
}

/** The close button of a notification, as the page paints it. */
interface CloseMark {
  /** The image the toast library draws on a close button that stands in no notification. */
  strayImage: string;
  /** The image the library still draws in a notification. */
  image: string;
  /** The color of the mark the notification draws in its place. */
  mark: string;
  /** The opacity of the button. */
  opacity: string;
  /** The color of the text of the notification. */
  text: string;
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
 * The color the samples' surroundings give their icons, as the header and the footer of the store
 * do: an icon in a variant must not take it.
 */
const ICON_COLOR_AROUND = 'rgb(1, 2, 3)';

/**
 * The color of the text around the samples. A sample that shows in it was painted by no utility:
 * one that the Tailwind theme stopped naming leaves the text as it was.
 */
const TEXT_COLOR_AROUND = 'rgb(4, 5, 6)';

/**
 * The status binding of the eco token source (`libs/eco/styles`), on the stylesheets each app
 * ships: every variant it binds gives a fill that is opaque and a text that reads on it (1.4.3),
 * and a text that reads on the surfaces when it shows with no fill, in the color scheme of the
 * project and with the system asking for more contrast; an icon in either takes the color of
 * the text, whatever color the icons around it have. A chip, a banner, a notification and an
 * option of a list all paint with them, so one check here covers the color of a state wherever
 * it shows. The close button of a notification has a test of its own: the toast library draws
 * its mark, and a rule of the app replaces it.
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
        // The styles of the icons reach the page with the first icon it renders.
        await expect(page.locator('mat-icon').first()).toBeAttached();

        const { samples, strayIcon } = await page.evaluate(paintEveryVariant, {
          surfaces: SURFACES,
          iconColorAround: ICON_COLOR_AROUND,
          textColorAround: TEXT_COLOR_AROUND,
        });

        expect([...new Set(samples.map(sample => sample.variant))]).toEqual(
          expect.arrayContaining([...TYPES])
        );
        // Outside a variant an icon takes the color it is given: Angular Material still reads
        // the property the binding sets, so the samples below do measure the binding.
        expect(strayIcon, 'an icon outside every variant').toBe(ICON_COLOR_AROUND);
        expect(unreadable(samples), 'variants that do not read').toEqual([]);
      });
    }

    test(`${app}: the close mark of a notification takes the color of its text`, async ({
      page,
    }) => {
      await page.goto(url);
      await expect(page.getByRole('heading').first()).toBeVisible();

      const { strayImage, image, mark, opacity, text } = await page.evaluate(paintCloseMark);

      // Outside a notification the library still draws its own mark on this class, through the
      // property the rule of the app empties: the three checks below do measure that rule.
      expect(strayImage, 'the mark of the library, outside a notification').toContain('url(');
      expect(image, 'the mark of the library, in a notification').toBe('none');
      expect(opacity, 'the opacity of the close button').toBe('1');
      expect(mark, 'the mark the notification draws').toBe(text);
    });
  }
});

/**
 * Lists the samples that fail.
 * @param { Sample[] } samples - The variants, as the page painted them.
 * @returns { string[] } One line for each failure.
 */
function unreadable(samples: Sample[]): string[] {
  return samples
    .filter(
      sample =>
        !sample.isBound ||
        !sample.isOpaque ||
        !(sample.contrast >= 4.5) ||
        sample.icon !== sample.text ||
        sample.text === TEXT_COLOR_AROUND
    )
    .map(
      ({ variant, on, fill, text, contrast, isOpaque, isBound, icon }) =>
        `${variant} on ${on}: ${text} on ${fill}, contrast ${contrast.toFixed(2)}:1` +
        `${isOpaque ? '' : ', not opaque'}${isBound ? '' : ', not bound'}` +
        `${icon === text ? '' : `, its icon is ${icon}`}` +
        `${text === TEXT_COLOR_AROUND ? ', no utility gives its text a color' : ''}`
    );
}

/**
 * Paints every variant the stylesheets bind and measures it; it runs in the page. Each variant
 * is painted twice: with its pair, through the three utilities the components use, and as text
 * alone, through the utility of the ink, on each surface. Each sample holds an icon, and the text
 * and the icons around the samples are given colors of their own.
 * @param { object } options - What to paint with.
 * @param { string[] } options.surfaces - The Material surface roles to stand the text on.
 * @param { string } options.iconColorAround - The color the icons around the samples get.
 * @param { string } options.textColorAround - The color the text around the samples gets.
 * @returns { Painted } The fill, the text and the icon of each sample, and an icon outside them.
 */
function paintEveryVariant({
  surfaces,
  iconColorAround,
  textColorAround,
}: {
  surfaces: string[];
  iconColorAround: string;
  textColorAround: string;
}): Painted {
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

  board.style.color = textColorAround;
  board.style.setProperty('--mat-icon-color', iconColorAround);
  // An icon with the classes Angular Material gives one, so that a rule keyed on them applies.
  const iconColorIn = (parent: HTMLElement): string => {
    const icon = parent.appendChild(document.createElement('mat-icon'));

    icon.className = 'mat-icon mat-icon-no-color';

    return getComputedStyle(icon).color;
  };
  const strayIcon = iconColorIn(board);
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
      icon: iconColorIn(element),
    };
  };
  const samples = [...variants].sort().flatMap(variant => {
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
        text.className = 'text-status-ink';
        text.textContent = variant;

        return measure(variant, surface, getComputedStyle(sheet).backgroundColor, text, [
          '--status-ink',
        ]);
      }),
    ];
  });

  return { samples, strayIcon };
}

/**
 * Paints the close button of a notification; it runs in the page. One button stands in a
 * notification that carries a variant and one outside any, each with the classes the toast
 * library gives it.
 * @returns { CloseMark } What the library and the rule of the app draw on each.
 */
function paintCloseMark(): CloseMark {
  const board = document.body.appendChild(document.createElement('div'));
  const stray = board.appendChild(document.createElement('button'));
  const toast = board.appendChild(document.createElement('div'));
  const button = toast.appendChild(document.createElement('button'));

  stray.className = 'hot-toast-close-btn';
  button.className = 'hot-toast-close-btn';
  toast.className = 'hot-toast-bar-base';
  toast.dataset['status'] = 'info';

  return {
    strayImage: getComputedStyle(stray).backgroundImage,
    image: getComputedStyle(button).backgroundImage,
    mark: getComputedStyle(button, '::before').backgroundColor,
    opacity: getComputedStyle(button).opacity,
    text: getComputedStyle(toast).color,
  };
}
