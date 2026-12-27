#!/usr/bin/env node
/**
 * META-37: apps/eco-pocketbase/scripts/sync-pocketbase-schema.js overwrites the schema of the
 * instance POCKETBASE_ENV names, and refuses to run without a name it knows.
 *
 * Every run uses a copy of the script in a fixture under tmp/ (inside the repo, so `pocketbase`
 * resolves), laid out as apps/ is: eco-pocketbase/scripts next to eco-store, which holds the .env
 * files and has no src/environments. Even a broken gate stops at reading the environment file,
 * before any network call. The children get no POCKETBASE_* variable from this process.
 *
 * - Refused (exit 2, before .env is read): unset, empty, an unknown name, a wrong case, and a
 *   POCKETBASE_ENV that only the fixture's .env sets.
 * - Accepted: development and staging get past the gate to the environment file.
 * - Callers: the deploy workflow and populate-pocketbase.js name their target.
 * - loadDotEnv() and loadStagingEnv() (META-56): loadDotEnv() alone opens no .env.staging;
 *   loadStagingEnv() takes only POCKETBASE_STAGING_* keys from it, a variable already set wins,
 *   and a missing or unreadable .env.staging is skipped silently, as Claude Code's sandbox makes
 *   it. Their fixtures live in the system temp folder, outside the repo, whose .env.staging files
 *   Claude Code may not read.
 * - Who opens .env.staging (META-56): the export with no target (the pre-commit's) and with
 *   development does not, nor the sync with development; both do with staging. A module loaded
 *   before the script reports each attempt to read the file, which need not exist.
 *
 * Run: yarn pb-sync:test (CI: the Lint Affected step of .github/workflows/ci.yml).
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = path.resolve(import.meta.dirname, '../..');
const SCRIPTS = path.join(ROOT, 'apps/eco-pocketbase/scripts');
/** The scripts folder and the folder of the .env files, inside a fixture. */
const FIXTURE_SCRIPTS = 'eco-pocketbase/scripts';
const FIXTURE_ENV = 'eco-store';
const WORKFLOW = path.join(ROOT, '.github/workflows/pocketbase-schema.yml');

const failures = [];

/** Loaded before a script: reports on stderr each attempt to read a .env.staging file. */
const REPORT_STAGING_READS = `import fs from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';

const read = fs.readFileSync;

fs.readFileSync = function (file, ...rest) {
  if (String(file).endsWith('.env.staging')) process.stderr.write('READ-ENV-STAGING\\n');
  return read.call(this, file, ...rest);
};
syncBuiltinESMExports();
`;

/**
 * Records a check.
 * @param {string} name The case name.
 * @param {boolean} passed Whether it passed.
 * @param {string} [detail] What was found instead.
 */
function check(name, passed, detail = '') {
  if (passed) console.log(`✓ ${name}`);
  else failures.push(`${name}${detail ? `: ${detail}` : ''}`);
}

/**
 * Copies the script and its helper into a fixture with a .env and no environment files.
 * @param {string} dotEnv The fixture's .env content.
 * @param {string} [stagingEnv] The fixture's .env.staging content; no file when left out.
 * @param {string} [base] The folder it goes in: the repo's tmp/ by default, so `pocketbase` resolves.
 * @returns {string} The fixture folder.
 */
function makeFixture(dotEnv, stagingEnv, base = path.join(ROOT, 'tmp')) {
  fs.mkdirSync(base, { recursive: true });
  const fixture = fs.mkdtempSync(path.join(base, 'pb-sync-env-'));
  const scripts = path.join(fixture, FIXTURE_SCRIPTS);
  const envFolder = path.join(fixture, FIXTURE_ENV);

  fs.mkdirSync(scripts, { recursive: true });
  fs.mkdirSync(envFolder);
  for (const file of [
    'sync-pocketbase-schema.js',
    'export-pocketbase-schema.js',
    'load-environment.js',
    'record-form.js',
    'schema-export.js',
    'package.json',
  ]) {
    fs.copyFileSync(path.join(SCRIPTS, file), path.join(scripts, file));
  }
  fs.writeFileSync(path.join(envFolder, '.env'), dotEnv);
  if (stagingEnv !== undefined) fs.writeFileSync(path.join(envFolder, '.env.staging'), stagingEnv);
  fs.writeFileSync(path.join(fixture, 'report-staging-reads.mjs'), REPORT_STAGING_READS);

  return fixture;
}

/**
 * Returns this process's environment without its POCKETBASE_* variables.
 * @returns {Record<string, string>} The environment a child starts from.
 */
function envWithoutPocketBase() {
  return Object.fromEntries(
    Object.entries(process.env).filter(([key]) => !key.startsWith('POCKETBASE_'))
  );
}

