#!/usr/bin/env node
/**
 * META-60: tests tools/scripts/check.cjs on fixture workspaces.
 *
 * Each case builds a temporary git repo where the checks of the list are empty scripts, ESLint
 * and lint-delta are the real ones, and Nx is a stub that answers from `nx.json` and notes how it
 * was called. Cases:
 * - exit 0 when everything passes, and what is left for CI is named;
 * - exit 1 for a check of the list, an ESLint error in a changed or untracked file that is not
 *   committed, and a failing test, whose output is the only one shown; an old error in a file the
 *   branch does not touch does not count;
 * - exit 2 for a usage error and for a branch with no merge base;
 * - exit 3 when the deadline expires: the projects that did not end are named, and nothing is
 *   left running; exit 1 when one that did end had failed;
 * - SIGTERM stops everything as well;
 * - Nx gets the base and never `--head`, and Prettier runs with `--all` (META-86).
 *
 * It also fails when a test of tools/scripts is neither in the list nor in EXCEPTIONS, and when
 * ci.yml stops running the list.
 *
 * Run: yarn check:test (CI: the Lint Affected step of .github/workflows/ci.yml).
 */
import { execFileSync, spawn } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';

const ROOT = path.resolve(import.meta.dirname, '../..');
const CHECK = path.join(import.meta.dirname, 'check.cjs');
const { CHECKS } = createRequire(import.meta.url)(CHECK);

/** Tests that are not in the list, each with its reason. */
const EXCEPTIONS = {
  'test-check.mjs': 'ci.yml runs it on its own: a broken check.cjs could not report it',
  'test-pb-hook-scenarios.mjs': 'starts PocketBase; pb-schema-guard.yml runs it',
  'test-pb-schema-check.sh': 'pb-schema-guard.yml runs it',
  'test-pb-schema-export.mjs': 'starts PocketBase; pb-schema-guard.yml runs it',
  'test-pb-tenant-isolation.mjs': 'starts PocketBase; pb-schema-guard.yml runs it',
  'test-tracker-pb-filter.mjs': 'starts PocketBase; ci.yml runs it on its own',
  'test-tracker-pb-isolation.mjs': 'starts PocketBase; ci.yml runs it on its own',
  'test-tracker-pb-schema.mjs': 'starts PocketBase; ci.yml runs it on its own',
};

const ESLINT_CONFIG = `export default [
  { files: ['**/*.ts'], rules: { 'no-debugger': 'error', 'no-unused-vars': 'warn' } },
];
`;
// Prints what `nx run-many --output-style=static` prints: a task when it ends, then a summary.
// A slow project starts a process of its own, as Nx starts Vitest.
const NX_STUB = `#!/usr/bin/env node
const { spawn } = require('child_process');
const fs = require('fs');
const args = process.argv.slice(2);
fs.appendFileSync('nx.log', args.join(' ') + '\\n');
const tests = JSON.parse(fs.readFileSync('nx.json', 'utf8'));
if (args[0] === 'show') console.log(JSON.stringify(Object.keys(tests)));
if (args[0] === 'run-many') {
  for (const [project, result] of Object.entries(tests)) {
    if (result === 'slow') {
      const child = spawn(process.execPath, ['-e', 'setTimeout(() => {}, 60000)'], { stdio: 'inherit' });
      fs.writeFileSync('slow.pid', String(child.pid));
      setTimeout(() => {}, 60000);
      continue;
    }
    console.log('\\n> nx run ' + project + ':test\\n\\noutput of ' + project + '\\n');
    if (result === 'fail') {
      console.log('Warning: command "vitest run" exited with non-zero status code');
      process.exitCode = 1;
    }
  }
  if (!Object.values(tests).includes('slow')) console.log('\\n NX   Ran target test');
}
`;
const GIT_ID = ['-c', 'user.name=check-test', '-c', 'user.email=check-test@example.invalid'];

const failures = [];
const temps = [];
let cases = 0;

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
 * Builds a fixture whose develop has an ESLint error in a file nobody touches.
 * @returns {{ root: string, base: string }} The fixture and its base commit.
 */
