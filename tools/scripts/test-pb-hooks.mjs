#!/usr/bin/env node
/**
 * META-64: tests tools/scripts/check-pb-hooks.cjs.
 *
 * - Fixture workspaces in temporary git repos (files left untracked, as the
 *   check lists them with `git ls-files -co`): a clean hook that holds every
 *   near miss, one fixture per rule, the allow markers, --files routing, the
 *   JSON and text output and the fatal cases (exit 2).
 * - The real tree passes.
 *
 * The check runs in the pre-commit, so the clean fixture matters as much as the
 * failing ones: a false positive there blocks commits.
 *
 * Run: yarn pb-hooks:test (CI: the Lint Affected step of .github/workflows/ci.yml).
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const CHECK = path.join(import.meta.dirname, 'check-pb-hooks.cjs');
const DIR = 'apps/eco-pocketbase/pocketbase/pb_hooks';
const HOOK = `${DIR}/probe.pb.js`;
const failures = [];
const temps = [];

/**
 * Builds a fixture workspace in a new git repo.
 * @param {Record<string, string>} files Path → content.
 * @returns {string} The workspace root.
 */
function workspace(files) {
  const root = mkdtempSync(path.join(tmpdir(), 'pb-hooks-'));
  temps.push(root);
  execFileSync('git', ['init', '-q'], { cwd: root });
  for (const [file, content] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    writeFileSync(path.join(root, file), content);
  }

  return root;
}

/**
 * Runs the check.
 * @param {string[]} args Its arguments.
 * @returns {{ status: number | null, stdout: string, stderr: string }} The result.
 */
function run(args) {
  return spawnSync(process.execPath, [CHECK, ...args], { encoding: 'utf8' });
}

/**
 * Runs the check with --json on a fixture and compares the findings.
 * @param {string} name The case name.
 * @param {Record<string, string>} files The fixture files.
 * @param {number} status The expected exit code.
 * @param {string[]} expected The expected findings, as `rule file:line`.
 * @param {string[]} [args] Extra arguments, such as --files.
 * @returns {{ files: string[], findings: object[] } | undefined} The report, when the exit code matched.
 */
function expectFindings(name, files, status, expected, args = []) {
  const result = run(['--json', '--root', workspace(files), ...args]);
  if (result.status !== status) {
    failures.push(
      `${name}: exit ${result.status}, expected ${status}. ${result.stdout.trim()} ${result.stderr.trim()}`
    );

    return undefined;
  }
  const report = JSON.parse(result.stdout);
  const found = report.findings.map(({ rule, file, line }) => `${rule} ${file}:${line}`).sort();
  if (JSON.stringify(found) !== JSON.stringify([...expected].sort())) {
    failures.push(`${name}: found [${found.join(', ')}], expected [${expected.join(', ')}]`);
  } else {
    console.log(`✓ ${name}`);
  }

  return report;
}

/**
 * Runs the check on a fixture that must stop with exit 2.
 * @param {string} name The case name.
 * @param {string[]} args Its arguments.
 * @param {RegExp} message What stderr must say.
 */
function expectFatal(name, args, message) {
  const result = run(args);
  if (result.status !== 2 || !message.test(result.stderr)) {
    failures.push(
      `${name}: exit ${result.status}, stderr "${result.stderr.trim()}"; expected exit 2 and ${message}`
    );
  } else {
    console.log(`✓ ${name}`);
  }
}

