#!/usr/bin/env node
/**
 * META-68: tests tools/scripts/validate-i18n-keys.cjs.
 *
 * Each case builds its own workspace in a temporary folder, runs the check there and compares its
 * exit code and what it prints. The last one runs it on the real tree, which has to pass.
 *
 * Run: yarn i18n:test. A path as argument tests another copy of the script:
 * node tools/scripts/test-i18n-validation.mjs /path/to/validate-i18n-keys.cjs
 */
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '../..');
const CHECK = path.resolve(
  process.argv[2] ?? path.join(import.meta.dirname, 'validate-i18n-keys.cjs')
);
const PASSED = 'All translation keys are valid';
const TITLE = { app: { title: 'Title' } };
const I18N = 'apps/shop/public/i18n';
const PAGE = 'apps/shop/src/page.component.html';
const CLASS = 'apps/shop/src/page.component.ts';
const ICU = {
  'apps/shop/src/app.config.ts': "import { TranslateFormatJsCompiler } from 'formatjs-compiler';",
};
const ALIASES = {
  compilerOptions: {
    paths: {
      '@plastik/shared/bar': ['libs/shared/bar/src/index.ts'],
      '@plastik/shared/bar/*': ['libs/shared/bar/src/*'],
      '@plastik/shared/icon': ['libs/shared/icon/src/index.ts'],
      '@plastik/shared/unused': ['libs/shared/unused/src/index.ts'],
    },
  },
};
// The app imports the bar, and the bar imports the icon. Nobody imports the third library.
const LIBRARIES = {
  'tsconfig.base.json': ALIASES,
  'libs/shared/bar/project.json': {},
  'libs/shared/bar/src/index.ts': "export * from '@plastik/shared/icon';",
  'libs/shared/icon/project.json': {},
  'libs/shared/icon/src/index.ts': "export * from './icon.component';",
  'libs/shared/icon/src/icon.component.html': "{{ 'icon.name' | translate }}",
  'libs/shared/unused/project.json': {},
  'libs/shared/unused/src/unused.component.html': "{{ 'unused.name' | translate }}",
};

/**
 * What a case expects. `says` are texts the output has, and `omits` texts it does not have. `args`
 * are the options of the script.
 * @typedef {{name: string, files: Record<string, unknown>, passes: boolean, args?: string[], says?: string[], omits?: string[]}} Case
 */