/**
 * Runs loadDotEnv(), then loadStagingEnv() unless told not to, from the fixture's copy of
 * load-environment.js.
 * @param {string} fixture The fixture folder.
 * @param {Record<string, string>} [startEnv] POCKETBASE_* variables the child starts with.
 * @param {boolean} [withStaging] Whether to call loadStagingEnv() too.
 * @returns {{ status: number | null, stderr: string, lines: string[], loaded: Record<string, string> }}
 *   Its exit status, its stderr, its stdout lines and the POCKETBASE_* variables it ended with.
 */
function runLoader(fixture, startEnv = {}, withStaging = true) {
  const loader = pathToFileURL(path.join(fixture, FIXTURE_SCRIPTS, 'load-environment.js')).href;
  const code = [
    `import { loadDotEnv, loadStagingEnv } from ${JSON.stringify(loader)};`,
    withStaging ? 'loadDotEnv(); loadStagingEnv();' : 'loadDotEnv();',
    "console.log(JSON.stringify(Object.fromEntries(Object.entries(process.env).filter(([key]) => key.startsWith('POCKETBASE_')))));",
  ].join('\n');
  const result = spawnSync(process.execPath, ['--input-type=module', '-e', code], {
    cwd: fixture,
    env: { ...envWithoutPocketBase(), ...startEnv },
    encoding: 'utf8',
    timeout: 20000,
  });
  const lines = result.stdout.split('\n').filter(Boolean);
  let loaded = {};

  try {
    loaded = JSON.parse(lines.at(-1) ?? '{}');
  } catch {
    // Left empty: the checks report the output.
  }

  return { status: result.status, stderr: result.stderr, lines, loaded };
}

/**
 * Runs the fixture's copy of the script.
 * @param {string} fixture The fixture folder.
 * @param {string | undefined} target The POCKETBASE_ENV to pass, or undefined for none.
 * @returns {{ status: number | null, out: string }} Its exit status and its whole output.
 */
function runSync(fixture, target) {
  const env = envWithoutPocketBase();

  if (target !== undefined) env.POCKETBASE_ENV = target;
  const result = spawnSync(
    process.execPath,
    [path.join(fixture, FIXTURE_SCRIPTS, 'sync-pocketbase-schema.js')],
    {
      cwd: fixture,
      env,
      encoding: 'utf8',
      timeout: 20000,
    }
  );

  return { status: result.status, out: `${result.stdout}${result.stderr}` };
}

/**
 * Runs the fixture's copy of a script with a POCKETBASE_ENV, and says whether it tried to read
 * .env.staging. Without src/environments it stops before any network call.
 * @param {string} fixture The fixture folder.
 * @param {string} script The script's file name.
 * @param {string | undefined} target The POCKETBASE_ENV to pass, or undefined for none.
 * @returns {boolean} Whether it tried to read .env.staging.
 */
function readsStaging(fixture, script, target) {
  const env = envWithoutPocketBase();

  if (target !== undefined) env.POCKETBASE_ENV = target;
  const result = spawnSync(
    process.execPath,
    [
      '--import',
      pathToFileURL(path.join(fixture, 'report-staging-reads.mjs')).href,
      path.join(fixture, FIXTURE_SCRIPTS, script),
    ],
    { cwd: fixture, env, encoding: 'utf8', timeout: 20000 }
  );

  return result.stderr.includes('READ-ENV-STAGING');
}

const fixtures = [];

