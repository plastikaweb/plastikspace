#!/usr/bin/env node
/**
 * META-48: the risk lane of a file, as tools/risk-lanes.json maps it. The one reader of that map:
 * .claude/hooks/guard.sh asks before an edit in lane 3, .claude/hooks/stop-check.mjs reports what
 * a branch changed in lanes 2 and 3, and task-audit decides with it whether to run.
 *
 * A file takes the highest lane among the rules that hold it, 1 when none does. FLOOR keeps the
 * control itself in lane 3 whatever the map says. A path is matched from the root of the checkout
 * that holds it (a worktree has its own), without case, as macOS reads it, both as written and as
 * resolved through links. A file outside this repository has no lane.
 *
 *   node tools/scripts/risk-lanes.mjs <path>...        the lane of each path
 *   node tools/scripts/risk-lanes.mjs --base <ref>     of what its checkout changed since <ref>
 *   node tools/scripts/risk-lanes.mjs --guard <path>   one line: lane=1, lane=2 or lane=3 <reason>
 *
 * Test: yarn risk-lanes:test.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const MAP_PATH = 'tools/risk-lanes.json';
const OWN_ROOT = path.resolve(import.meta.dirname, '../..');
// A caller's git variables would make git answer for another checkout.
const GIT_ENV = Object.fromEntries(
  Object.entries(process.env).filter(
    ([key]) => !/^GIT_(DIR|WORK_TREE|COMMON_DIR|INDEX_FILE)$/.test(key)
  )
);

const git = (root, args) => {
  const result = spawnSync('git', ['-C', root, ...args], {
    encoding: 'utf8',
    env: GIT_ENV,
    maxBuffer: 64 * 1024 * 1024,
  });
  if (result.status !== 0)
    throw new Error(`git ${args[0]}: ${(result.stderr || String(result.error)).trim()}`);

  return result.stdout;
};

/**
 * A pattern of the map as an expression over a whole path from the root. It knows `**` (any
 * depth), `*` and `?` (within a folder) and `{a,b}`; every other character is itself.
 * @param {string} glob The pattern.
 * @returns {RegExp} The expression, which ignores case.
 */
export function globToRegExp(glob) {
  let source = '';
  let depth = 0;
  for (let i = 0; i < glob.length; i++) {
    const char = glob[i];
    if (char === '*' && glob[i + 1] === '*') {
      // `**/` is any number of folders, none included.
      const isFolder = glob[i + 2] === '/';
      source += isFolder ? '(?:.*/)?' : '.*';
      i += isFolder ? 2 : 1;
    } else if (char === '*') source += '[^/]*';
    else if (char === '?') source += '[^/]';
    else if (char === '{') {
      source += '(?:';
      depth++;
    } else if (char === '}' && depth > 0) {
      source += ')';
      depth--;
    } else if (char === ',' && depth > 0) source += '|';
    else source += char.replace(/[.+^${}()|[\]\\]/g, '\\$&');
  }
  if (depth > 0) throw new Error(`unclosed brace in "${glob}"`);

  return new RegExp(`^${source}$`, 'i');
}

const isText = value => typeof value === 'string' && value.length > 0;
const isList = value => Array.isArray(value) && value.every(isText);

const compileRule = (rule, index) => {
  const { lane, label, requires, paths, except = [] } = rule ?? {};
  const isWhole = isText(label) && isText(requires) && isList(paths) && isList(except);
  if ((lane !== 2 && lane !== 3) || !isWhole || paths.length === 0)
    throw new Error(`rule ${index + 1} needs lane 2 or 3, a label, requires and paths`);

  return {
    lane,
    label,
    requires,
    paths: paths.map(globToRegExp),
    except: except.map(globToRegExp),
  };
};

/**
 * The rules of a map. One that does not read as a map throws: a rule dropped in silence would
 * lower a lane.
 * @param {string} text The JSON of the map.
 * @returns {object[]} The rules, their patterns compiled.
 */
export function parseMap(text) {
  const { rules } = JSON.parse(text);
  if (!Array.isArray(rules) || rules.length === 0) throw new Error('the map has no rules');

  return rules.map(compileRule);
}

/**
 * The rules of the map of a checkout.
 * @param {string} root The root of the checkout.
 * @returns {object[]} The rules.
 */
export function readMap(root) {
  return parseMap(fs.readFileSync(path.join(root, MAP_PATH), 'utf8'));
}

// Lane 3 whatever a map says: a change to the control cannot lower its own lane.
const FLOOR = [
  compileRule(
    {
      lane: 3,
      label: 'The risk lanes themselves',
      requires: "yarn risk-lanes:test and yarn guard:test green and the owner's approval",
      paths: [
        MAP_PATH,
        'tools/scripts/risk-lanes.mjs',
        '.claude/hooks/guard.sh',
        '.claude/hooks/stop-check.mjs',
        '.claude/settings*.json',
      ],
    },
    0
  ),
];

