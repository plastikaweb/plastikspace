import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { TRACKER_TAG_COLORS } from '@plastik/tracker/entities';

/* From the disk: Vitest empties every stylesheet that a test imports, `?raw` included. */
const tokens = readFileSync(join(import.meta.dirname, '_tokens.scss'), 'utf8');

type Scheme = 'light' | 'dark';
/** The color on top, the color under it and the least contrast of the two. */
type Pair = readonly [foreground: string, background: string, minimum: number];

/** WCAG 2.2 AA: 1.4.3 for text, 1.4.11 for the edge of a control, the focus ring and a chart mark. */
const TEXT = 4.5;
const GRAPHIC = 3;

const SURFACES = [
  'surface',
  'surface-container-lowest',
  'surface-container-low',
  'surface-container',
  'surface-container-high',
  'surface-container-highest',
];
const TAGS = [...TRACKER_TAG_COLORS, 'none'];
/** The states of the design, and the three more that the shared chip draws. */
const VARIANTS = [
  'neutral',
  'info',
  'success',
  'warning',
  'error',
  'primary',
  'tertiary',
  'inverse',
];

const role = (name: string): string => `--mat-sys-${name}`;
const roles = (foreground: string, background: string, minimum = TEXT): Pair => [
  role(foreground),
  role(background),
  minimum,
];

const CONTAINERS: Pair[] = [
  roles('on-primary', 'primary'),
  roles('on-secondary', 'secondary'),
  roles('on-tertiary', 'tertiary'),
  roles('on-error', 'error'),
  roles('on-primary-container', 'primary-container'),
  roles('on-secondary-container', 'secondary-container'),
  roles('on-tertiary-container', 'tertiary-container'),
  roles('on-error-container', 'error-container'),
  roles('on-primary-fixed', 'primary-fixed'),
  roles('on-primary-fixed-variant', 'primary-fixed'),
  roles('on-primary-fixed', 'primary-fixed-dim'),
  roles('on-secondary-fixed', 'secondary-fixed'),
  roles('on-secondary-fixed-variant', 'secondary-fixed'),
  roles('on-secondary-fixed', 'secondary-fixed-dim'),
  roles('on-tertiary-fixed', 'tertiary-fixed'),
  roles('on-tertiary-fixed-variant', 'tertiary-fixed'),
  roles('on-tertiary-fixed', 'tertiary-fixed-dim'),
  roles('inverse-on-surface', 'inverse-surface'),
  roles('inverse-primary', 'inverse-surface'),
];

const TEXT_ON_SURFACES: Pair[] = [
  ...['on-surface', 'on-surface-variant', 'primary', 'error', 'tertiary', 'secondary'].flatMap(
    text => SURFACES.map(surface => roles(text, surface))
  ),
  roles('primary', 'primary-container'),
  roles('on-surface', 'primary-container'),
  roles('on-surface-variant', 'surface-variant'),
];

const EDGES: Pair[] = [
  ...SURFACES.map(surface => roles('outline', surface, GRAPHIC)),
  roles('primary', 'secondary-container', GRAPHIC),
];

const TAG_COLORS: Pair[] = TAGS.flatMap((tag): Pair[] => [
  [`--tag-${tag}-fg`, `--tag-${tag}-bg`, TEXT],
  ...['surface', 'surface-container-low', 'surface-container'].map((surface): Pair => [
    `--tag-${tag}-mark`,
    role(surface),
    GRAPHIC,
  ]),
]);

const HEAT: Pair[] = [1, 2, 3, 4, 5].map(step => [`--on-heat-${step}`, `--heat-${step}`, TEXT]);

/** What an element with `data-status` paints. */
const STATUS: Pair[] = [
  ['--status-fg', '--status-bg', TEXT],
  ...['surface', 'surface-container-low', 'surface-container-high'].map((surface): Pair => [
    '--status-ink',
    role(surface),
    TEXT,
  ]),
  ['--status-edge', role('surface'), GRAPHIC],
  ['--status-edge', role('surface-container-high'), GRAPHIC],
];

/** What the shared components paint with the steps of a 50-950 scale, some in one theme only. */
const SCALE_STEPS: Record<Scheme, Pair[]> = {
  light: [
    ['--primary-600', '--primary-50', TEXT],
    [role('on-surface'), '--warning-200', TEXT],
    ...SURFACES.flatMap((surface): Pair[] => [
      ['--primary-600', role(surface), TEXT],
      ['--primary-800', role(surface), TEXT],
      ['--neutral-500', role(surface), TEXT],
    ]),
  ],
  dark: [
    ['--primary-200', '--primary-900', TEXT],
    [role('on-surface'), '--warning-800', TEXT],
    ...SURFACES.flatMap((surface): Pair[] => [
      ['--primary-50', role(surface), TEXT],
      ['--neutral-500', role(surface), TEXT],
    ]),
  ],
};