// Every near miss of the three rules, in one hook that must pass.
const CLEAN = `/// <reference path="../pb_data/types.d.ts" />
// A top-level function passed by name is the handler itself: allowed.
function namedHandler(e) {
  const helper = (value) => String(value).trim();
  e.record.set('name', helper(e.record.getString('name')));

  return e.next();
}
onRecordCreateRequest(namedHandler, 'users');
onRecordUpdateRequest(namedHandler, 'users');

onRecordUpdate((event) => {
  // The event parameter may have any name; PocketBase globals are not declarations of the file.
  if (event.record.getString('status') === 'DONE') {
    throw new BadRequestError('Closed.');
  }
  try {
    $app.findRecordById('tenants', event.record.getString('tenant'));
  } catch (err) {
    // A comment-only catch is deliberate.
  }
  try {
    JSON.parse('{}');
  } catch (_) {}
  let date;
  try {
    date = new Date(event.record.getString('when'));
  } catch (err) {
    date = new Date();
  }
  try {
    event.app.save(event.record);
  } catch (err) {
    console.error('save failed', String(err));
    event.app.logger().error('save failed', 'error', String(err));
  }
  void date;
  event.next();
}, 'requests');

onRecordUpdateExecute((e) => {
  // e.next() reached through a function declared inside the handler.
  const writeWithoutMail = () => {
    e.next();
  };
  if (e.record.getString('reply') === '') {
    writeWithoutMail();

    return;
  }
  try {
    e.next();
  } catch (err) {
    e.app.logger().error('send failed', 'error', String(err));
    throw err;
  }
}, 'requests');

onRecordDelete((e) => {
  // A catch after next() has run swallows nothing of it.
  e.next();
  try {
    e.app.logger().info('deleted', 'id', e.record.id);
  } catch (err) {
    e.app.logger().error('log failed', 'error', String(err));
  }
}, 'requests');

cronAdd('tidy', '0 3 * * *', () => {
  // A cron needs no next(), and a local helper is fine.
  const keep = (n) => n > 0;
  try {
    keep(1);
  } catch (err) {
    $app.logger().warn('tidy failed', 'error', String(err));
  }
});

routerAdd('GET', '/api/probe', (e) => e.json(200, { ok: true }));
`;

const TOP_LEVEL = `const LIMIT = 3;
function isValidNif(value) {
  return value.length === 9;
}
class Box {}

onRecordCreateRequest((e) => {
  if (!isValidNif(e.record.getString('nif'))) throw new BadRequestError('NIF.');
  if (LIMIT < 1) new Box();

  return e.next();
}, 'profiles');

function validate(e) {
  if (LIMIT > 2) throw new BadRequestError('Limit.');

  return e.next();
}
onRecordUpdateRequest(validate, 'profiles');

cronAdd('daily', '0 0 * * *', () => {
  const run = () => isValidNif('x');
  run();
});
`;

const MISSING_NEXT = `onRecordCreate((e) => {
  if (e.record.getString('a') === '') {
    return;
  }
  e.next();
}, 'a');

onRecordUpdate((e) => {
  console.log('no next at all');
}, 'a');

onRecordAfterCreateSuccess((e) => {
  const later = () => e.next();
  void later;
}, 'a');

onRecordDelete((e) => {
  try {
    e.next();
  } catch (err) {
    e.app.logger().error('swallowed', 'error', String(err));
  }
}, 'a');

onRecordCreateRequest((e) => {
  e.next();
}, 'a');
`;

const CONSOLE_CATCH = `onRecordCreate((e) => {
  try {
    e.app.save(e.record);
  } catch (err) {
    console.log('failed', String(err));
  }
  try {
    e.app.save(e.record);
  } catch (err) {
    console.warn('failed');
    throw err;
  }
  try {
    e.app.save(e.record);
  } catch (err) {
    console.error(err);
    const notify = () => e.app.logger().error('x');
    void notify;
  }
  e.next();
}, 'a');
`;

const MARKERS = `onRecordCreate((e) => {
  try {
    e.app.save(e.record);
  // pb-hooks:check allow console-only-catch: the dev console only, TASK-01
  } catch (err) {
    console.log('failed');
  }
  try {
    e.app.save(e.record);
  /* pb-hooks:check allow console-only-catch: block comment, TASK-01 */
  } catch (err) {
    console.log('failed');
  }
  try {
    e.app.save(e.record);
  // pb-hooks:check allow console-only-catch:
  } catch (err) {
    console.log('failed');
  }
  try {
    e.app.save(e.record);
  // pb-hooks:check allow missing-next: another rule, TASK-01
  } catch (err) {
    console.log('failed');
  }
  e.next();
}, 'a');
`;

