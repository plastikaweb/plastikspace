#!/usr/bin/env node
/**
 * META-72 — every library compiles with TypeScript `strict`.
 *
 * Read-only. Each `tsconfig*.json` next to a `project.json` under libs/ is
 * resolved with the TypeScript API, `extends` included, so what counts is the
 * value the compiler uses, wherever it is written. Errors:
 *   - not-strict: `strict` resolves to anything but true;
 *   - no-tsconfig: the library has TypeScript and no `tsconfig*.json`.
 * A library of styles or assets, with no TypeScript, has nothing to check.
 *
 * The files come from git (tracked plus untracked, ignores applied, deleted
 * files dropped), so CI sees what a local checkout sees.
 *
 * Usage:
 *   node tools/scripts/check-lib-strict.cjs [--json] [--root <dir>]
 *
 * Exit codes: 0 clean; 1 one or more errors; 2 usage or IO error, a tsconfig
 * that TypeScript cannot read or whose `extends` is missing included.
 */

const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const ts = require('typescript');

const REPO_ROOT = path.resolve(__dirname, '..', '..');
const TSCONFIG_RE = /^tsconfig(\..+)?\.json$/;
const TYPESCRIPT_RE = /\.[cm]?tsx?$/;
/** "No inputs were found" and "the files list is empty": the check never looks for the inputs. */
const NO_INPUT_CODES = new Set([18002, 18003]);
/** The compiler's file access, with no search for the source files. */
const PARSE_HOST = { ...ts.sys, readDirectory: () => [] };

class FatalError extends Error {}

/**
 * Parses the command line.
 * @param {string[]} argv Arguments after the script name.
 * @returns {{ json: boolean, root: string, help: boolean }} The options.
 */
function parseArgs(argv) {
  const opts = { json: false, root: REPO_ROOT, help: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--json') opts.json = true;
    else if (arg === '--help' || arg === '-h') opts.help = true;
    else if (arg === '--root') {
      const value = argv[++i];
      if (value === undefined || value.startsWith('--'))
        throw new FatalError('--root needs a value');
      opts.root = path.resolve(value);
    } else throw new FatalError(`Unknown argument: ${arg}`);
  }

  return opts;
}

/**
 * Lists the libraries with TypeScript that git knows about, each with its tsconfig files.
 * @param {string} root Workspace root.
 * @returns {Map<string, string[]>} Library folder → tsconfig paths, relative to the root and sorted.
 */
function listLibraries(root) {
  let out;
  try {
    out = execFileSync('git', ['ls-files', '-co', '--exclude-standard', '-z', '--', 'libs'], {
      cwd: root,
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
  } catch (error) {
    throw new FatalError(
      `git ls-files failed in ${root}: ${String(error.stderr || error.message).trim()}`
    );
  }
  const files = out
    .split('\0')
    .filter(file => file && fs.existsSync(path.join(root, file)))
    .sort();
  const sources = files.filter(file => TYPESCRIPT_RE.test(file));
  const libraries = new Map(
    files
      .filter(file => path.posix.basename(file) === 'project.json')
      .map(file => path.posix.dirname(file))
      .filter(library => sources.some(source => source.startsWith(`${library}/`)))
      .map(library => [library, []])
  );
  for (const file of files) {
    if (TSCONFIG_RE.test(path.posix.basename(file)))
      libraries.get(path.posix.dirname(file))?.push(file);
  }

  return libraries;
}

/**
 * Resolves the compiler options of one tsconfig, `extends` included.
 * @param {string} root Workspace root.
 * @param {string} file The tsconfig path, relative to the root.
 * @returns {import('typescript').CompilerOptions} The options the compiler would use.
 */
function resolveOptions(root, file) {
  const absolute = path.join(root, file);
  const { config, error } = ts.readConfigFile(absolute, ts.sys.readFile);
  const parsed = error
    ? { options: {}, errors: [error] }
    : ts.parseJsonConfigFileContent(
        config,
        PARSE_HOST,
        path.dirname(absolute),
        undefined,
        absolute
      );
  const failure = parsed.errors.find(({ code }) => !NO_INPUT_CODES.has(code));
  if (failure)
    throw new FatalError(`${file}: ${ts.flattenDiagnosticMessageText(failure.messageText, ' ')}`);

  return parsed.options;
}

/**
 * Checks one library.
 * @param {string} root Workspace root.
 * @param {string} library The library folder, relative to the root.
 * @param {string[]} configs Its tsconfig files, relative to the root.
 * @returns {{ file: string, check: string, detail: string }[]} Its findings.
 */
function checkLibrary(root, library, configs) {
  if (configs.length === 0)
    return [{ file: library, check: 'no-tsconfig', detail: 'the library has no tsconfig*.json' }];

  return configs
    .map(file => ({ file, strict: resolveOptions(root, file).strict }))
    .filter(({ strict }) => strict !== true)
    .map(({ file, strict }) => ({
      file,
      check: 'not-strict',
      detail: `strict resolves to ${strict ?? 'nothing'}`,
    }));
}

/**
 * Runs the check.
 * @param {string[]} argv Arguments after the script name.
 * @returns {number} The exit code.
 */
function main(argv) {
  try {
    const opts = parseArgs(argv);
    if (opts.help) {
      process.stdout.write(
        'Usage: node tools/scripts/check-lib-strict.cjs [--json] [--root <dir>]\n'
      );

      return 0;
    }
    const libraries = listLibraries(opts.root);
    if (libraries.size === 0)
      throw new FatalError(`no library with TypeScript under libs/ in ${opts.root}`);
    const failing = [...libraries]
      .map(([library, configs]) => checkLibrary(opts.root, library, configs))
      .filter(found => found.length > 0);
    const findings = failing.flat();
    if (opts.json) {
      process.stdout.write(`${JSON.stringify({ libraries: libraries.size, findings }, null, 2)}\n`);
    } else if (findings.length === 0) {
      process.stdout.write(
        `✓ check-lib-strict: ${libraries.size} libraries with TypeScript, all strict\n`
      );
    } else {
      for (const { file, check, detail } of findings)
        process.stdout.write(`ERROR ${check} ${file}: ${detail}\n`);
      process.stdout.write(
        `✗ check-lib-strict: ${failing.length} of ${libraries.size} libraries are not strict. ` +
          'Set "strict": true in the compilerOptions of the library\'s tsconfig.json, and no false after it (documentation/nx-architecture.md).\n'
      );
    }

    return findings.length === 0 ? 0 : 1;
  } catch (error) {
    if (!(error instanceof FatalError)) throw error;
    process.stderr.write(`check-lib-strict: ${error.message}\n`);

    return 2;
  }
}

if (require.main === module) process.exitCode = main(process.argv.slice(2));

module.exports = { main };
