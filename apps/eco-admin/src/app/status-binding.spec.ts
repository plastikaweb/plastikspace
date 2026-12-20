import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { STATUS_VARIANTS } from '@plastik/core/entities';
import { SHARED_CHIP_TYPES } from '@plastik/shared/entities';

const TOKEN_SOURCE = 'libs/eco/styles/src/_eco_tokens.css';

/** The variants whose pair is a token of the design system, named after them. */
const PAIRED = [...STATUS_VARIANTS, 'inverse'] as const;

/**
 * What every variant gets unless its own rule says otherwise. The last one is not a status
 * property: it is the one Angular Material reads for the color of a `mat-icon`, set so that an
 * icon in an element that carries a variant takes the color of its text.
 */
const BASE = {
  '--status-edge': 'transparent',
  '--status-ink': 'var(--status-fg)',
  '--mat-icon-color': 'currentColor',
};

/** What every variant gets instead when the system asks for more contrast. */
const MORE_CONTRAST = { '--status-ink': 'var(--mat-sys-on-surface)' };

/** The three rules that are not just the pair named after the variant. */
const SPECIAL: Record<string, Record<string, string>> = {
  inverse: {
    '--status-bg': 'var(--status-inverse-bg)',
    '--status-fg': 'var(--status-inverse-fg)',
    // Its light text only reads on its own dark fill.
    '--status-ink': 'var(--mat-sys-on-surface)',
  },
  primary: {
    '--status-bg': 'var(--mat-sys-primary-container)',
    '--status-fg': 'var(--mat-sys-on-primary-container)',
  },
  tertiary: {
    '--status-bg': 'var(--mat-sys-tertiary-container)',
    '--status-fg': 'var(--mat-sys-on-tertiary-container)',
    '--status-edge': 'var(--mat-sys-tertiary)',
  },
};

/**
 * Reads the eco token source, walking up from the test's working directory to the checkout.
 * @returns {string} The stylesheet, with its comments taken out.
 */
function tokenSource(): string {
  let dir = process.cwd();

  while (!existsSync(join(dir, TOKEN_SOURCE)) && dirname(dir) !== dir) dir = dirname(dir);

  return readFileSync(join(dir, TOKEN_SOURCE), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
}

/**
 * Reads the declarations of a rule's body.
 * @param {string} body What stands between the braces.
 * @returns {Record<string, string>} Each property with its value.
 */
function declarations(body: string): Record<string, string> {
  return Object.fromEntries(
    body
      .split(';')
      .map(declaration => declaration.split(':'))
      .filter(parts => parts.length > 1)
      .map(([property, ...value]) => [property.trim(), value.join(':').trim()])
  );
}

/**
 * The status binding of the eco token source (`libs/eco/styles`), which both eco apps load: the
 * one place where a variant is bound to its colors. The spec lives in an app because that is
 * where the binding and the components that carry a variant meet, and because a change to the
 * token source already runs this project's tests.
 */
describe('the status binding of the eco token source', () => {
  const css = tokenSource();
  const rules = [...css.matchAll(/\[data-status='([\w-]+)'\]\s*\{([^}]*)\}/g)].map(
    ([, variant, body]) => ({ variant, declared: declarations(body) })
  );
  const bound = (variant: string) => rules.find(rule => rule.variant === variant)?.declared ?? {};
  const timesDeclared = (token: string) =>
    css.match(new RegExp(`(^|[\\s;{])${token}\\s*:`, 'g'))?.length ?? 0;

  it('should bind every type a component can carry, once, and no other', () => {
    expect(rules.map(rule => rule.variant).sort()).toEqual([...SHARED_CHIP_TYPES].sort());
    // No second rule for a variant in a form the reading above does not see: another quote, a
    // list of selectors, a rule nested in another.
    expect(css.match(/\[data-status\s*[~|^$*]?=/g)).toHaveLength(SHARED_CHIP_TYPES.length);
  });

  it.each(STATUS_VARIANTS)(
    'should bind %s to the pair that carries its name, and to no more',
    variant => {
      expect(bound(variant)).toEqual({
        '--status-bg': `var(--status-${variant}-bg)`,
        '--status-fg': `var(--status-${variant}-fg)`,
      });
    }
  );

  it.each(Object.keys(SPECIAL))('should bind %s as the design system draws it', variant => {
    expect(bound(variant)).toEqual(SPECIAL[variant]);
  });

  it.each(SHARED_CHIP_TYPES)('should give %s tokens that exist', type => {
    for (const value of Object.values(bound(type))) {
      const [, token] = value.match(/^var\((--[\w-]+)\)$/) ?? [];

      expect(token, `${type} reads ${value}`).toBeDefined();
      expect(timesDeclared(token), `${token} in ${TOKEN_SOURCE}`).toBeGreaterThan(0);
    }
  });

  it.each(PAIRED)('should give the %s pair one value for light and one for dark', variant => {
    for (const role of ['bg', 'fg']) {
      const token = `--status-${variant}-${role}`;
      const [, value] = css.match(new RegExp(`${token}\\s*:([^;]+);`)) ?? [];

      expect(value?.trim(), token).toMatch(/^light-dark\(.+,.+\)$/);
      // Declared once: no second value somewhere else in the file decides what the page shows.
      expect(timesDeclared(token), token).toBe(1);
    }
  });

  it('should give every variant a transparent edge, its own text as ink and icons in the color of its text, before any rule', () => {
    const [, base] = css.match(/\[data-status\]\s*\{([^}]*)\}/) ?? [];

    expect(declarations(base ?? '')).toEqual(BASE);
    // The base rule comes first: a variant that declares an edge or an ink after it wins.
    expect(css.indexOf('[data-status]')).toBeLessThan(css.indexOf("[data-status='"));
  });

  it('should leave the color of an icon to the base rule alone', () => {
    // One declaration in the whole token source: no variant and no other rule gives the icons of
    // an element a color of their own.
    expect(timesDeclared('--mat-icon-color')).toBe(1);
  });

  it('should give every variant the text of the surface as ink under more contrast, after every rule', () => {
    const [, override] =
      css.match(/@media \(prefers-contrast: more\)\s*\{\s*\[data-status\]\s*\{([^}]*)\}\s*\}/) ??
      [];

    expect(declarations(override ?? '')).toEqual(MORE_CONTRAST);
    // The base rule and this one, and no third rule for every variant at once.
    expect(css.match(/\[data-status\]/g)).toHaveLength(2);
    // It comes last: it also wins over a variant that declares an ink of its own.
    expect(css.lastIndexOf('[data-status]')).toBeGreaterThan(css.lastIndexOf("[data-status='"));
  });
});