try {
  const plain = makeFixture('');
  const withDotEnv = makeFixture('POCKETBASE_ENV=staging\n');

  fixtures.push(plain, withDotEnv);

  for (const [name, target] of [
    ['unset', undefined],
    ['empty', ''],
    ['unknown name', 'production'],
    ['wrong case', 'Staging'],
  ]) {
    const { status, out } = runSync(plain, target);

    check(
      `refuses POCKETBASE_ENV ${name} with exit 2, naming both targets`,
      status === 2 &&
        out.includes('POCKETBASE_ENV=development yarn eco-store:pb:sync') &&
        out.includes('POCKETBASE_ENV=staging yarn eco-store:pb:sync') &&
        !out.includes('Using environment'),
      `exit ${status}, output: ${out.slice(0, 300)}`
    );
  }

  const fromDotEnv = runSync(withDotEnv, undefined);

  check(
    'ignores a POCKETBASE_ENV that only apps/eco-store/.env sets',
    fromDotEnv.status === 2 && fromDotEnv.out.includes('POCKETBASE_ENV is not set'),
    `exit ${fromDotEnv.status}, output: ${fromDotEnv.out.slice(0, 300)}`
  );

  for (const target of ['development', 'staging']) {
    const { status, out } = runSync(plain, target);

    check(
      `accepts ${target} and goes on to its environment file`,
      status !== 2 && out.includes(`Error loading environment '${target}'`),
      `exit ${status}, output: ${out.slice(0, 300)}`
    );
  }

  for (const [script, target, expected] of [
    ['export-pocketbase-schema.js', undefined, false],
    ['export-pocketbase-schema.js', 'development', false],
    ['export-pocketbase-schema.js', 'staging', true],
    ['sync-pocketbase-schema.js', 'development', false],
    ['sync-pocketbase-schema.js', 'staging', true],
  ]) {
    const didRead = readsStaging(plain, script, target);

    check(
      `${script} with POCKETBASE_ENV ${target ?? 'unset'} ${expected ? 'reads' : 'does not read'} .env.staging`,
      didRead === expected,
      `it ${didRead ? 'did' : 'did not'}`
    );
  }

  const staging = makeFixture(
    'POCKETBASE_DEV_ADMIN_EMAIL=dev@example.test\n',
    [
      'POCKETBASE_STAGING_ADMIN_EMAIL=stage@example.test',
      'POCKETBASE_STAGING_URL="https://staging.example.test"',
      'POCKETBASE_ENV=staging',
      'POCKETBASE_DEV_ADMIN_EMAIL=other@example.test',
      '',
    ].join('\n'),
    os.tmpdir()
  );
  const missing = makeFixture(
    'POCKETBASE_DEV_ADMIN_EMAIL=dev@example.test\n',
    undefined,
    os.tmpdir()
  );
  const unreadable = makeFixture(
    'POCKETBASE_DEV_ADMIN_EMAIL=dev@example.test\n',
    undefined,
    os.tmpdir()
  );

  // A folder in its place: the read fails for any user, as Claude Code's sandbox makes it fail.
  fs.mkdirSync(path.join(unreadable, FIXTURE_ENV, '.env.staging'));
  fixtures.push(staging, missing, unreadable);

  const localOnly = runLoader(staging, {}, false);

  check(
    'loadDotEnv() alone takes nothing from .env.staging',
    localOnly.status === 0 &&
      localOnly.loaded.POCKETBASE_DEV_ADMIN_EMAIL === 'dev@example.test' &&
      !Object.keys(localOnly.loaded).some(key => key.startsWith('POCKETBASE_STAGING_')),
    `exit ${localOnly.status}, loaded: ${JSON.stringify(localOnly.loaded)}`
  );

  const loaded = runLoader(staging);

  check(
    'loadStagingEnv() takes the staging keys from .env.staging',
    loaded.status === 0 &&
      loaded.loaded.POCKETBASE_STAGING_ADMIN_EMAIL === 'stage@example.test' &&
      loaded.loaded.POCKETBASE_STAGING_URL === 'https://staging.example.test',
    `exit ${loaded.status}, loaded: ${JSON.stringify(loaded.loaded)}, stderr: ${loaded.stderr}`
  );
  check(
    'loadStagingEnv() takes no other key from .env.staging',
    loaded.loaded.POCKETBASE_ENV === undefined &&
      loaded.loaded.POCKETBASE_DEV_ADMIN_EMAIL === 'dev@example.test',
    `loaded: ${JSON.stringify(loaded.loaded)}`
  );

  const preset = runLoader(staging, { POCKETBASE_STAGING_ADMIN_EMAIL: 'set@example.test' });

  check(
    'loadStagingEnv() keeps a staging key the environment already sets',
    preset.loaded.POCKETBASE_STAGING_ADMIN_EMAIL === 'set@example.test',
    `loaded: ${JSON.stringify(preset.loaded)}`
  );

  for (const [name, fixture] of [
    ['a missing', missing],
    ['an unreadable', unreadable],
  ]) {
    const { status, stderr, lines, loaded: keys } = runLoader(fixture);

    check(
      `loadStagingEnv() skips ${name} .env.staging without a word`,
      status === 0 &&
        stderr === '' &&
        lines.length === 1 &&
        keys.POCKETBASE_DEV_ADMIN_EMAIL === 'dev@example.test' &&
        !Object.keys(keys).some(key => key.startsWith('POCKETBASE_STAGING_')),
      `exit ${status}, stdout: ${lines.join(' | ')}, stderr: ${stderr}`
    );
  }
} finally {
  for (const fixture of fixtures) fs.rmSync(fixture, { recursive: true, force: true });
}

const workflow = fs.readFileSync(WORKFLOW, 'utf8');
const syncStep = workflow.match(
  /run: node apps\/eco-pocketbase\/scripts\/sync-pocketbase-schema\.js\n(?: {8}(?!env:).*\n)* {8}env:\n((?: {10}.*\n)+)/
);

check(
  'the deploy workflow names staging on its sync step',
  Boolean(syncStep) && /^\s+POCKETBASE_ENV: staging$/m.test(syncStep[1]),
  syncStep ? syncStep[1] : 'sync step not found'
);

const populate = fs.readFileSync(path.join(SCRIPTS, 'populate-pocketbase.js'), 'utf8');

check(
  'populate-pocketbase.js runs the sync against development',
  /execSync\(`node "\$\{SYNC_SCRIPT\}"`,\s*\{[^}]*POCKETBASE_ENV: 'development'/.test(populate)
);

if (failures.length) {
  console.error(`\n✗ ${failures.length} check(s) failed:`);
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}
console.log('\nAll pb:sync target checks passed.');