/**
 * @description The custom properties of a block of CSS. A later declaration wins.
 * @param {string} block The CSS to read.
 * @returns {Map<string, string>} The value of each property, as written.
 */
function readProperties(block: string): Map<string, string> {
  return new Map(
    [...block.matchAll(/(--[\w-]+):\s*([^;}]+)/g)].map(([, name, value]) => [name, value.trim()])
  );
}

const statusRules = /\[data-status=['"]?(\w+)['"]?\]\s*\{([^}]*)\}/g;
/** The rules of `data-tag`. The first one, with no color, is for every tag. */
const tagRules = /\[data-tag(?:='(\w+)')?\]\s*\{([^}]*)\}/g;
const pageProperties = readProperties(tokens.replace(statusRules, '').replace(tagRules, ''));
const statusProperties = new Map(
  [...tokens.matchAll(statusRules)].map(([, variant, block]) => [variant, readProperties(block)])
);

const tagProperties = new Map(
  [...tokens.matchAll(tagRules)].map(([, color = 'none', block]) => [color, readProperties(block)])
);

/**
 * @description The hexadecimal color a property has in a theme, through every `var()`.
 * @param {string} name The custom property.
 * @param {Scheme} scheme The theme.
 * @param {string} [variant] The `data-status` of the element, when it has one.
 * @returns {string} The six digits of the color.
 */
function resolveColor(name: string, scheme: Scheme, variant?: string): string {
  const declared =
    (variant && statusProperties.get(variant)?.get(name)) || pageProperties.get(name);
  const reference = declared?.match(/^var\((--[\w-]+)\)$/);

  if (reference) {
    return resolveColor(reference[1], scheme, variant);
  }

  const [light, dark = light] = declared?.match(/#[\da-f]{6}\b/gi) ?? [];

  if (!light) {
    throw new Error(`${name} has no color in the tokens: ${declared}`);
  }

  return scheme === 'light' ? light : dark;
}

/**
 * @description The relative luminance of WCAG 2.
 * @param {string} color A color as `#rrggbb`.
 * @returns {number} From 0, black, to 1, white.
 */
function luminance(color: string): number {
  const [red, green, blue] = [1, 3, 5]
    .map(start => parseInt(color.slice(start, start + 2), 16) / 255)
    .map(channel => (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4));

  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

/**
 * @description The pairs that miss their minimum, with the contrast each one has.
 * @param {Pair[]} pairs The pairs to measure.
 * @param {Scheme} scheme The theme.
 * @param {string} [variant] The `data-status` of the element, when it has one.
 * @returns {string[]} One line for each pair that fails.
 */
function failingPairs(pairs: Pair[], scheme: Scheme, variant?: string): string[] {
  return pairs.flatMap(([foreground, background, minimum]) => {
    const [darker, lighter] = [foreground, background]
      .map(name => luminance(resolveColor(name, scheme, variant)))
      .sort((first, second) => first - second);
    const contrast = (lighter + 0.05) / (darker + 0.05);

    return contrast < minimum
      ? [`${foreground} on ${background}: ${contrast.toFixed(2)}, needs ${minimum}`]
      : [];
  });
}

describe('theme', () => {
  describe.each<Scheme>(['light', 'dark'])('in %s', scheme => {
    it.each([
      ['text on its container', CONTAINERS],
      ['text on the surfaces', TEXT_ON_SURFACES],
      ['edges, focus and selection', EDGES],
      ['tags', TAG_COLORS],
      ['heat', HEAT],
      ['steps of a scale in shared components', SCALE_STEPS[scheme]],
    ])('should reach the AA contrast: %s', (_, pairs) => {
      expect(failingPairs(pairs, scheme)).toEqual([]);
    });

    it.each(VARIANTS)('should reach the AA contrast: data-status="%s"', variant => {
      expect(statusProperties.has(variant)).toBe(true);
      expect(failingPairs(STATUS, scheme, variant)).toEqual([]);
    });
  });

  it.each(TAGS)('should give an element its three colors: data-tag="%s"', color => {
    const painted = tagProperties.get(color);

    expect(['mark', 'bg', 'fg'].map(part => painted?.get(`--tag-${part}`))).toEqual(
      ['mark', 'bg', 'fg'].map(part => `var(--tag-${color}-${part})`)
    );
  });
});
