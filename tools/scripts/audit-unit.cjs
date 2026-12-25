#!/usr/bin/env node
/**
 * META-49 — a fix of the task-audit skill may not outgrow its scope.
 *
 * Each approved finding is one unit: it names the files its fix may touch
 * before the fix starts. `start` records those files and the state of the
 * checkout; `check` compares the checkout with that record and fails when any
 * other file changed, so the fix is reported instead of committed.
 *
 * - The state is every file that differs from HEAD, untracked ones included,
 *   with a hash of its content. A list of changed files would not do: the
 *   audit works on uncommitted changes, so a file can be changed already when
 *   the unit starts, and changed again by it.
 * - One unit at a time, in tmp/audit-unit.json (ignored by git). `start`
 *   refuses while a unit is open, so its scope cannot be widened by starting
 *   it again. A `check` that passes closes it.
 * - `check --unchanged` is for a unit that is handed back after three failed
 *   tries: it passes when every file is as it was at the start. The script
 *   never restores a file; whoever made the edits undoes them.
 * - A unit is checked before its commit: when HEAD moved, `check` fails.
 *
 * It does not see files that git ignores, nor inside another checkout nested in
 * this one, and it stops carelessness, not a session set on getting round it.
 *
 * Usage:
 *   node tools/scripts/audit-unit.cjs start <unit> --allow <file>... [--root <dir>]
 *   node tools/scripts/audit-unit.cjs check [--unchanged] [--root <dir>]
 *
 * Files are relative to the root of the repo. A file the fix creates is
 * listed as well; a folder is refused.
 *
 * Exit codes: 0 passed; 1 the unit went out of its scope, changed nothing or
 * was not undone; 2 usage, git or file error.
 */

const { execFileSync } = require('child_process');
const { createHash } = require('crypto');
const fs = require('fs');
const path = require('path');

const REPO_ROOT = path.resolve(__dirname, '..', '..');
const RECORD = 'tmp/audit-unit.json';
const USAGE = [
  'Usage: node tools/scripts/audit-unit.cjs start <unit> --allow <file>... [--root <dir>]',
  '       node tools/scripts/audit-unit.cjs check [--unchanged] [--root <dir>]',
  '',
].join('\n');

/**
 * Parses the command line.
 * @param {string[]} argv Arguments after the script name.
 * @returns {{ command: string, unit: string, allow: string[], isUndone: boolean, root: string, help: boolean }} The options.
 */
function parseArgs(argv) {
  const opts = {
    command: '',
    unit: '',
    allow: [],
    isUndone: false,
    root: REPO_ROOT,
    help: false,
  };
  const words = [];
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') opts.help = true;
    else if (arg === '--unchanged') opts.isUndone = true;
    else if (arg === '--allow') {
      while (argv[i + 1] !== undefined && !argv[i + 1].startsWith('--')) opts.allow.push(argv[++i]);
    } else if (arg === '--root') {
      if (argv[i + 1] === undefined || argv[i + 1].startsWith('--'))
        throw new Error('--root needs a value');
      opts.root = path.resolve(argv[++i]);
    } else if (arg.startsWith('-')) throw new Error(`Unknown argument: ${arg}`);
    else words.push(arg);
  }
  if (opts.help) return opts;

  const [command, unit, ...rest] = words;
  if (command === 'start') {
    if (!unit) throw new Error('start needs the name of the unit');
    if (opts.allow.length === 0) throw new Error('start needs --allow <file>...');
    if (opts.isUndone) throw new Error('--unchanged goes with check');
    if (rest.length > 0) throw new Error(`Unknown argument: ${rest[0]}`);
  } else if (command === 'check') {
    if (unit) throw new Error(`check takes no unit, one is open at a time: ${unit}`);
    if (opts.allow.length > 0) throw new Error('--allow goes with start');
  } else {
    throw new Error(command ? `Unknown command: ${command}` : 'start or check?');
  }

  return { ...opts, command, unit: unit ?? '' };
}

/**
 * Runs git in the workspace.
 * @param {string} root Workspace root.
 * @param {string[]} args Git arguments.
 * @returns {string} Its stdout.
 */
