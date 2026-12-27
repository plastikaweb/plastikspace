/**
 * Checks the translations of every app that has language files (META-68). It fails when:
 *
 * - a language file does not parse;
 * - two language files of an app differ in their keys, or in the arguments of a message;
 * - an app that uses the ICU compiler has a message with `{{name}}`, which ICU writes `{name}`;
 * - the code uses a key that no language file of the app has. The code is `apps/<app>`,
 *   `libs/<app>` and every library they reach through their `@plastik/*` imports. A key is what
 *   the pipe or the service receives, and any quoted text that starts with a group of the app's
 *   files (`orders.…`), wherever it is written: a route title, a constant, an argument (META-73);
 * - an exception of `NEVER_SHOWN` is no longer needed.
 *
 * With --report-unused it also lists the keys that the code does not name. That list fails nothing.
 *
 * What it does not see: documentation/i18n.md, "Validation".
 *
 * It requires no package: the pre-commit runs it in a copy of the index with no node_modules.
 * Run: yarn i18n:validate (pre-commit and CI). Its tests: yarn i18n:test.
 */
const fs = require('fs');
const path = require('path');

const ROOT = process.cwd();
const I18N_FOLDERS = ['public/i18n', 'src/assets/i18n', 'i18n'];
const SKIPPED_FOLDERS = ['node_modules', 'dist', '.nx'];
// Their keys and imports are fixtures.
const NOT_APP_CODE = /(\.spec|\.stories|\.d|test-setup)\.ts$/;

/**
 * Apps whose libraries outside `libs/<app>` are not read, with the reason. The output names them.
 */
const OWN_FOLDERS_ONLY = {
  llecoop: 'discontinued, kept only as Firebase reference code',
};

/**
 * Keys that the code an app reads names, and that the app never shows: app → key → reason. They
 * need no text there. One that the pipe or the service receives directly cannot be here.
 */
const NEVER_SHOWN = {
  'eco-admin': {
    'auth.error.login': 'its login passes notifyOnFailure: false and shows its own message',
    'auth.login.error.secondStep.title': 'its login has the step that asks for the code',
    'auth.login.error.secondStep.body': 'its login has the step that asks for the code',
    'orders.deliveryMethod.delivery': 'only eco-store uses ORDER_DELIVERY_LABEL_MAP',
    'orders.deliveryMethod.pickup': 'only eco-store uses ORDER_DELIVERY_LABEL_MAP',
  },
  'eco-store': {
    'auth.login.code.label': 'only eco-admin uses loginCodeFormConfig',
    'auth.login.code.submit': 'only eco-admin uses loginCodeFormConfig',
    'products.category': 'the routes with this title always have a category',
    'products.details': 'no route uses EcoStoreCategoryProductTitleService',
  },
};

// 'orders.list.title', anywhere. Not 'orders.' nor 'orders.' + status, which are parts of a key.
const DOTTED = /(['"`])([A-Za-z][\w-]*(?:\.[\w-]+)+)\1(?!\s*\+)/g;
// [items]="orders.list", (saved)="cart.save" and *ngIf="orders.list" hold code, not a text.
const BINDING = /(?:[\])]|\*[\w-]+)\s*=\s*$/;
// `orders.status.${status}`: a key built from parts, with its first group written out.
const TEMPLATE = /`([A-Za-z][\w-]*\.(?:[\w.-]|\$\{[^}`]*\})*)`/g;
// 'orders.status.' + status.
const PREFIX = /(['"])([A-Za-z][\w-]*\.(?:[\w-]+\.)*)\1\s*\+/g;
// Any quoted text that could be a whole key, one of a single word included.
const QUOTED = /(['"`])([\w.-]+)\1/g;