/** @type {Case[]} */
const CASES = [
  // What the check already did.
  {
    name: 'a template with valid keys passes',
    files: {
      [`${I18N}/en.json`]: TITLE,
      [`${I18N}/ca.json`]: TITLE,
      [PAGE]: "<h1>{{ 'app.title' | translate }}</h1>",
    },
    passes: true,
  },
  {
    name: 'a class with a valid key passes',
    files: {
      [`${I18N}/en.json`]: TITLE,
      [CLASS]: "this.translate.instant('app.title');",
    },
    passes: true,
  },
  {
    name: 'a template with an unknown key fails',
    files: { [`${I18N}/en.json`]: TITLE, [PAGE]: "{{ 'missing.key' | translate }}" },
    passes: false,
    says: [PAGE, 'missing.key'],
  },
  {
    name: 'a class with an unknown key fails',
    files: { [`${I18N}/en.json`]: TITLE, [CLASS]: "this.translateService.instant('missing.key');" },
    passes: false,
    says: [CLASS, 'missing.key'],
  },
  {
    name: 'each app is checked with its own languages',
    files: {
      [`${I18N}/en.json`]: TITLE,
      [`${I18N}/ca.json`]: TITLE,
      'apps/blog/public/i18n/en.json': { post: { name: 'Post' } },
      'apps/blog/public/i18n/fr.json': { post: { name: 'Article' } },
      'apps/blog/src/post.component.html': "{{ 'post.name' | translate }}",
    },
    passes: true,
    says: ['shop', 'blog'],
  },
  {
    name: 'src/assets/i18n is found',
    files: {
      'apps/shop/src/assets/i18n/en.json': TITLE,
      [PAGE]: "{{ 'missing.key' | translate }}",
    },
    passes: false,
    says: ['missing.key'],
  },
  {
    name: 'i18n at the root of the app is found',
    files: { 'apps/shop/i18n/en.json': TITLE, [PAGE]: "{{ 'missing.key' | translate }}" },
    passes: false,
    says: ['missing.key'],
  },
  {
    name: 'a workspace with no language files passes and says so',
    files: { [CLASS]: '' },
    passes: true,
    says: ['No apps with i18n directories found'],
    omits: [PASSED],
  },
  {
    name: 'a key with parameters in a template is read',
    files: {
      [`${I18N}/en.json`]: { greeting: 'Hello {{name}}' },
      [PAGE]: "{{ 'greeting' | translate: { name } }}{{ 'missing.key' | translate: { name } }}",
    },
    passes: false,
    says: ['"missing.key"'],
    omits: ['"greeting"'],
  },
  {
    name: 'a key in an attribute is read, and one in an HTML comment is not',
    files: {
      [`${I18N}/en.json`]: TITLE,
      [PAGE]: `<a [title]="'missing.key' | translate"></a><!-- {{ 'old.key' | translate }} -->`,
    },
    passes: false,
    says: ['"missing.key"'],
    omits: ['old.key'],
  },

  // The language files compared with each other.
  {
    name: 'a key that one language lacks fails, also when no code uses it',
    files: {
      [`${I18N}/en.json`]: TITLE,
      [`${I18N}/ca.json`]: { app: { title: 'Títol', help: 'Ajuda' } },
    },
    passes: false,
    says: [`${I18N}/en.json`, 'Missing key: "app.help" (in ca.json)'],
  },
  {
    // ca.json is the first file of the folder: the keys of the code are looked up in all of them.
    name: 'a key that one language lacks is reported once when the code uses it',
    files: {
      [`${I18N}/en.json`]: { app: { title: 'Title', help: 'Help' } },
      [`${I18N}/ca.json`]: TITLE,
      [PAGE]: "{{ 'app.help' | translate }}",
    },
    passes: false,
    says: ['1 problem(s)', `${I18N}/ca.json`, 'Missing key: "app.help" (in en.json)'],
    omits: [PAGE],
  },
  {
    name: 'a language file that does not parse, or that holds a list, fails',
    files: {
      [`${I18N}/en.json`]: '{ "app": ',
      [`${I18N}/es.json`]: [],
      [`${I18N}/ca.json`]: TITLE,
    },
    passes: false,
    says: ['2 problem(s)', `${I18N}/en.json`, `${I18N}/es.json`, 'it holds no object'],
  },
  {
    name: 'installed packages, builds and hidden files are not read',
    files: {
      [`${I18N}/en.json`]: TITLE,
      [`${I18N}/.draft.json`]: { app: { draft: 'Draft' } },
      'apps/shop/node_modules/pkg/pkg.component.html': "{{ 'pkg.key' | translate }}",
      'apps/shop/dist/page.component.html': "{{ 'dist.key' | translate }}",
    },
    passes: true,
  },
  {
    name: 'an empty language file fails',
    files: { [`${I18N}/en.json`]: {}, [`${I18N}/ca.json`]: TITLE },
    passes: false,
    says: [`${I18N}/en.json`, 'Missing key: "app.title"'],
  },
  {
    name: 'ICU: an argument that one language lacks fails',
    files: {
      ...ICU,
      [`${I18N}/en.json`]: { order: 'Order {number}' },
      [`${I18N}/es.json`]: { order: 'Mi pedido' },
    },
    passes: false,
    says: [`${I18N}/es.json`, 'Missing argument: "order" does not use "number"'],
  },
  {
    name: 'ICU: an argument with another name fails in both languages',
    files: {
      ...ICU,
      [`${I18N}/en.json`]: { order: 'Order {number}' },
      [`${I18N}/es.json`]: { order: 'Pedido {numero}' },
    },
    passes: false,
    says: ['does not use "number"', 'does not use "numero"'],
  },
  {
    name: 'ICU: the words of a plural branch are not arguments, and the ones inside it are',
    files: {
      ...ICU,
      [`${I18N}/en.json`]: { days: '{count, plural, one {day} other {{count} days, {name}}}' },
      [`${I18N}/ca.json`]: { days: '{count, plural, one {dia} other {{count} dies, {name}}}' },
      [`${I18N}/es.json`]: { days: '{count, plural, one {día} other {{count} días}}' },
    },
    passes: false,
    says: ['1 problem(s)', `${I18N}/es.json`, 'does not use "name"'],
  },
  {
    name: 'ICU: a single apostrophe before a brace makes it text, and a double one does not',
    files: {
      ...ICU,
      [`${I18N}/en.json`]: { quoted: 'Of {name}', doubled: 'Of {name}' },
      [`${I18N}/ca.json`]: { quoted: "D'{name}", doubled: "D''{name}" },
    },
    passes: false,
    says: ['1 problem(s)', '"quoted" does not use "name"'],
  },
  {
    name: 'ICU: {{name}} fails, also in every language and inside a branch',
    files: {
      ...ICU,
      [`${I18N}/en.json`]: { vat: 'VAT {{rate}}', days: '{n, plural, other {{{n}} days}}' },
      [`${I18N}/ca.json`]: { vat: 'IVA {{rate}}', days: '{n, plural, other {{n} dies}}' },
    },
    passes: false,
    says: ['3 problem(s)', 'Wrong syntax: "vat"', 'Wrong syntax: "days"'],
  },
  {
    name: 'without ICU: {{name}} passes, and a different one fails',
    files: {
      [`${I18N}/en.json`]: { same: 'Hello {{ name }}', other: 'Hello {{name}}' },
      [`${I18N}/ca.json`]: { same: 'Hola {{name}}', other: 'Hola {{nom}}' },
    },
    passes: false,
    says: ['2 problem(s)', '"other" does not use "name"', '"other" does not use "nom"'],
  },

  // The code it reads.
  {
    name: 'a library that the app reaches through another one is read, and one it does not is not',
    files: {
      ...LIBRARIES,
      [`${I18N}/en.json`]: TITLE,
      [CLASS]: "import { Bar } from '@plastik/shared/bar';",
    },
    passes: false,
    says: ['libs/shared/icon/src/icon.component.html', '"icon.name"'],
    omits: ['unused.name'],
  },
  {
    name: 'a lazy import, an alias with a wildcard and the own library of the app are followed',
    files: {
      ...LIBRARIES,
      [`${I18N}/en.json`]: TITLE,
      'libs/shop/cart/src/cart.routes.ts': "loadChildren: () => import('@plastik/shared/bar/x')",
    },
    passes: false,
    says: ['"icon.name"'],
  },
  {
    name: 'an import in a spec or in a comment is not followed, and their keys are not read',
    files: {
      ...LIBRARIES,
      [`${I18N}/en.json`]: TITLE,
      [CLASS]: "// import { Bar } from '@plastik/shared/bar';\n/**\n * 'a.b' | translate\n */",
      'apps/shop/src/page.component.spec.ts':
        "import { Bar } from '@plastik/shared/bar';\ntranslate.instant('fake.key');",
    },
    passes: true,
  },
  {
    name: 'llecoop: only its own folders are read, and the output says so',
    files: {
      ...LIBRARIES,
      'apps/llecoop/public/i18n/ca.json': TITLE,
      'apps/llecoop/src/app.ts': "import { Bar } from '@plastik/shared/bar';",
    },
    passes: true,
    says: ['Only apps/llecoop and libs/llecoop'],
  },
  {
    name: 'a tsconfig.base.json that does not parse fails',
    files: { 'tsconfig.base.json': '{ "compilerOptions": ', [`${I18N}/en.json`]: TITLE },
    passes: false,
    says: ['Cannot read tsconfig.base.json'],
  },
  {
    name: 'instant(), stream() and get() are read with parameters and on several lines',
    files: {
      [`${I18N}/en.json`]: TITLE,
      [CLASS]: [
        "this.#translate.instant('one.key', { name });",
        "this.#translate.stream(\n  'two.key',\n  { name }\n);",
        "inject(TranslateService).get('three.key');",
        "this.#translate\n  .instant('four.key');",
      ].join('\n'),
    },
    passes: false,
    says: ['4 problem(s)', '"one.key"', '"two.key"', '"three.key"', '"four.key"'],
  },
  {
    name: 'an inline template is read',
    files: {
      [`${I18N}/en.json`]: TITLE,
      [CLASS]: "@Component({ template: `<p>{{ 'inline.key' | translate }}</p>` })",
    },
    passes: false,
    says: ['"inline.key"'],
  },
  {
    name: 'a key built from parts is not read',
    files: {
      [`${I18N}/en.json`]: TITLE,
      [PAGE]: "{{ prefix() + '.label' | translate }}",
      [CLASS]: 'translate.instant(`orders.${status}`);',
    },
    passes: true,
  },

  // Keys written away from the pipe and the call (META-73).
  {
    name: 'a key in a route title, a constant, an argument or a condition is read',
    files: {
      [`${I18N}/en.json`]: TITLE,
      'apps/shop/src/shop.routes.ts': "export const routes = [{ path: '', title: 'app.route' }];",
      'apps/shop/src/errors.ts': "export const ERRORS = { wrong: { body: 'app.constant' } };",
      [CLASS]: "this.notifications.create('app.argument', 'error');",
      [PAGE]:
        "{{ (isOpen() ? 'app.open' : 'app.title') | translate }}<shop-tab label=\"app.tab\" />",
    },
    passes: false,
    says: [
      '5 problem(s)',
      '"app.route"',
      '"app.constant"',
      '"app.argument"',
      '"app.open"',
      '"app.tab"',
    ],
  },
  {
    name: 'a missing key that the pipe also receives is reported once',
    files: { [`${I18N}/en.json`]: TITLE, [PAGE]: "{{ 'app.lost' | translate }}" },
    passes: false,
    says: ['1 problem(s)'],
  },
  {
    name: 'a group, the start of a key, a binding and a text of no group are not keys',
    files: {
      [`${I18N}/en.json`]: { app: { steps: { one: 'One' }, title: 'Title' } },
      [CLASS]: [
        "const step = { label: 'app.steps' };",
        "const start = 'app.steps.' + step;",
        "const joined = 'app.step' + suffix;",
        "const file = 'main.server';",
        "import { App } from './app.component';",
      ].join('\n'),
      [PAGE]: '<shop-list [items]="app.items" (saved)="app.saved" *ngIf="app.ready" />',
    },
    passes: true,
  },
  {
    name: 'a group that the pipe receives is not a key, and fails',
    files: {
      [`${I18N}/en.json`]: { app: { steps: { one: 'One' } } },
      [PAGE]: "{{ 'app.steps' | translate }}",
    },
    passes: false,
    says: ['"app.steps"'],
  },
  {
    name: 'an exception passes, and one that nothing needs any more fails',
    files: {
      'apps/eco-store/public/i18n/ca.json': { auth: { title: 'T' }, products: { title: 'T' } },
      'apps/eco-store/src/form.ts': "['auth.login.code.label', 'products.category']",
    },
    passes: false,
    says: [
      '2 problem(s)',
      'Exception not needed: "auth.login.code.submit" of eco-store',
      'Exception not needed: "products.details" of eco-store',
    ],
    omits: ['Missing key'],
  },
  {
    name: 'an exception does not cover a key that the pipe receives',
    files: {
      'apps/eco-store/public/i18n/ca.json': { products: { title: 'T' } },
      'apps/eco-store/src/page.html': "{{ 'products.category' | translate }}",
    },
    passes: false,
    says: ['Missing key: "products.category"'],
  },

  // --report-unused.
  {
    name: '--report-unused lists the keys that no code names, and passes',
    args: ['--report-unused'],
    files: {
      [`${I18N}/en.json`]: {
        app: { title: 'T', titleLong: 'T', lost: 'L' },
        days: { monday: 'M' },
        steps: { one: { title: '1' } },
        unit: { kg: 'Kg', deep: { kg: 'Kg' } },
      },
      [PAGE]: "{{ 'app.titleLong' | translate }}{{ 'days.' + day | translate }}",
      [CLASS]: "const step = 'steps.one'; translate.instant(`unit.${type}`);",
    },
    passes: true,
    says: [
      '3 keys that no code names:\n     app.title\n     app.lost\n     unit.deep.kg\n',
      '3 keys that the code may build from parts:',
      'days.…\n       days.monday',
      'steps.one.…\n       steps.one.title',
      'unit.${type}\n       unit.kg',
    ],
  },
  {
    name: '--report-unused still fails for a missing key',
    args: ['--report-unused'],
    files: { [`${I18N}/en.json`]: TITLE, [CLASS]: "const key = 'app.lost';" },
    passes: false,
    says: ['Missing key: "app.lost"', '1 keys that no code names'],
  },
  {
    name: 'without --report-unused nothing is listed',
    files: { [`${I18N}/en.json`]: TITLE },
    passes: true,
    omits: ['no code names'],
  },
  {
    name: 'an unknown option fails',
    args: ['--unused'],
    files: { [`${I18N}/en.json`]: TITLE },
    passes: false,
    says: ['Unknown option: --unused'],
  },
];

