#!/usr/bin/env node
/**
 * META-49: tests tools/scripts/audit-unit.cjs on fixture repos.
 *
 * Each case builds a temporary git repo, opens a unit with `start`, changes files and runs
 * `check`:
 * - a fix inside its scope passes and closes the unit; one that edits, creates, deletes or
 *   renames another file fails, names it and leaves the unit open;
 * - what was changed before the unit started does not count, and changing it again does;
 * - `--unchanged` passes only when every file is as it was at the start;
 * - a unit that changed nothing, or whose HEAD moved, fails;
 * - a second `start` while a unit is open, and usage errors, exit 2.
 *
 * Run: yarn audit-unit:test (CI: the Lint Affected step of .github/workflows/ci.yml).
 */
import { execFileSync, spawnSync } from 'node:child_process';
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const SCRIPT = path.join(import.meta.dirname, 'audit-unit.cjs');
const RECORD = 'tmp/audit-unit.json';
const BASE_FILES = {
  'src/a.ts': 'export const a = 1;\n',
  'src/b.ts': 'export const b = 1;\n',
  'src/con espacio é.ts': 'export const c = 1;\n',
};
const GIT_ID = [
  '-c',
  'user.name=audit-unit-test',
  '-c',
  'user.email=audit-unit-test@example.invalid',
];

const failures = [];
const temps = [];

/**
 * Writes files under a root.
 * @param {string} root The root.
 * @param {Record<string, string>} files Path → content.
 */
function write(root, files) {
  for (const [file, content] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    writeFileSync(path.join(root, file), content);
  }
}

/**
 * Runs git in a fixture.
 * @param {string} root The fixture root.
 * @param {string[]} args Git arguments.
 * @returns {string} Its stdout.
 */
function git(root, args) {
  return execFileSync('git', [...GIT_ID, ...args], { cwd: root, encoding: 'utf8' }).trim();
}

/**
 * Builds a fixture repo with the base files committed. Nothing is ignored, so the record of the
 * unit has to be left out by the script itself.
 * @returns {string} The root.
 */
function fixture() {
  const root = mkdtempSync(path.join(tmpdir(), 'audit-unit-'));
  temps.push(root);
  git(root, ['init', '-q']);
  write(root, BASE_FILES);
  git(root, ['add', '-A']);
  git(root, ['commit', '-q', '-m', 'base']);

  return root;
}

/**
 * Runs the script on a fixture.
 * @param {string} root The fixture root.
 * @param {string[]} args Its arguments.
 * @returns {{ status: number | null, stdout: string, stderr: string }} The result.
 */
function run(root, args) {
  return spawnSync(process.execPath, [SCRIPT, ...args, '--root', root], { encoding: 'utf8' });
}

/**
 * Records a case.
 * @param {string} name The case name.
 * @param {string | null} problem What went wrong, or null.
 */
function verdict(name, problem) {
  if (problem) failures.push(`${name}: ${problem}`);
  else console.log(`✓ ${name}`);
}

/**
 * Starts a unit that may touch src/a.ts, changes the fixture and checks the unit.
 * @param {string} name The case name.
 * @param {{ before?: (root: string) => void, fix: (root: string) => void, args?: string[], allow?: string[], status: number, listed?: string[], says?: RegExp }} scenario What is there before the unit, what the fix does, the arguments of check, the files allowed, and the expected exit code, files listed and text.
 */
function expectCheck(name, { before, fix, args = [], allow, status, listed = [], says }) {
  const root = fixture();
  before?.(root);
  const started = run(root, ['start', 'unit-1', '--allow', ...(allow ?? ['src/a.ts'])]);
  if (started.status !== 0) {
    verdict(name, `start exited ${started.status}: ${started.stderr.trim()}`);

    return;
  }
  fix(root);
  const result = run(root, ['check', ...args]);
  const files = result.stdout
    .split('\n')
    .filter(line => line.startsWith('  '))
    .map(line => line.trim());
  const isOpen = existsSync(path.join(root, RECORD));
  const problems = [
    result.status !== status && `exit ${result.status}, expected ${status}`,
    JSON.stringify(files) !== JSON.stringify(listed) &&
      `listed ${JSON.stringify(files)}, expected ${JSON.stringify(listed)}`,
    says && !says.test(result.stdout) && `"${result.stdout.trim()}" does not match ${says}`,
    isOpen !== (status !== 0) && `the unit is ${isOpen ? 'open' : 'closed'}`,
  ].filter(Boolean);
  verdict(name, problems.length > 0 ? `${problems.join('; ')} ${result.stderr.trim()}` : null);
}

/**
 * Runs the script and expects exit 2 with a message.
 * @param {string} name The case name.
 * @param {string} root The fixture root.
 * @param {string[]} args Its arguments.
 * @param {RegExp} message What stderr must say.
 */
function expectFatal(name, root, args, message) {
  const result = run(root, args);
  verdict(
    name,
    result.status === 2 && message.test(result.stderr)
      ? null
      : `exit ${result.status}, stderr "${result.stderr.trim()}"; expected exit 2 and ${message}`
  );
}

const editA = root => write(root, { 'src/a.ts': 'export const a = 2;\n' });
const editB = root => write(root, { 'src/b.ts': 'export const b = 2;\n' });
const both = (...steps) => {
  return root => steps.forEach(step => step(root));
};