function fixture() {
  const root = mkdtempSync(path.join(tmpdir(), 'check-'));
  temps.push(root);
  const eslint = pathToFileURL(path.join(ROOT, 'node_modules/eslint/bin/eslint.js')).href;
  const stubs = CHECKS.map(({ command: [script] }) => [script, '']);
  write(root, {
    ...Object.fromEntries(stubs),
    'node_modules/.bin/nx': NX_STUB,
    'node_modules/.bin/eslint': `import('${eslint}');\n`,
    '.gitignore': 'node_modules\nnx.log\nnx.json\nslow.pid\n',
    'nx.json': '{}',
    'eslint.config.mjs': ESLINT_CONFIG,
    'libs/a/old-error.ts': 'debugger;\n',
    'libs/a/clean.ts': 'export const clean = 1;\n',
  });
  git(root, ['init', '-q', '-b', 'develop']);
  git(root, ['add', '-A']);
  git(root, ['commit', '-q', '--no-verify', '-m', 'base']);
  git(root, ['update-ref', 'refs/remotes/origin/develop', 'HEAD']);

  return { root, base: git(root, ['rev-parse', 'HEAD']) };
}

/**
 * Runs the command on a fixture.
 * @param {string} root The fixture root.
 * @param {string[]} args Its arguments.
 * @param {(child: import('node:child_process').ChildProcess) => void} [onStart] Called once it runs.
 * @returns {Promise<{ status: number, output: string }>} The exit code and what it printed.
 */
function run(root, args, onStart) {
  return new Promise(resolve => {
    const child = spawn(process.execPath, [CHECK, '--root', root, ...args], {
      env: { ...process.env, NX_WORKSPACE_ROOT_PATH: '/nowhere' },
    });
    let output = '';
    for (const stream of [child.stdout, child.stderr])
      stream.setEncoding('utf8').on('data', text => (output += text));
    child.on('close', status => resolve({ status, output }));
    onStart?.(child);
  });
}

/**
 * Checks a run against what is expected.
 * @param {string} name The case.
 * @param {{ status: number, output: string }} result The run.
 * @param {{ status: number, has?: string[], lacks?: string[] }} expected Exit code and texts.
 */
function expect(name, result, { status, has = [], lacks = [] }) {
  cases++;
  const problems = [
    ...(result.status === status ? [] : [`exit ${result.status}, expected ${status}`]),
    ...has.filter(text => !result.output.includes(text)).map(text => `does not say "${text}"`),
    ...lacks.filter(text => result.output.includes(text)).map(text => `says "${text}"`),
  ];
  if (problems.length > 0)
    failures.push(`${name}: ${problems.join('; ')}\n${result.output.replace(/^/gm, '    ')}`);
}

/**
 * Records a plain assertion.
 * @param {string} name The case.
 * @param {boolean} isTrue Whether it holds.
 */
function assert(name, isTrue) {
  cases++;
  if (!isTrue) failures.push(name);
}

/**
 * Tells whether the slow process of a fixture still runs, after a moment to end.
 * @param {string} root The fixture root.
 * @returns {Promise<boolean>} True when it does, or when it never started.
 */
async function isSlowAlive(root) {
  if (!existsSync(path.join(root, 'slow.pid'))) return true;
  const pid = Number(readFileSync(path.join(root, 'slow.pid'), 'utf8'));
  for (let tries = 0; tries < 20; tries++) {
    try {
      process.kill(pid, 0);
    } catch {
      return false;
    }
    await sleep(100);
  }

  return true;
}

