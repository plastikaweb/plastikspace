/**
 * Checks the translations of every app that has language files (META-68). It fails when:
 *
 * - a language file does not parse;
 * - two language files of an app differ in their keys, or in the arguments of a message;
 * - an app that uses the ICU compiler has a message with `{{name}}`, which ICU writes `{name}`;
 * - the code uses a key that no language file of the app has. The code is `apps/<app>`,
 *   `libs/<app>` and every library they reach through their `@plastik/*` imports.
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
 * Checks one app.
 * @param {string} app The app.
 * @param {string} folder The folder of its language files.
 * @param {(specifier: string) => string | undefined} findLibrary Import → folder of the library.
 * @returns {Array<{file: string, problem: string}>} What is wrong.
 */
function checkApp(app, folder, findLibrary) {
  const { languages, broken } = readLanguages(folder);
  const code = readAppCode(app, findLibrary);
  const isIcu = [...code.values()].some(text => ICU_COMPILER.test(text));
  const problems = [...broken, ...compareLanguages(languages, isIcu)];
  const keys = new Set(languages.flatMap(({ messages }) => [...messages.keys()]));

  // With a file that does not parse, every key could be the one it holds.
  if (broken.length === 0) {
    for (const [file, text] of code) {
      for (const key of usedKeys(text)) {
        if (!keys.has(key)) problems.push({ file, problem: `Missing key: "${key}"` });
      }
    }
  }

  const names = languages.map(({ file }) => path.basename(file, '.json')).join(', ');
  console.log(`📦 ${app}: ${keys.size} keys in ${names || 'no language'}, ${code.size} files read`);

  if (OWN_FOLDERS_ONLY[app]) {
    console.log(`   Only apps/${app} and libs/${app}: ${OWN_FOLDERS_ONLY[app]}`);
  }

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
  const apps = discoverI18nApps();

  if (apps.length === 0) {
    console.warn('⚠️  No apps with i18n directories found');

    return 0;
  }

  const findLibrary = libraryFinder();
  const failed = apps
    .map(({ app, folder }) => ({ app, problems: checkApp(app, folder, findLibrary) }))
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
