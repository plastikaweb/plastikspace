#!/usr/bin/env node
/**
 * BAS-03: tests tools/scripts/tracker-pb-isolation.mjs, which must be able to fail. Each case
 * breaks a copy of pb_schema.json and expects the suite to name exactly what broke; the real schema
 * must pass.
 *
 * Every run starts a throwaway PocketBase, so this needs the binary (yarn tracker:pb:setup).
 *
 * Run: yarn tracker:pb:isolation:test.
 */
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '../..');
const SCRIPT = path.join(ROOT, 'tools/scripts/tracker-pb-isolation.mjs');
const SCHEMA = path.join(ROOT, 'apps/tracker-pocketbase/pocketbase/pb_schema.json');
const WORK = fs.mkdtempSync(path.join(os.tmpdir(), 'tracker-isolation-test-'));
// The suite makes its data folder under TMPDIR: its own, to see that it leaves nothing.
const SCRIPT_TMP = fs.mkdtempSync(path.join(WORK, 'tmp-'));
const ME = '@request.auth.id';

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
 * Replaces a part of a rule or a query, which must be there: a case that changes nothing would test
 * the schema of the repo again.
 * @param {object} collection The collection.
 * @param {string} key The property, such as `createRule`.
 * @param {string} from What to replace.
 * @param {string} [to] What goes in its place.
 */