try {
  expectFindings('a clean hook with every near miss passes', { [HOOK]: CLEAN }, 0, []);
  expectFindings(
    'top-level-ref: helpers, constants and classes read inside a handler',
    { [HOOK]: TOP_LEVEL },
    1,
    [
      `top-level-ref ${HOOK}:8`,
      `top-level-ref ${HOOK}:9`,
      `top-level-ref ${HOOK}:9`,
      `top-level-ref ${HOOK}:15`,
      `top-level-ref ${HOOK}:22`,
    ]
  );
  expectFindings(
    'missing-next: a path that returns, no call, a call in a closure, a swallowed error',
    { [HOOK]: MISSING_NEXT },
    1,
    [
      `missing-next ${HOOK}:1`,
      `missing-next ${HOOK}:8`,
      `missing-next ${HOOK}:12`,
      `missing-next ${HOOK}:17`,
    ]
  );
  expectFindings(
    'console-only-catch: alone, before a throw; a call in a closure does not count',
    { [HOOK]: CONSOLE_CATCH },
    1,
    [
      `console-only-catch ${HOOK}:4`,
      `console-only-catch ${HOOK}:9`,
      `console-only-catch ${HOOK}:15`,
    ]
  );
  const marked = expectFindings('markers: a reason allows its rule only', { [HOOK]: MARKERS }, 1, [
    `console-only-catch ${HOOK}:17`,
    `console-only-catch ${HOOK}:23`,
  ]);
  if (marked) {
    const noReason = marked.findings.find(finding => finding.line === 17);
    if (noReason?.detail.includes('gives no reason'))
      console.log('✓ a marker with no reason says so');
    else failures.push('a marker with no reason: the detail does not say so');
  }
  expectFindings(
    'a file that does not parse is an error',
    { [HOOK]: 'onRecordCreate((e) => {\n  e.next(\n}, "a");\n' },
    1,
    [`parse ${HOOK}:3`]
  );
  expectFindings(
    'files outside pb_hooks/*.pb.js are not read',
    {
      [`${DIR}/helper.js`]: TOP_LEVEL,
      [`${DIR}/nested/deep.pb.js`]: TOP_LEVEL,
      ['apps/eco-store/src/main.pb.js']: TOP_LEVEL,
    },
    0,
    []
  );
  const routed = expectFindings(
    '--files reads only the hooks it names',
    {
      [HOOK]: TOP_LEVEL,
      [`${DIR}/other.pb.js`]: CONSOLE_CATCH,
      [`${DIR}/README.md`]: '# hooks\n',
    },
    1,
    [
      `console-only-catch ${DIR}/other.pb.js:4`,
      `console-only-catch ${DIR}/other.pb.js:9`,
      `console-only-catch ${DIR}/other.pb.js:15`,
    ],
    ['--files', `${DIR}/other.pb.js`, `${DIR}/README.md`]
  );
  if (routed && JSON.stringify(routed.files) !== JSON.stringify([`${DIR}/other.pb.js`]))
    failures.push(`--files routing: listed ${JSON.stringify(routed.files)}`);

  const text = run(['--root', workspace({ [HOOK]: CONSOLE_CATCH })]);
  if (
    text.status === 1 &&
    text.stdout.includes(`${HOOK}:4  error console-only-catch`) &&
    text.stdout.includes('errors: 3')
  ) {
    console.log('✓ the text output prints file:line, severity, rule and detail');
  } else {
    failures.push(`text output: exit ${text.status}\n${text.stdout}${text.stderr}`);
  }

  expectFatal('an unknown argument stops with exit 2', ['--nope'], /Unknown argument: --nope/);
  expectFatal(
    'a --files path that does not exist stops with exit 2',
    ['--root', workspace({}), '--files', `${DIR}/gone.pb.js`],
    /gone\.pb\.js: no such file/
  );
  const noGit = mkdtempSync(path.join(tmpdir(), 'pb-hooks-nogit-'));
  temps.push(noGit);
  expectFatal('a root outside git stops with exit 2', ['--root', noGit], /git ls-files failed/);

  const real = run([]);
  if (real.status === 0)
    console.log(`✓ the real tree passes: ${real.stdout.trim().split('\n').pop()}`);
  else failures.push(`the real tree: exit ${real.status}\n${real.stdout}${real.stderr}`);
} finally {
  temps.forEach(dir => rmSync(dir, { recursive: true, force: true }));
}

if (failures.length > 0) {
  console.error(`\n✗ check-pb-hooks tests: ${failures.length} failed\n- ${failures.join('\n- ')}`);
  process.exitCode = 1;
} else {
  console.log('\n✓ check-pb-hooks tests passed');
}
