#!/usr/bin/env node
/**
 * META-65: tests tools/scripts/pb-hook-scenarios.cjs, which must be able to fail. Each case runs
 * the scenarios on a copy of pb_hooks or pb_schema.json with one fix taken out and expects the
 * scenario that guards it to fail; the real tree must pass. The report itself (`judge`) is tested
 * without a server.
 *
 * Every case but the report's starts a throwaway PocketBase, so this needs the binary
 * (yarn eco-store:pb:download).
 *
 * Run: yarn eco-store:pb:scenarios:test (CI: .github/workflows/pb-schema-guard.yml).
 */
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '../..');
const SCRIPT = path.join(ROOT, 'tools/scripts/pb-hook-scenarios.cjs');
const POCKETBASE = path.join(ROOT, 'apps/eco-pocketbase/pocketbase');
const SCHEMA = path.join(POCKETBASE, 'pb_schema.json');
const HOOKS = path.join(POCKETBASE, 'pb_hooks');
const WORK = fs.mkdtempSync(path.join(os.tmpdir(), 'pb-scenarios-test-'));
// The runner makes its data folder under TMPDIR: its own, to see that it leaves nothing.
const SCRIPT_TMP = fs.mkdtempSync(path.join(WORK, 'tmp-'));

const { judge } = createRequire(import.meta.url)(SCRIPT);

// single_default_address.pb.js before the BUG-018 fix (1e8964df7): the handlers call a function
// declared at the top of the file, which PocketBase's JSVM does not see from inside them, and
// the catch hides the ReferenceError. Kept here because CI checks out one commit only.
const BUG_018_HOOK = `/// <reference path="../pb_data/types.d.ts" />

function clearOtherDefaults(app, record) {
    const others = app.findAllRecords(
        "user_addresses",
        $dbx.exp("user = {:user} AND id != {:id}", {
            user: record.getString("user"),
            id: record.id
        })
    );

    const stale = [];
    for (let i = 0; i < others.length; i++) {
        if (others[i] && others[i].getBool("default")) {
            stale.push(others[i]);
        }
    }

    if (stale.length === 0) {
        return;
    }

    app.runInTransaction((txApp) => {
        for (const other of stale) {
            other.set("default", false);
            txApp.save(other);
        }
    });
}

onRecordAfterCreateSuccess(function(e) {
    if (!e.record.getBool("default")) {
        return;
    }

    try {
        clearOtherDefaults(e.app, e.record);
    } catch (err) {
        console.log("single_default_address create error:", err);
    }
}, "user_addresses");

onRecordAfterUpdateSuccess(function(e) {
    if (!e.record.getBool("default")) {
        return;
    }

    try {
        clearOtherDefaults(e.app, e.record);
    } catch (err) {
        console.log("single_default_address update error:", err);
    }
}, "user_addresses");
`;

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
 * Runs the scenarios.
 * @param {string[]} args Their arguments.
 * @returns {Promise<{ code: number, output: string }>} The exit code and both streams.
 */