const failures = [];
const temps = [];

/**
 * Builds the workspace of a case.
 * @param {Record<string, unknown>} files Path → content (a string as is, anything else as JSON).
 * @returns {string} Its root.
 */
function workspace(files) {
  const root = mkdtempSync(path.join(tmpdir(), 'i18n-'));
  temps.push(root);

  for (const [file, content] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    writeFileSync(
      path.join(root, file),
      typeof content === 'string' ? content : JSON.stringify(content)
    );
  }

  return root;
}

/**
 * Runs the check in a workspace and notes what is not as expected.
 * @param {Omit<Case, 'files'>} expected The expectations.
 * @param {string} cwd The workspace.
 */
function expectCheck({ name, passes, args = [], says = [], omits = [] }, cwd) {
  const { status, stdout, stderr } = spawnSync('node', [CHECK, ...args], { cwd, encoding: 'utf8' });
  const output = `${stdout}${stderr}`;
  const wrong = [
    ...(status === (passes ? 0 : 1) ? [] : [`exit code ${status}`]),
    ...says.filter(text => !output.includes(text)).map(text => `does not say: ${text}`),
    ...omits.filter(text => output.includes(text)).map(text => `says: ${text}`),
  ];

  if (wrong.length === 0) {
    console.log(`✓ ${name}`);
  } else {
    failures.push(`${name}\n    ${wrong.join('\n    ')}`);
  }
}

try {
  CASES.forEach(({ files, ...expected }) => expectCheck(expected, workspace(files)));
  expectCheck({ name: 'the real tree passes', passes: true, says: [PASSED] }, ROOT);
} finally {
  temps.forEach(folder => rmSync(folder, { recursive: true, force: true }));
}

if (failures.length > 0) {
  console.error(`\n✗ i18n validation: ${failures.length} failed\n- ${failures.join('\n- ')}`);
  process.exitCode = 1;
} else {
  console.log(`\n✓ i18n validation: ${CASES.length + 1} cases passed`);
}