// 'key' | translate. The first group marks the end of a concatenation: that literal is no key.
const PIPE = /(\+\s*)?(['"`])([^'"`$\n]+)\2\s*\|\s*translate\b/g;
// translate.instant('key'), translateService.stream('key', { … }), inject(TranslateService).get('key').
const CALL =
  /translate(?:Service)?\)?\s*\.\s*(?:instant|stream|get)\(\s*(['"`])([^'"`$\n]+)\1\s*[,)]/gi;
const IMPORT = /(?:from\s*|import\s*\(\s*|import\s+)['"](@plastik\/[^'"]+)['"]/g;
const ICU_COMPILER = /\bTranslate(?:FormatJs|MessageFormat)Compiler\b/;

/**
 * Finds the apps with a folder of language files.
 * @returns {Array<{app: string, folder: string}>} Each app with that folder.
 */
function discoverI18nApps() {
  const appsFolder = path.join(ROOT, 'apps');

  if (!fs.existsSync(appsFolder)) return [];

  return fs
    .readdirSync(appsFolder)
    .map(app => ({
      app,
      folder: I18N_FOLDERS.map(name => path.join(appsFolder, app, name)).find(fs.existsSync),
    }))
    .filter(({ folder }) => folder);
}

/**
 * Flattens nested messages into dot notation.
 * @param {object} messages The content of a language file, or a group of it.
 * @param {string} [prefix] The key of the group.
 * @returns {Array<[string, unknown]>} Each key with its message.
 */
function flatten(messages, prefix = '') {
  return Object.entries(messages).flatMap(([name, message]) =>
    typeof message === 'object' && message !== null && !Array.isArray(message)
      ? flatten(message, `${prefix}${name}.`)
      : [[`${prefix}${name}`, message]]
  );
}

/**
 * Reads the language files of an app.
 * @param {string} folder The folder that holds them.
 * @returns {{languages: Array<{file: string, messages: Map<string, unknown>}>, broken: Array<{file: string, problem: string}>}}
 *   The files that parse, and the ones that do not.
 */
function readLanguages(folder) {
  const languages = [];
  const broken = [];

  for (const name of fs.readdirSync(folder).sort()) {
    if (!name.endsWith('.json') || name.startsWith('.')) continue;

    const file = path.join(folder, name);

    try {
      const messages = JSON.parse(fs.readFileSync(file, 'utf8'));

      if (typeof messages !== 'object' || messages === null || Array.isArray(messages)) {
        throw new Error('it holds no object');
      }
      languages.push({ file, messages: new Map(flatten(messages)) });
    } catch (error) {
      broken.push({ file, problem: `Cannot read the file: ${error.message}` });
    }
  }

  return { languages, broken };
}

/**
 * Reads the arguments of an ICU message. A brace at an odd depth opens the text of a plural or
 * select branch, not an argument, and text between apostrophes is literal: `'{'`.
 * @param {string} message The message.
 * @returns {{names: string[], hasDoubleBraces: boolean}} The argument names, and whether one is
 *   written `{{name}}`.
 */
function icuArguments(message) {
  const names = [];
  let hasDoubleBraces = false;
  let depth = 0;

  for (let index = 0; index < message.length; index += 1) {
    const rest = message.slice(index);

    if (rest.startsWith("''")) {
      index += 1;
    } else if (/^'[{}<>]/.test(rest)) {
      index += /^'(?:[^']|'')*/.exec(rest)[0].length;
    } else if (rest[0] === '{') {
      if (depth % 2 === 0) {
        const name = /^\{\s*(\w+)\s*[,}]/.exec(rest);

        if (name) names.push(name[1]);
        hasDoubleBraces ||= /^\{\s*\{/.test(rest);
      }
      depth += 1;
    } else if (rest[0] === '}') {
      depth -= 1;
    }
  }

  return { names, hasDoubleBraces };
}

/**
 * Compares the language files of an app with each other.
 * @param {Array<{file: string, messages: Map<string, unknown>}>} languages The files.
 * @param {boolean} isIcu Whether the app uses the ICU compiler.
 * @returns {Array<{file: string, problem: string}>} What differs, in the file that lacks it.
 */
function compareLanguages(languages, isIcu) {
  const problems = [];
  const keys = new Set(languages.flatMap(({ messages }) => [...messages.keys()]));

  for (const key of keys) {
    const holders = languages.filter(({ messages }) => messages.has(key));
    const holderNames = holders.map(({ file }) => path.basename(file)).join(', ');

    for (const { file, messages } of languages) {
      if (!messages.has(key)) {
        problems.push({ file, problem: `Missing key: "${key}" (in ${holderNames})` });
      }
    }

    const translations = holders.map(({ file, messages }) => {
      const message = String(messages.get(key));

      return isIcu
        ? { file, ...icuArguments(message) }
        : { file, names: [...message.matchAll(/\{\{\s*([\w.]+)\s*\}\}/g)].map(match => match[1]) };
    });
    const names = new Set(translations.flatMap(translation => translation.names));

    for (const translation of translations) {
      if (translation.hasDoubleBraces) {
        problems.push({
          file: translation.file,
          problem: `Wrong syntax: "${key}" has {{…}}, and the ICU compiler of this app takes {…}`,
        });
        continue;
      }

      for (const name of names) {
        if (!translation.names.includes(name)) {
          problems.push({
            file: translation.file,
            problem: `Missing argument: "${key}" does not use "${name}", and another language does`,
          });
        }
      }
    }
  }

  return problems;
}

/**
 * Lists the templates and classes of a folder.
 * @param {string} folder The folder. One that does not exist has none.
 * @returns {string[]} Their paths.
 */
function listCode(folder) {
  if (!fs.existsSync(folder)) return [];

  return fs.readdirSync(folder, { withFileTypes: true }).flatMap(entry => {
    const entryPath = path.join(folder, entry.name);

    // By the folder's own name, not by its absolute path: the pre-commit runs this script in a
    // temporary copy of the index, whose path may contain these words.
    if (entry.isDirectory()) {
      return SKIPPED_FOLDERS.includes(entry.name) ? [] : listCode(entryPath);
    }

    return /\.(html|ts)$/.test(entry.name) && !NOT_APP_CODE.test(entry.name) ? [entryPath] : [];
  });
}

/**
 * Reads a template or a class without its comments, whose examples are no code.
 * @param {string} file Its path.
 * @returns {string} The text.
 */
function readCode(file) {
  const text = fs.readFileSync(file, 'utf8');

  // A space, so that the text on both sides of a comment does not join into something new.
  return file.endsWith('.html')
    ? text.replace(/<!--[\s\S]*?-->/g, ' ')
    : text.replace(/^\s*(?:\/\/|\/?\*).*$/gm, '');
}

/**
 * Builds the function that finds the library behind an import.
 * @returns {(specifier: string) => string | undefined} Import → folder of the library's
 *   project.json. Without a tsconfig.base.json no import has one.
 */
function libraryFinder() {
  const file = path.join(ROOT, 'tsconfig.base.json');

  if (!fs.existsSync(file)) return () => undefined;

  let aliases;

  try {
    const text = fs.readFileSync(file, 'utf8').replace(/^\s*\/\/.*$/gm, '');
    aliases = Object.entries(JSON.parse(text).compilerOptions?.paths ?? {});
  } catch (error) {
    throw new Error(`Cannot read tsconfig.base.json: ${error.message}`, { cause: error });
  }

  return specifier => {
    const alias = aliases.find(
      ([name]) =>
        name === specifier || (name.endsWith('/*') && specifier.startsWith(name.slice(0, -1)))
    );
    let folder = alias && path.dirname(path.join(ROOT, alias[1][0]));

    while (folder && folder !== ROOT && !fs.existsSync(path.join(folder, 'project.json'))) {
      folder = path.dirname(folder);
    }

    return folder === ROOT ? undefined : folder;
  };
}

/**
 * Reads the code of an app: its own folders, and the libraries they reach.
 * @param {string} app The app.
 * @param {(specifier: string) => string | undefined} findLibrary Import → folder of the library.
 * @returns {Map<string, string>} Path → text.
 */
function readAppCode(app, findLibrary) {
  const code = new Map();
  const folders = new Set([path.join(ROOT, 'apps', app), path.join(ROOT, 'libs', app)]);

  // A Set also visits what is added to it during the loop.
  for (const folder of folders) {
    for (const file of listCode(folder)) {
      if (code.has(file)) continue;

      const text = readCode(file);
      code.set(file, text);

      if (OWN_FOLDERS_ONLY[app] || !file.endsWith('.ts')) continue;

      for (const [, specifier] of text.matchAll(IMPORT)) {
        const library = findLibrary(specifier);
        if (library) folders.add(library);
      }
    }
  }

  return code;
}

/**
 * Finds the translation keys that a template or a class names.
 * @param {string} text Its text.
 * @returns {Set<string>} The keys.
 */
function usedKeys(text) {
  const piped = [...text.matchAll(PIPE)].filter(match => !match[1]).map(match => match[3]);
  const called = [...text.matchAll(CALL)].map(match => match[2]);

  return new Set([...piped, ...called]);
}

/**
 * Finds the texts with the shape of a key: dotted, and starting with a group of the app's files.
 * @param {string} text The text of a template or a class.
 * @param {Set<string>} groups The groups of the app's files.
 * @returns {Set<string>} The texts, without the ones that name a group (`'cart.steps'`), which the
 *   code completes later.
 */
function namedKeys(text, groups) {
  const named = [...text.matchAll(DOTTED)]
    .filter(
      ({ 1: quote, index }) =>
        quote !== '"' || !BINDING.test(text.slice(Math.max(0, index - 80), index))
    )
    .map(match => match[2])
    .filter(key => groups.has(key.split('.')[0]) && !groups.has(key));

  return new Set(named);
}

/**
 * Lists the groups that hold the keys: `a.b.c` is in `a` and in `a.b`.
 * @param {Set<string>} keys The keys.
 * @returns {Set<string>} The groups.
 */
function groupsOf(keys) {
  const groups = new Set();

  for (const key of keys) {
    const names = key.split('.');
    names.slice(1).forEach((_, index) => groups.add(names.slice(0, index + 1).join('.')));
  }

  return groups;
}

/**
 * Finds the keys that the code uses and no language file has.
 * @param {string} app The app.
 * @param {Map<string, string>} code Its code, path → text.
 * @param {Set<string>} keys The keys of its files.
 * @returns {Array<{file: string, problem: string}>} The missing keys, and the exceptions that
 *   nothing needs any more.
 */
function missingKeys(app, code, keys) {
  const groups = groupsOf(keys);
  const exceptions = NEVER_SHOWN[app] ?? {};
  const needed = new Set();
  const problems = [];

  for (const [file, text] of code) {
    const used = usedKeys(text);

    for (const key of new Set([...used, ...namedKeys(text, groups)])) {
      if (keys.has(key)) continue;

      if (!used.has(key) && Object.hasOwn(exceptions, key)) needed.add(key);
      else problems.push({ file, problem: `Missing key: "${key}"` });
    }
  }

  for (const key of Object.keys(exceptions).filter(name => !needed.has(name))) {
    problems.push({
      file: __filename,
      problem: `Exception not needed: "${key}" of ${app}. Delete it from NEVER_SHOWN`,
    });
  }

  return problems;
}

/**
 * Lists the keys that the code does not name whole. Nothing fails for them.
 * @param {string} app The app.
 * @param {Map<string, string>} code Its code, path → text.
 * @param {Set<string>} keys The keys of its files.
 */
function reportUnused(app, code, keys) {
  if (OWN_FOLDERS_ONLY[app]) {
    console.log('   Unused keys not listed: its shared libraries are not read');

    return;
  }

  const text = [...code.values()].join('\n');
  const groups = groupsOf(keys);
  const quoted = new Set([...text.matchAll(QUOTED)].map(match => match[2]));
  const unnamed = [...keys].filter(key => !quoted.has(key));
  // What the code writes of a key → the keys it can become.
  const parts = new Map();

  for (const [, template] of text.matchAll(TEMPLATE)) {
    if (!template.includes('${')) continue;

    const source = template
      .split(/\$\{[^}]*\}/)
      .map(part => part.replaceAll('.', '\\.'))
      .join('[^.]+');
    parts.set(template, new RegExp(`^${source}$`));
  }

  for (const prefix of [
    ...[...text.matchAll(PREFIX)].map(match => match[2]),
    ...[...quoted].filter(name => name.includes('.') && groups.has(name)).map(name => `${name}.`),
  ]) {
    parts.set(`${prefix}…`, new RegExp(`^${prefix.replaceAll('.', '\\.')}`));
  }

  const built = [...parts]
    .map(([part, pattern]) => ({ part, matches: unnamed.filter(key => pattern.test(key)) }))
    .filter(({ matches }) => matches.length > 0)
    .sort((one, other) => one.part.localeCompare(other.part));
  const covered = new Set(built.flatMap(({ matches }) => matches));
  const unused = unnamed.filter(key => !covered.has(key));

  console.log(`   ${unused.length} keys that no code names:`);
  unused.forEach(key => console.log(`     ${key}`));
  console.log(`   ${covered.size} keys that the code may build from parts:`);
  built.forEach(({ part, matches }) => {
    console.log(`     ${part}`);
    matches.forEach(key => console.log(`       ${key}`));
  });
}

/**
 * Checks one app.
 * @param {string} app The app.
 * @param {string} folder The folder of its language files.
 * @param {(specifier: string) => string | undefined} findLibrary Import → folder of the library.
 * @param {boolean} listUnused Whether to list the keys that the code does not name.
 * @returns {Array<{file: string, problem: string}>} What is wrong.
 */
function checkApp(app, folder, findLibrary, listUnused) {
  const { languages, broken } = readLanguages(folder);
  const code = readAppCode(app, findLibrary);
  const isIcu = [...code.values()].some(text => ICU_COMPILER.test(text));
  const problems = [...broken, ...compareLanguages(languages, isIcu)];
  const keys = new Set(languages.flatMap(({ messages }) => [...messages.keys()]));

  // With a file that does not parse, every key could be the one it holds.
  if (broken.length === 0) problems.push(...missingKeys(app, code, keys));

  const names = languages.map(({ file }) => path.basename(file, '.json')).join(', ');
  console.log(`📦 ${app}: ${keys.size} keys in ${names || 'no language'}, ${code.size} files read`);

  if (OWN_FOLDERS_ONLY[app]) {
    console.log(`   Only apps/${app} and libs/${app}: ${OWN_FOLDERS_ONLY[app]}`);
  }

  if (listUnused) reportUnused(app, code, keys);

  return problems;
}

/**
 * Prints the problems of an app, grouped by file.
 * @param {string} app The app.
 * @param {Array<{file: string, problem: string}>} problems Its problems.
 */
function report(app, problems) {
  console.error(`\n❌ ${app}: ${problems.length} problem(s)`);

  for (const file of new Set(problems.map(problem => problem.file))) {
    console.error(`\n  ${path.relative(ROOT, file)}`);
    problems
      .filter(problem => problem.file === file)
      .forEach(({ problem }) => console.error(`    ${problem}`));
  }
}

/**
 * Checks every app.
 * @returns {number} The exit code: 1 when something is wrong.
 */
function main() {
  const unknown = process.argv.slice(2).filter(argument => argument !== '--report-unused');

  if (unknown.length > 0) {
    throw new Error(`Unknown option: ${unknown.join(' ')}. The only one is --report-unused`);
  }

  const listUnused = process.argv.includes('--report-unused');
  const apps = discoverI18nApps();

  if (apps.length === 0) {
    console.warn('⚠️  No apps with i18n directories found');

    return 0;
  }

  const findLibrary = libraryFinder();
  const failed = apps
    .map(({ app, folder }) => ({ app, problems: checkApp(app, folder, findLibrary, listUnused) }))
    .filter(({ problems }) => problems.length > 0);

  failed.forEach(({ app, problems }) => report(app, problems));

  if (failed.length > 0) return 1;

  console.log('\n✅ All translation keys are valid in all apps!\n');

  return 0;
}

try {
  process.exitCode = main();
} catch (error) {
  console.error(`❌ ${error.message}`);
  process.exitCode = 1;
}