function scenarios(args) {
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
 * A copy of pb_hooks with one file changed.
 * @param {string} file The hook file.
 * @param {(source: string) => string} change Rewrites it; must change it.
 * @returns {string[]} The arguments that point the runner at the copy.
 */
function hooksWith(file, change) {
  const dir = path.join(WORK, `hooks-${fs.readdirSync(WORK).length}`);
  fs.cpSync(HOOKS, dir, { recursive: true });
  const target = path.join(dir, file);
  const before = fs.readFileSync(target, 'utf8');
  const after = change(before);
  if (after === before) throw new Error(`the change to ${file} matched nothing: update this test`);
  fs.writeFileSync(target, after);

  return ['--hooks', dir];
}

/**
 * A copy of the schema with one change.
 * @param {(collections: object) => void} change Edits the collections, by name.
 * @returns {string[]} The arguments that point the runner at the copy.
 */
function schemaWith(change) {
  const schema = JSON.parse(fs.readFileSync(SCHEMA, 'utf8'));
  const byName = Object.fromEntries(schema.map(collection => [collection.name, collection]));
  const before = JSON.stringify(schema);
  change(byName);
  const after = JSON.stringify(Object.values(byName));
  if (after === before) throw new Error('the schema change matched nothing: update this test');
  const file = path.join(WORK, `schema-${fs.readdirSync(WORK).length}.json`);
  fs.writeFileSync(file, after);

  return ['--schema', file];
}

/**
 * Replaces a text that must be there.
 * @param {string} from What to replace.
 * @param {string} to The replacement.
 * @returns {(source: string) => string} The change.
 */
const replace = (from, to) => source => source.replace(from, to);

/**
 * Expects an exit code and a line of the report.
 * @param {string} name The case name.
 * @param {string[]} args The arguments.
 * @param {number} code The exit code.
 * @param {string} text What the output must hold.
 */
async function expect(name, args, code, text) {
  const result = await scenarios(args);
  check(
    name,
    result.code === code && result.output.includes(text),
    `  exit ${result.code}, wanted ${code} with "${text}"\n${result.output.slice(-1500)}`
  );
}

try {
  // The report, without a server.
  const passed = id => ({ id, failures: [] });
  const failed = id => ({ id, failures: ['it broke'] });
  let report = judge([passed('a'), failed('b')], {});
  check(
    'a new failure fails the run and says why',
    report.failed === 1 && report.lines.join('\n').includes('FAIL     b\n           it broke')
  );
  report = judge([failed('b')], { 'TASK-1': ['b'] });
  check(
    'a known failure does not fail the run',
    report.failed === 0 && report.open['TASK-1']?.includes('b')
  );
  report = judge([passed('b')], { 'TASK-1': ['b'] });
  check(
    'a known failure that passes must leave the list',
    report.failed === 1 &&
      report.lines.some(line => line.startsWith('FIXED    b') && line.includes('TASK-1'))
  );
  report = judge([passed('a')], { 'TASK-1': ['gone'] });
  check(
    'a known id with no scenario fails the run',
    report.failed === 1 && report.lines.some(line => line.startsWith('UNKNOWN  gone'))
  );

  await expect('the tree of the repo passes', [], 0, 'nothing new');

  await expect(
    'the hook before the BUG-018 fix fails its scenario',
    hooksWith('single_default_address.pb.js', () => BUG_018_HOOK),
    1,
    'FAIL     BUG-018 a default address saved on create or update'
  );
  await expect(
    'a member who may file in another email fails',
    schemaWith(
      ({ tenant_requests }) =>
        (tenant_requests.createRule = tenant_requests.createRule.replace(
          ' && @request.auth.email = @request.body.email',
          ''
        ))
    ),
    1,
    'FAIL     B-35 a member cannot file a request in another member’s name'
  );
  await expect(
    'a request that shows its linked account to anyone fails',
    hooksWith('tenant_requests.pb.js', replace('onRecordEnrich(', '(')),
    1,
    'FAIL     B-35 only the cooperative’s admins see which account'
  );
  await expect(
    'a client that may set processedAt fails',
    schemaWith(
      ({ tenant_requests }) =>
        (tenant_requests.createRule = tenant_requests.createRule.replace(
          '@request.body.processedAt:isset = false && ',
          ''
        ))
    ),
    1,
    'FAIL     B-35 processedAt and repliedAt are written by the server only'
  );
  await expect(
    'a resolved request that may change status again fails',
    schemaWith(
      ({ tenant_requests }) =>
        (tenant_requests.updateRule = tenant_requests.updateRule.replace(
          '(status = "PENDING" && @request.body.status != "PENDING"',
          '(@request.body.status != "PENDING"'
        ))
    ),
    1,
    'FAIL     B-35 a resolved request is final'
  );
  await expect(
    'a restore that clears the revocation date fails',
    hooksWith(
      'member_allowlist.pb.js',
      replace(
        "  if (e.record.getBool('revoked') && !e.record.original().getBool('revoked')) {",
        "  if (!e.record.getBool('revoked')) {\n    e.record.set('revokedAt', '');\n  } else if (!e.record.original().getBool('revoked')) {"
      )
    ),
    1,
    'FAIL     B-36 restoring an invitation keeps the date it was last revoked'
  );
  await expect(
    'a used invitation that may be deleted fails',
    schemaWith(
      ({ member_allowlist }) =>
        (member_allowlist.deleteRule = member_allowlist.deleteRule.replace(' && user = ""', ''))
    ),
    1,
    'FAIL     B-36 an invitation used by an account cannot be deleted or readdressed'
  );
  await expect(
    'a used invitation that may change its address fails',
    schemaWith(
      ({ member_allowlist }) =>
        (member_allowlist.updateRule = member_allowlist.updateRule.replace(
          ' && (@request.body.email:isset = false || usedAt = "")',
          ''
        ))
    ),
    1,
    'FAIL     B-36 an invitation used by an account cannot be deleted or readdressed'
  );
  await expect(
    'a purge that deletes answered messages fails',
    hooksWith('tenant_requests.pb.js', replace("&& reply = '' ", '')),
    1,
    'FAIL     AQ-12 the purge deletes only dismissed contact messages'
  );
  await expect(
    'a new member with a hidden email fails',
    hooksWith('new_user_defaults.pb.js', replace("e.record.set('emailVisibility'", "('unset'")),
    1,
    'adminA did not find the member by email'
  );
  await expect(
    'a new administrator with a visible email fails',
    hooksWith(
      'new_user_defaults.pb.js',
      replace("e.record.getString('role') === 'PARTNER'", 'true')
    ),
    1,
    'the email of a new GLOBAL_ADMIN is visible'
  );
  await expect(
    'a trial with no end date fails',
    hooksWith('new_user_defaults.pb.js', replace("e.record.set('trialEndsAt'", "('unset'")),
    1,
    'FAIL     B-15 a new trial ends in 30 days'
  );
  await expect(
    'a trial that loses the date it came with fails',
    hooksWith(
      'new_user_defaults.pb.js',
      replace("e.record.getDateTime('trialEndsAt').isZero()", 'true')
    ),
    1,
    'FAIL     B-15 a new trial ends in 30 days'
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
