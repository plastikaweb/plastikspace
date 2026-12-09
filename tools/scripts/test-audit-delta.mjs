#!/usr/bin/env node
/**
 * META-45: tests tools/scripts/audit-delta.cjs on fixture audit outputs (--input), so it
 * needs no network: what passes, what fails, what --update writes and the fatal cases.
 *
 * Run: yarn audit:delta:test (CI: the Lint Affected step of .github/workflows/ci.yml).
 */
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const SCRIPT = path.join(import.meta.dirname, 'audit-delta.cjs');
const dir = mkdtempSync(path.join(tmpdir(), 'audit-delta-'));
const failures = [];

/**
 * Builds one line of `yarn npm audit --json`.
 * @param {string} pkg The package.
 * @param {string} severity The severity.
 * @param {string} ghsa The advisory id, or '' for an entry without URL.
 * @returns {string} The JSON line.
 */
function line(pkg, severity, ghsa) {
  const children = { ID: 1000, Issue: `${pkg} issue`, Severity: severity };
  if (ghsa) {
    children.URL = `https://github.com/advisories/${ghsa}`;
  }

  return JSON.stringify({ value: pkg, children });
}

/**
 * Runs the script on a fixture.
 * @param {string[]} lines The audit lines.
 * @param {string[]} extra More arguments.
 * @returns {{ status: number | null, out: string }} Its exit code and output.
 */
function run(lines, extra = []) {
  const input = path.join(dir, 'audit.jsonl');
  writeFileSync(input, lines.join('\n') + '\n');
  const result = spawnSync(
    process.execPath,
    [SCRIPT, '--input', input, '--baseline', path.join(dir, 'baseline.json'), ...extra],
    { encoding: 'utf8' }
  );

  return { status: result.status, out: result.stdout + result.stderr };
}

/**
 * Records a failed expectation.
 * @param {string} name The case.
 * @param {boolean} isOk Whether it held.
 * @param {string} out The script's output.
 * @returns {void}
 */
function expect(name, isOk, out) {
  if (!isOk) {
    failures.push(`${name}\n${out}`);
  }
}

const KNOWN = [
  line('tar', 'critical', 'GHSA-aaaa'),
  line('ws', 'high', 'GHSA-bbbb'),
  line('lodash', 'moderate', 'GHSA-cccc'),
];

let r = run(KNOWN, ['--update']);
expect('--update exits 0', r.status === 0, r.out);
const written = JSON.parse(readFileSync(path.join(dir, 'baseline.json'), 'utf8')).advisories;
expect(
  '--update keeps high and critical only',
  Object.keys(written).join(',') === 'tar GHSA-aaaa,ws GHSA-bbbb',
  JSON.stringify(written)
);

r = run(KNOWN);
expect('the same audit passes', r.status === 0 && r.out.includes('No new'), r.out);

r = run([...KNOWN, line('zod', 'moderate', 'GHSA-dddd')]);
expect('a new moderate advisory passes', r.status === 0, r.out);

r = run([...KNOWN, line('zod', 'high', 'GHSA-eeee')]);
expect('a new high advisory fails', r.status === 1 && r.out.includes('zod GHSA-eeee'), r.out);

r = run([...KNOWN, line('ws', 'high', 'GHSA-ffff')]);
expect(
  'a new advisory of a known package fails',
  r.status === 1 && r.out.includes('ws GHSA-ffff'),
  r.out
);

r = run([...KNOWN, line('form-data', 'critical', '')]);
expect(
  'an advisory without URL is keyed by its ID',
  r.status === 1 && r.out.includes('form-data 1000'),
  r.out
);

r = run([KNOWN[0]]);
expect(
  'a fixed advisory passes and is listed',
  r.status === 0 && r.out.includes('ws GHSA-bbbb') && r.out.includes('1 fixed'),
  r.out
);

r = run(['not json']);
expect('a line that is not JSON exits 2', r.status === 2, r.out);

r = run(KNOWN, ['--bogus']);
expect('an unknown option exits 2', r.status === 2, r.out);

rmSync(dir, { recursive: true, force: true });
if (failures.length) {
  console.error(`❌ audit-delta: ${failures.length} failed:\n\n${failures.join('\n\n')}`);
  process.exit(1);
}
console.log('✅ audit-delta: all cases pass.');
