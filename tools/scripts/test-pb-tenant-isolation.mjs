#!/usr/bin/env node
/**
 * META-44: tests tools/scripts/pb-tenant-isolation.cjs, which must be able to fail. Each case
 * breaks a copy of pb_schema.json and expects the suite to say so; the real schema must pass.
 *
 * The cases that reach the rules start a throwaway PocketBase, so this needs the binary
 * (yarn eco-store:pb:download).
 *
 * Run: yarn eco-store:pb:isolation:test (CI: .github/workflows/pb-schema-guard.yml).
 */
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '../..');
const SCRIPT = path.join(ROOT, 'tools/scripts/pb-tenant-isolation.cjs');
const SCHEMA = path.join(ROOT, 'apps/eco-pocketbase/pocketbase/pb_schema.json');
const WORK = fs.mkdtempSync(path.join(os.tmpdir(), 'pb-isolation-test-'));
// The suite makes its data folder under TMPDIR: its own, to see that it leaves nothing.
const SCRIPT_TMP = fs.mkdtempSync(path.join(WORK, 'tmp-'));

const { judge } = createRequire(import.meta.url)(SCRIPT);

const failures = [];

/**
 * Records a check.
 * @param {string} name The case name.
 * @param {boolean} passed Whether it passed.
 * @param {string} [detail] What was found instead.
 */
function check(name, passed, detail = '') {
  if (passed) process.stdout.write(`✓ ${name}\n`);
  else failures.push(`${name}${detail ? `:\n${detail}` : ''}`);
}

/**
 * Runs the suite.
 * @param {string[]} args Its arguments.
 * @returns {Promise<{ code: number, output: string }>} The exit code and both streams.
 */
function suite(args) {
  return new Promise(resolve => {
    execFile(
      process.execPath,
      [SCRIPT, ...args],
      {
        env: { ...process.env, TMPDIR: SCRIPT_TMP },
        maxBuffer: 8 * 1024 * 1024,
        // A server left running would hold the process open.
        timeout: 120_000,
      },
      (error, stdout, stderr) =>
        resolve({ code: error ? error.code : 0, output: `${stdout}${stderr}` })
    );
  });
}

/**
 * A copy of the schema with a change.
 * @param {(collections: object) => void} change Edits the collections, by name.
 * @returns {string} The file.
 */
function schemaWith(change) {
  const schema = JSON.parse(fs.readFileSync(SCHEMA, 'utf8'));
  const byName = Object.fromEntries(schema.map(collection => [collection.name, collection]));
  change(byName);
  const file = path.join(WORK, `schema-${fs.readdirSync(WORK).length}.json`);
  fs.writeFileSync(file, JSON.stringify(Object.values(byName)));

  return file;
}

/**
 * Expects an exit code and a line of the report.
 * @param {string} name The case name.
 * @param {string[]} args The arguments.
 * @param {number} code The exit code.
 * @param {string} text What the output must hold.
 */
async function expect(name, args, code, text) {
  const result = await suite(args);
  check(
    name,
    result.code === code && result.output.includes(text),
    `  exit ${result.code}, wanted ${code} with "${text}"\n${result.output.slice(-1500)}`
  );
}

const zip = collections => collections.tenant_addresses.fields.find(field => field.name === 'zip');

try {
  // The known list, without a server: it is empty while no leak is open.
  const result = (id, outcome) => ({ id, isAllowed: false, outcome, answer: { status: 200 } });
  let report = judge([result('a', 'allowed')], { 'TASK-1': ['a'] });
  check(
    'a known leak does not fail the run',
    report.failures.length === 0 && report.leaks['TASK-1']?.includes('a')
  );
  report = judge([result('a', 'refused')], { 'TASK-1': ['a'] });
  check(
    'a known leak that closes must leave the list',
    report.failures.length === 1 &&
      report.failures[0].startsWith('FIXED    a') &&
      report.failures[0].includes('TASK-1')
  );
  report = judge([result('a', 'refused')], { 'TASK-1': ['gone'] });
  check(
    'a known id with no case fails the run',
    report.failures.length === 1 && report.failures[0].startsWith('UNKNOWN  gone')
  );

  await expect('the schema of the repo passes', [], 0, 'nothing new');

  await expect(
    'a rule opened to everyone is a leak',
    ['--schema', schemaWith(({ orders }) => (orders.viewRule = ''))],
    1,
    'LEAK     orders view by memberB'
  );
  await expect(
    'a rule that shuts out who should get in is reported',
    ['--schema', schemaWith(({ orders }) => (orders.listRule = null))],
    1,
    'REFUSED  orders list by memberA'
  );

  await expect(
    'a new collection needs a policy',
    ['--schema', schemaWith(all => (all.secrets = { name: 'secrets', type: 'base', fields: [] }))],
    1,
    'UNCOVERED  secrets has no policy'
  );
  await expect(
    'a new relation to a user needs an update case',
    [
      '--schema',
      schemaWith(({ products, users }) =>
        products.fields.push({ name: 'editor', type: 'relation', collectionId: users.id })
      ),
    ],
    1,
    'UNCOVERED  products.editor'
  );
  await expect(
    'a workaround that no longer applies stops the run',
    ['--schema', schemaWith(all => (zip(all).pattern = '^\\d{5}$'))],
    2,
    'BUG-011 workaround'
  );
  await expect(
    'hooks that do not load stop the run',
    ['--hooks', fs.mkdtempSync(path.join(WORK, 'no-hooks-'))],
    2,
    'pb_hooks did not load'
  );
  const noSignIn = fs.mkdtempSync(path.join(WORK, 'no-sign-in-'));
  fs.writeFileSync(
    path.join(noSignIn, 'refuse.pb.js'),
    `onRecordAuthWithPasswordRequest(() => {
      throw new BadRequestError('refused by the test');
    }, '_superusers');`
  );
  await expect(
    'a refused superuser sign-in is reported as such',
    ['--hooks', noSignIn],
    2,
    'superuser sign-in failed: 400 {"data":{},"message":"Refused by the test."'
  );
  await expect(
    'a schema PocketBase rejects stops the run, and the server with it',
    [
      '--schema',
      schemaWith(({ languages }) => languages.fields.push({ name: 'odd', type: 'no-such-type' })),
    ],
    2,
    '/api/collections/import'
  );
  await expect(
    'a collection needs a case for every action',
    // The view has read cases only, which is not enough for a stored collection.
    ['--schema', schemaWith(all => (all.product_categories_stats.type = 'base'))],
    1,
    'product_categories_stats has no create case'
  );
  await expect('no option names another instance', ['--url', 'http://127.0.0.1:8090'], 2, 'usage');

  const left = fs.readdirSync(SCRIPT_TMP);
  check('every run removes its data folder', left.length === 0, `  left: ${left.join(', ')}`);
} finally {
  fs.rmSync(WORK, { recursive: true, force: true });
}

for (const failure of failures) process.stderr.write(`✗ ${failure}\n`);
process.stdout.write(failures.length ? `${failures.length} failed\n` : 'All cases passed\n');
process.exitCode = failures.length ? 1 : 0;