/**
 * The lane of a path from the root of a checkout.
 * @param {string} file The path, with forward slashes.
 * @param {object[]} rules The rules of a map.
 * @returns {{ lane: number, rule: object | null }} The lane and the first rule that gives it.
 */
export function laneOf(file, rules) {
  let found = { lane: 1, rule: null };
  for (const rule of [...rules, ...FLOOR]) {
    const isHeld =
      rule.paths.some(pattern => pattern.test(file)) &&
      !rule.except.some(pattern => pattern.test(file));
    if (isHeld && rule.lane > found.lane) found = { lane: rule.lane, rule };
  }

  return found;
}

/** The root of the checkout that holds a path: its nearest folder with a `.git`. */
const checkoutOf = file => {
  for (let dir = path.dirname(file); ; dir = path.dirname(dir)) {
    if (fs.existsSync(path.join(dir, '.git'))) return dir;
    if (dir === path.dirname(dir)) return null;
  }
};

// The main checkout and its worktrees share one git folder; another repository has its own.
const gitFolderOf = root =>
  fs.statSync(git(root, ['rev-parse', '--path-format=absolute', '--git-common-dir']).trim());

const isThisRepository = root => {
  const theirs = gitFolderOf(root);
  const own = gitFolderOf(OWN_ROOT);

  return theirs.dev === own.dev && theirs.ino === own.ino;
};

/** A path through its links; of a new file, through the links of the folders that exist. */
const realPathOf = file => {
  const tail = [];
  for (let head = file; ; head = path.dirname(head)) {
    try {
      return path.join(fs.realpathSync.native(head), ...tail);
    } catch {
      if (head === path.dirname(head)) return file;
      tail.unshift(path.basename(head));
    }
  }
};

/**
 * The lane of a file on disk, which need not exist yet: the higher of its path as written and
 * as resolved through links.
 * @param {string} file The path, absolute or from the current folder.
 * @param {() => object[]} loadRules Gives the rules; not called for a file outside the repository.
 * @returns {{ lane: number, rule: object | null }} The lane and its rule.
 */
export function laneOfFile(file, loadRules) {
  const written = path.resolve(file);
  let found = { lane: 1, rule: null };
  let rules;
  for (const candidate of new Set([written, realPathOf(written)])) {
    const root = checkoutOf(candidate);
    if (!root || !isThisRepository(root)) continue;
    rules ??= loadRules();
    const here = laneOf(path.relative(root, candidate), rules);
    if (here.lane > found.lane) found = here;
  }

  return found;
}

/** The files that differ from a ref, deleted and untracked ones included. */
const changedSince = (root, ref) => {
  const list = args => git(root, args).split('\0').filter(Boolean);

  return [
    ...new Set([
      ...list(['diff', '--name-only', '--no-renames', '-z', ref, '--']),
      ...list(['ls-files', '--others', '--exclude-standard', '-z']),
    ]),
  ];
};

// What guard.sh reads. It always answers: what cannot be read is asked about.
const guardVerdict = file => {
  try {
    if (!file) throw new Error('no file path');
    const { lane, rule } = laneOfFile(file, () => readMap(OWN_ROOT));

    return lane < 3
      ? `lane=${lane}`
      : `lane=3 risk lane 3 (${rule.label}): needs ${rule.requires}.`;
  } catch (error) {
    const reason = error.message.split('\n')[0];

    return `lane=3 the risk lanes could not be read (${reason}). Confirm this edit by hand, and run yarn risk-lanes:test.`;
  }
};

const table = entries => {
  const sorted = [...entries].sort((a, b) => b.lane - a.lane || a.file.localeCompare(b.file));
  const rules = new Set(sorted.map(entry => entry.rule).filter(Boolean));

  return [
    ...sorted.map(({ lane, file }) => `${lane}  ${file}`),
    ...(rules.size > 0 ? [''] : []),
    ...[...rules].map(rule => `lane ${rule.lane}, ${rule.label}: needs ${rule.requires}`),
  ].join('\n');
};

const run = ([first, ...rest]) => {
  if (first === '--guard') return guardVerdict(rest[0]);
  if (first === '--base' && rest[0]) {
    const rules = readMap(OWN_ROOT);

    return table(changedSince(OWN_ROOT, rest[0]).map(file => ({ file, ...laneOf(file, rules) })));
  }
  if (!first || first.startsWith('--'))
    throw new Error('usage: risk-lanes.mjs <path>... | --base <ref> | --guard <path>');
  let rules;
  const loadRules = () => (rules ??= readMap(OWN_ROOT));

  return table([first, ...rest].map(file => ({ file, ...laneOfFile(file, loadRules) })));
};

const isRunAsScript =
  process.argv[1] &&
  fs.existsSync(process.argv[1]) &&
  fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url);

if (isRunAsScript) {
  try {
    process.stdout.write(`${run(process.argv.slice(2))}\n`);
  } catch (error) {
    process.stderr.write(`risk-lanes: ${error.message}\n`);
    process.exitCode = 1;
  }
}