function replaceIn(collection, key, from, to = '') {
  if (!collection[key].includes(from))
    throw new Error(`${collection.name}.${key} no longer has "${from}": update this test`);
  collection[key] = collection[key].replace(from, to);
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

/**
 * Breaks the schema and expects these failures and no other.
 * @param {string} name The case name.
 * @param {(collections: object) => void} change Edits the collections, by name.
 * @param {string[]} wanted The failures, as `<kind> <case>`.
 */
async function expectFailures(name, change, wanted) {
  const { code, output } = await suite(['--schema', schemaWith(change)]);
  const found = [...output.matchAll(/^(LEAK|REFUSED|UNCLEAR|TOTALS) +(.+?): /gm)].map(
    ([, kind, id]) => `${kind} ${id}`
  );
  const missing = wanted.filter(failure => !found.includes(failure));
  const extra = found.filter(failure => !wanted.includes(failure));
  check(
    name,
    code === 1 && !missing.length && !extra.length,
    `  exit ${code}\n  missing: ${missing.join(', ') || 'none'}\n  extra: ${extra.join(', ') || 'none'}\n${
      found.length ? '' : output.slice(-1500)
    }`
  );
}

/** The failures of an own record that can point at someone else's. */
const leaksWith = (action, field, labels) =>
  labels.map(label => `LEAK expenses ${action} with ${label} ${field} by A`);

const ACTIONS = ['list', 'view', 'create', 'update', 'delete'];
const OWNED = ['tags', 'import_batches', 'expenses', 'saved_views'];
const VIEWS = ['monthly_totals', 'monthly_tag_totals'];
const MIXED = ['own and foreign', 'foreign and own'];
const TAGS_ON_UPDATE = '(@request.body.tags:isset = false || @request.body.tags.owner =';
const BATCH_ON_UPDATE = `(@request.body.importBatch:isset = false || @request.body.importBatch = "" || @request.body.importBatch.owner = ${ME})`;

try {
  await expect('the schema of the repo passes', [], 0, 'each user has only their own records');

  // Every rule at once: the case of a collection and an action depends on that rule alone.
  const everyoneIn = await suite([
    '--schema',
    schemaWith(all => {
      for (const { name } of Object.values(all))
        for (const action of VIEWS.includes(name) ? ACTIONS.slice(0, 2) : ACTIONS)
          all[name][`${action}Rule`] = '';
    }),
  ]);
  const strangers = [
    ['guest', 'A'],
    ['guest', 'B'],
    ['A', 'B'],
    ['B', 'A'],
  ];
  const opened = [
    ...OWNED.flatMap(name => ACTIONS.map(action => [name, action])),
    ...VIEWS.flatMap(name => ACTIONS.slice(0, 2).map(action => [name, action])),
    ...['list', 'view', 'update'].map(action => ['users', action]),
  ];
  for (const [name, action] of opened) {
    const silent = strangers
      .map(([actor, owner]) => `LEAK     ${name} ${action} of ${owner} by ${actor}:`)
      .filter(line => !everyoneIn.output.includes(line));
    check(
      `an open ${action} rule of ${name} is a leak`,
      everyoneIn.code === 1 && !silent.length,
      `  exit ${everyoneIn.code}, not reported: ${silent.join(' ')}`
    );
  }

  await expectFailures(
    'an open sign-up is a leak',
    ({ users }) => (users.createRule = ''),
    ['guest', 'A', 'B'].map(actor => `LEAK users create of a new account by ${actor}`)
  );
  await expectFailures(
    'deleting your own account is a leak',
    ({ users }) => (users.deleteRule = `id = ${ME}`),
    ['LEAK users delete of B by B']
  );

  for (const name of OWNED)
    await expectFailures(
      `giving away a record of ${name} is a leak`,
      all => replaceIn(all[name], 'updateRule', ' && @request.body.owner:changed = false'),
      ['owner', 'owner+'].map(key => `LEAK ${name} update with ${key} B by A`)
    );

  await expectFailures(
    'an expense created with the tag of another user is a leak',
    ({ expenses }) => replaceIn(expenses, 'createRule', ` && tags.owner = ${ME}`),
    leaksWith('create', 'tags', ['foreign', ...MIXED])
  );
  await expectFailures(
    'one own tag does not let in the tag of another user on create',
    ({ expenses }) => replaceIn(expenses, 'createRule', 'tags.owner =', 'tags.owner ?='),
    leaksWith('create', 'tags', MIXED)
  );
  await expectFailures(
    'an expense changed to the tag of another user is a leak',
    ({ expenses }) => replaceIn(expenses, 'updateRule', ` && ${TAGS_ON_UPDATE} ${ME})`),
    leaksWith('update', 'tags', ['foreign', ...MIXED, 'added foreign', 'prepended foreign'])
  );
  await expectFailures(
    'an expense created in the import of another user is a leak',
    ({ expenses }) =>
      replaceIn(expenses, 'createRule', ` && (importBatch = "" || importBatch.owner = ${ME})`),
    leaksWith('create', 'importBatch', ['foreign'])
  );
  await expectFailures(
    'an expense moved to the import of another user is a leak',
    ({ expenses }) => replaceIn(expenses, 'updateRule', ` && ${BATCH_ON_UPDATE}`),
    leaksWith('update', 'importBatch', ['foreign', 'added foreign', 'prepended foreign'])
  );
  for (const [name, clause] of [
    ['tags', ' && expenses_via_tags.id = ""'],
    ['import_batches', ' && expenses_via_importBatch.id = ""'],
  ])
    await expectFailures(
      `deleting a record of ${name} in use is reported`,
      all => replaceIn(all[name], 'deleteRule', clause),
      ['in use', 'in use by an expense in the trash'].map(
        label => `LEAK ${name} delete ${label} by A`
      )
    );

  await expectFailures(
    'a rule that shuts out the owner is reported',
    ({ saved_views: views }) => (views.listRule = null),
    ['REFUSED saved_views list of A by A', 'REFUSED saved_views list of B by B']
  );

  for (const name of VIEWS) {
    await expectFailures(
      `${name} with the trash in it is a wrong total`,
      all => replaceIn(all[name], 'viewQuery', "e.deletedAt = '' AND "),
      [`TOTALS ${name} of A`]
    );
    await expectFailures(
      `${name} with later days in it is a wrong total`,
      all => replaceIn(all[name], 'viewQuery', " AND e.date <= date('now')"),
      [`TOTALS ${name} of A`]
    );
  }

  await expect(
    'a new collection has to be described',
    ['--schema', schemaWith(all => (all.budgets = { name: 'budgets', type: 'base', fields: [] }))],
    1,
    'UNCOVERED  budgets: nothing checks who can reach it'
  );
  await expect(
    'a collection that is gone is reported',
    ['--schema', schemaWith(all => delete all.saved_views)],
    1,
    'UNCOVERED  saved_views: described here'
  );
  await expect(
    'a schema PocketBase rejects stops the run, and the server with it',
    ['--schema', schemaWith(({ tags }) => tags.fields.push({ name: 'odd', type: 'no-such-type' }))],
    2,
    '/api/collections/import'
  );
  await expect('no option names another instance', ['--url', 'http://127.0.0.1:8091'], 2, 'usage');

  const left = fs.readdirSync(SCRIPT_TMP);
  check('every run removes its data folder', left.length === 0, `  left: ${left.join(', ')}`);
} finally {
  fs.rmSync(WORK, { recursive: true, force: true });
}

for (const failure of failures) process.stderr.write(`✗ ${failure}\n`);
process.stdout.write(failures.length ? `${failures.length} failed\n` : 'All cases passed\n');
process.exitCode = failures.length ? 1 : 0;