try {
  expectCheck('a fix inside its scope passes and closes the unit', {
    fix: editA,
    status: 0,
    listed: ['src/a.ts'],
  });
  expectCheck('a file the fix creates passes when it is allowed', {
    allow: ['src/a.ts', './src/new.spec.ts'],
    fix: root => write(root, { 'src/new.spec.ts': '' }),
    status: 0,
    listed: ['src/new.spec.ts'],
  });
  expectCheck('a path with spaces and accents is matched', {
    allow: ['src/con espacio é.ts'],
    fix: root => write(root, { 'src/con espacio é.ts': '' }),
    status: 0,
    listed: ['src/con espacio é.ts'],
  });
  expectCheck('editing another file fails and leaves the unit open', {
    fix: both(editA, editB),
    status: 1,
    listed: ['src/b.ts'],
    says: /outside its scope/,
  });
  expectCheck('staging the other file does not hide it', {
    fix: both(editB, root => git(root, ['add', '-A'])),
    status: 1,
    listed: ['src/b.ts'],
  });
  expectCheck('creating another file fails', {
    fix: both(editA, root => write(root, { 'src/extra.ts': '' })),
    status: 1,
    listed: ['src/extra.ts'],
  });
  expectCheck('deleting another file fails', {
    fix: both(editA, root => rmSync(path.join(root, 'src/b.ts'))),
    status: 1,
    listed: ['src/b.ts'],
  });
  expectCheck('renaming an allowed file fails on its new name', {
    fix: root => renameSync(path.join(root, 'src/a.ts'), path.join(root, 'src/z.ts')),
    status: 1,
    listed: ['src/z.ts'],
  });
  expectCheck('making another file executable fails', {
    fix: both(editA, root => chmodSync(path.join(root, 'src/b.ts'), 0o755)),
    status: 1,
    listed: ['src/b.ts'],
  });

  expectCheck('changes from before the unit do not count', {
    before: both(editB, root => write(root, { 'src/draft.ts': 'draft\n' })),
    fix: editA,
    status: 0,
    listed: ['src/a.ts'],
  });
  expectCheck('changing again a file that was already changed fails', {
    before: editB,
    fix: both(editA, root => write(root, { 'src/b.ts': 'export const b = 3;\n' })),
    status: 1,
    listed: ['src/b.ts'],
  });
  expectCheck('changing again an untracked file fails', {
    before: root => write(root, { 'src/draft.ts': 'draft\n' }),
    fix: both(editA, root => write(root, { 'src/draft.ts': 'other\n' })),
    status: 1,
    listed: ['src/draft.ts'],
  });
  expectCheck('taking back to HEAD a change from before the unit fails', {
    before: editB,
    fix: both(editA, root => write(root, { 'src/b.ts': BASE_FILES['src/b.ts'] })),
    status: 1,
    listed: ['src/b.ts'],
  });

  expectCheck('a unit that changed nothing fails', {
    fix: () => {},
    status: 1,
    says: /changed no file/,
  });
  expectCheck('--unchanged passes when the edits are undone', {
    before: editB,
    fix: both(editA, root => write(root, { 'src/a.ts': BASE_FILES['src/a.ts'] })),
    args: ['--unchanged'],
    status: 0,
  });
  expectCheck('--unchanged fails on a change inside the scope', {
    fix: editA,
    args: ['--unchanged'],
    status: 1,
    listed: ['src/a.ts'],
    says: /not undone/,
  });
  expectCheck('a commit inside the unit fails', {
    fix: both(editA, root => git(root, ['commit', '-q', '-a', '-m', 'fix'])),
    status: 1,
    says: /HEAD moved/,
  });

  const open = fixture();
  expectFatal('check with no open unit stops with exit 2', open, ['check'], /no unit is open/);
  run(open, ['start', 'unit-1', '--allow', 'src/a.ts']);
  expectFatal(
    'an open unit is not started again with a wider scope',
    open,
    ['start', 'unit-1', '--allow', 'src/a.ts', 'src/b.ts'],
    /"unit-1" is still open/
  );
  write(open, { [RECORD]: '{' });
  expectFatal('a broken record stops with exit 2', open, ['check'], /cannot be read/);

  const usage = fixture();
  expectFatal(
    'a folder is refused',
    usage,
    ['start', 'u', '--allow', 'src'],
    /src is a folder: name the files/
  );
  expectFatal(
    'a file outside the repo is refused',
    usage,
    ['start', 'u', '--allow', '../x.ts'],
    /is not a file of/
  );
  expectFatal('start without files is refused', usage, ['start', 'u'], /needs --allow/);
  expectFatal('an unknown argument is refused', usage, ['check', '--nope'], /Unknown argument/);
  expectFatal('no command is refused', usage, [], /start or check/);
} finally {
  temps.forEach(dir => rmSync(dir, { recursive: true, force: true }));
}

if (failures.length > 0) {
  console.error(`\n✗ audit-unit tests: ${failures.length} failed\n- ${failures.join('\n- ')}`);
  process.exitCode = 1;
} else {
  console.log('\n✓ audit-unit tests passed');
}