function git(root, args) {
  try {
    return execFileSync('git', args, {
      cwd: root,
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
  } catch (error) {
    throw new Error(
      `git ${args.join(' ')} failed: ${String(error.stderr || error.message).trim()}`
    );
  }
}

/**
 * Describes what is on disk at a path.
 * @param {string} file Absolute path.
 * @returns {string} The kind and a hash of the content, or `absent`.
 */
function fingerprint(file) {
  const stats = fs.lstatSync(file, { throwIfNoEntry: false });
  if (!stats) return 'absent';
  if (stats.isDirectory()) return 'folder';
  const isLink = stats.isSymbolicLink();
  const hash = createHash('sha256')
    .update(isLink ? fs.readlinkSync(file) : fs.readFileSync(file))
    .digest('hex');
  if (isLink) return `link ${hash}`;

  return `${stats.mode & 0o111 ? 'executable' : 'file'} ${hash}`;
}

/**
 * Reads the state of the checkout.
 * @param {string} root Workspace root.
 * @returns {{ head: string, files: Record<string, string> }} HEAD, and the fingerprint of each file that differs from it.
 */
function readState(root) {
  const list = args => git(root, args).split('\0').filter(Boolean);
  const files = new Set([
    ...list(['diff', '--name-only', '--no-renames', '-z', 'HEAD', '--']),
    ...list(['ls-files', '--others', '--exclude-standard', '-z']),
  ]);
  files.delete(RECORD);

  return {
    head: git(root, ['rev-parse', '--verify', 'HEAD']).trim(),
    files: Object.fromEntries(
      [...files].sort().map(file => [file, fingerprint(path.join(root, file))])
    ),
  };
}

/**
 * Turns an allowed path into the form git prints.
 * @param {string} root Workspace root.
 * @param {string} file The path as given.
 * @returns {string} The path from the root, with forward slashes.
 */
function allowedFile(root, file) {
  const relative = path.relative(root, path.resolve(root, file));
  if (!relative || relative === '..' || relative.startsWith(`..${path.sep}`))
    throw new Error(`${file} is not a file of ${root}`);
  if (
    file.endsWith('/') ||
    fs.statSync(path.join(root, relative), { throwIfNoEntry: false })?.isDirectory()
  )
    throw new Error(`${file} is a folder: name the files the fix may touch`);

  return relative.split(path.sep).join('/');
}

/**
 * Opens a unit.
 * @param {{ unit: string, allow: string[], root: string }} opts The options.
 * @returns {number} The exit code.
 */
function start({ unit, allow, root }) {
  const record = path.join(root, RECORD);
  if (fs.existsSync(record)) {
    const open = readRecord(root);
    throw new Error(
      `unit "${open.unit}" is still open and its scope does not change. Close it with check, or ` +
        `undo its edits and close it with check --unchanged. If it is left from another session, delete ${RECORD}`
    );
  }
  const files = [...new Set(allow.map(file => allowedFile(root, file)))].sort();
  const state = readState(root);
  fs.mkdirSync(path.dirname(record), { recursive: true });
  fs.writeFileSync(record, `${JSON.stringify({ unit, allow: files, ...state }, null, 2)}\n`);
  process.stdout.write(
    `✓ audit-unit: "${unit}" started; it may touch\n${files.map(file => `  ${file}\n`).join('')}`
  );

  return 0;
}

/**
 * Reads the record of the open unit.
 * @param {string} root Workspace root.
 * @returns {{ unit: string, allow: string[], head: string, files: Record<string, string> }} The record.
 */
function readRecord(root) {
  const record = path.join(root, RECORD);
  if (!fs.existsSync(record)) throw new Error('no unit is open; run start first');
  try {
    const { unit, allow, head, files } = JSON.parse(fs.readFileSync(record, 'utf8'));
    if (typeof unit !== 'string' || !Array.isArray(allow) || !head || !files)
      throw new Error('a field is missing');

    return { unit, allow, head, files };
  } catch (error) {
    throw new Error(`${RECORD} cannot be read: ${error.message}`);
  }
}

/**
 * Compares the checkout with the record of the open unit, and closes it when it passes.
 * @param {{ isUndone: boolean, root: string }} opts The options.
 * @returns {number} The exit code.
 */
function check({ isUndone, root }) {
  const { unit, allow, head, files } = readRecord(root);
  const now = readState(root);
  const fail = (reason, list = []) => {
    process.stdout.write(
      `✗ audit-unit: "${unit}" ${reason}\n${list.map(file => `  ${file}\n`).join('')}`
    );

    return 1;
  };
  if (now.head !== head)
    return fail(
      `cannot be checked: HEAD moved from ${head.slice(0, 8)} to ${now.head.slice(0, 8)} since it ` +
        'started. A unit is checked before its commit'
    );

  // A file missing from a state is as HEAD has it, and HEAD is the same in both.
  const changed = [...new Set([...Object.keys(files), ...Object.keys(now.files)])]
    .filter(file => files[file] !== now.files[file])
    .sort();
  const outside = changed.filter(file => !allow.includes(file));

  if (isUndone && changed.length > 0) return fail('is not undone; still changed:', changed);
  if (outside.length > 0) return fail('changed files outside its scope:', outside);
  if (!isUndone && changed.length === 0)
    return fail('changed no file. To hand it back as it was, run check --unchanged');

  fs.rmSync(path.join(root, RECORD));
  process.stdout.write(
    isUndone
      ? `✓ audit-unit: "${unit}" undone, every file is as it was; closed\n`
      : `✓ audit-unit: "${unit}" stayed in its scope; closed. It changed\n${changed.map(file => `  ${file}\n`).join('')}`
  );

  return 0;
}

/**
 * Runs the command.
 * @param {string[]} argv Arguments after the script name.
 * @returns {number} The exit code.
 */
function main(argv) {
  try {
    const opts = parseArgs(argv);
    if (opts.help) {
      process.stdout.write(USAGE);

      return 0;
    }

    return opts.command === 'start' ? start(opts) : check(opts);
  } catch (error) {
    process.stderr.write(`✗ audit-unit: ${error.message}\n`);

    return 2;
  }
}

process.exitCode = main(process.argv.slice(2));