const CASES = [
  async () => {
    const { root, base } = fixture();
    write(root, { 'libs/a/clean.ts': 'export const clean = 2;\n' });
    expect('everything passes', await run(root, []), {
      status: 0,
      has: ['1 touched files', '0 affected projects', 'Left for the pre-push hook and CI'],
      lacks: ['Not checked', '✗'],
    });
    const calls = readFileSync(path.join(root, 'nx.log'), 'utf8');
    assert('Nx gets the base', calls.includes(`show projects --affected --base=${base} `));
    assert('Prettier checks the whole repo', calls.split('\n').includes('format:check --all'));
    assert('Nx gets no --head', !calls.includes('--head'));
  },
  async () => {
    const { root } = fixture();
    write(root, {
      'tools/scripts/check-nx-tags.cjs': "console.log('a tag is missing'); process.exit(1);",
      'tools/scripts/test-sync-tasks.sh': 'echo "a doc is wrong"; exit 1',
    });
    const expected = {
      status: 1,
      has: ['a tag is missing', 'a doc is wrong', '2 failed', 'nx-tags:check', 'tasks:test'],
    };
    expect('checks of the list fail', await run(root, []), expected);
    rmSync(path.join(root, 'nx.log'));
    git(root, ['update-ref', '-d', 'refs/remotes/origin/develop']);
    expect('--list fails too, with no base', await run(root, ['--list']), expected);
    assert('--list does not call Nx', !existsSync(path.join(root, 'nx.log')));
  },
  async () => {
    const { root } = fixture();
    write(root, { 'libs/a/clean.ts': 'debugger;\n' });
    expect('an ESLint error that is not committed', await run(root, []), {
      status: 1,
      has: ['no-debugger', 'clean.ts', '1 failed'],
      lacks: ['old-error.ts'],
    });
  },
  async () => {
    const { root } = fixture();
    write(root, { 'libs/a/new.ts': 'debugger;\n' });
    expect('an ESLint error in an untracked file', await run(root, []), {
      status: 1,
      has: ['no-debugger', 'new.ts', '1 failed'],
    });
  },
  async () => {
    const { root } = fixture();
    write(root, { 'nx.json': JSON.stringify({ good: 'pass', bad: 'fail' }) });
    expect('a test fails', await run(root, []), {
      status: 1,
      has: ['2 affected projects', 'output of bad', 'tests of bad', '1 failed'],
      lacks: ['output of good'],
    });
    write(root, { 'nx.json': JSON.stringify({ good: 'pass' }) });
    expect('the tests pass', await run(root, []), { status: 0, has: ['✓ tests'] });
  },
  async () => {
    const { root } = fixture();
    git(root, ['update-ref', '-d', 'refs/remotes/origin/develop']);
    const started = Date.now();
    expect('no merge base', await run(root, []), {
      status: 2,
      has: ['no merge base with origin/develop'],
      lacks: ['✓'],
    });
    assert('an error does not wait for the deadline', Date.now() - started < 60_000);
    expect('--base in its place', await run(root, ['--base', 'HEAD']), { status: 0 });
    expect('an unknown argument', await run(root, ['--fast']), { status: 2, has: ['--fast'] });
    expect('a deadline that is no number', await run(root, ['--deadline', 'soon']), { status: 2 });
  },
  async () => {
    const { root } = fixture();
    write(root, { 'nx.json': JSON.stringify({ late: 'slow' }) });
    const stopped = run(root, [], async child => {
      while (!existsSync(path.join(root, 'slow.pid')) && child.exitCode === null) await sleep(50);
      child.kill('SIGTERM');
    });
    expect('SIGTERM', await stopped, { status: 143, has: ['SIGTERM received'] });
    assert('SIGTERM leaves nothing running', !(await isSlowAlive(root)));
  },
];

// These need the quick checks to end before the deadline, so they do not share the machine with
// the cases above.
const DEADLINE = ['--deadline', '8'];
const DEADLINE_CASES = [
  async () => {
    const { root } = fixture();
    write(root, { 'nx.json': JSON.stringify({ good: 'pass', late: 'slow' }) });
    expect('the deadline expires', await run(root, DEADLINE), {
      status: 3,
      has: ['8 s deadline expired', 'tests of late (1 of 2 projects', 'not everything ran'],
      lacks: ['✗'],
    });
    assert('the deadline leaves nothing running', !(await isSlowAlive(root)));
  },
  async () => {
    const { root } = fixture();
    write(root, { 'nx.json': JSON.stringify({ bad: 'fail', late: 'slow' }) });
    expect('the deadline expires after a failure', await run(root, DEADLINE), {
      status: 1,
      has: ['tests of bad', 'output of bad', 'tests of late'],
    });
  },
];

const listed = new Set(CHECKS.map(({ command: [script] }) => path.basename(script)));
const tests = readdirSync(import.meta.dirname).filter(file =>
  /^test-.+\.(mjs|cjs|js|sh)$/.test(file)
);
for (const file of tests)
  assert(
    `${file} is neither in CHECKS (check.cjs) nor in EXCEPTIONS (test-check.mjs)`,
    listed.has(file) !== file in EXCEPTIONS
  );
for (const file of Object.keys(EXCEPTIONS))
  assert(`EXCEPTIONS names ${file}, which does not exist`, tests.includes(file));
for (const { command } of CHECKS)
  assert(
    `CHECKS names ${command[0]}, which does not exist`,
    existsSync(path.join(ROOT, command[0]))
  );
const ciLines = readFileSync(path.join(ROOT, '.github/workflows/ci.yml'), 'utf8')
  .split('\n')
  .map(line => line.trim());
for (const command of ['test-check.mjs', 'check.cjs --list'])
  assert(
    `ci.yml does not run \`node tools/scripts/${command}\``,
    ciLines.includes(`node tools/scripts/${command}`)
  );

try {
  await Promise.all(CASES.map(test => test()));
  await Promise.all(DEADLINE_CASES.map(test => test()));
} finally {
  for (const dir of temps) rmSync(dir, { recursive: true, force: true });
}

if (failures.length > 0) {
  console.error(`✗ check: ${failures.length} of ${cases} assertions failed\n`);
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}
console.log(`✓ check: ${cases} assertions passed`);
