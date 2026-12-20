#!/usr/bin/env node
/**
 * META-45: the high and critical advisories of the dependency tree may not grow.
 *
 * Runs `yarn npm audit --all --recursive --json` and compares its high and critical
 * advisories with `tools/audit-baseline.json`, the ones known when the check was added.
 * - An advisory not in the baseline fails the check (exit 1): fix it (`yarn up`) or, when it
 *   cannot be fixed yet, add it with --update and say why in the PR.
 * - An advisory in the baseline that the audit no longer reports is listed: --update drops it.
 * - The audit could not run (no network, a registry error): exit 2.
 *
 * Usage: yarn audit:delta [--update] [--input <file>] [--baseline <file>]
 *   --input     reads the audit's JSON lines from a file instead of running it (tests).
 *   --baseline  another baseline file (tests).
 *   --update    writes the baseline from the current audit and exits 0.
 * Tests: yarn audit:delta:test. CI: the Dependency audit step of .github/workflows/ci.yml.
 */
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '../..');
const SEVERITIES = new Set(['high', 'critical']);

/**
 * Reads the command-line options.
 * @param {string[]} argv The arguments after the script name.
 * @returns {{ input: string | null, baseline: string, isUpdate: boolean }} The options.
 */
function options(argv) {
  const opts = {
    input: null,
    baseline: path.join(ROOT, 'tools/audit-baseline.json'),
    isUpdate: false,
  };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--update') {
      opts.isUpdate = true;
    } else if (argv[i] === '--input') {
      opts.input = argv[++i];
    } else if (argv[i] === '--baseline') {
      opts.baseline = argv[++i];
    } else {
      console.error(`Unknown option: ${argv[i]}`);
      process.exit(2);
    }
  }

  return opts;
}

/**
 * Runs the audit, or reads its output from a file.
 * @param {string | null} input A file with the audit's JSON lines, or null to run it.
 * @returns {string} The audit's JSON lines.
 */
function auditOutput(input) {
  if (input) {
    return fs.readFileSync(input, 'utf8');
  }
  // Exit 1 only means that the audit found something; an empty output means it did not run.
  const run = spawnSync('yarn', ['npm', 'audit', '--all', '--recursive', '--json'], {
    cwd: ROOT,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  });
  if (run.error || !run.stdout.trim().startsWith('{')) {
    console.error('❌ yarn npm audit did not run:');
    console.error(
      (run.error?.message ?? `${run.stdout}${run.stderr}`).trim().split('\n').slice(-15).join('\n')
    );
    process.exit(2);
  }

  return run.stdout;
}

/**
 * Keeps the high and critical advisories of the audit, one per package and advisory.
 * @param {string} lines The audit's JSON lines.
 * @returns {Map<string, { severity: string, issue: string, url: string }>} By `<package> <advisory>`.
 */
function advisories(lines) {
  const found = new Map();
  for (const line of lines.split('\n')) {
    if (!line.trim()) {
      continue;
    }
    let entry;
    try {
      entry = JSON.parse(line);
    } catch {
      console.error(`❌ The audit printed a line that is not JSON: ${line.slice(0, 200)}`);
      process.exit(2);
    }
    const details = entry.children ?? {};
    if (!SEVERITIES.has(details.Severity)) {
      continue;
    }
    // The GHSA id is stable across registries; the numeric ID is the fallback.
    const advisory = details.URL ? details.URL.split('/').pop() : String(details.ID);
    found.set(`${entry.value} ${advisory}`, {
      severity: details.Severity,
      issue: details.Issue ?? '',
      url: details.URL ?? '',
    });
  }

  return found;
}

/**
 * Reads the baseline.
 * @param {string} file The baseline file.
 * @returns {Record<string, { severity: string, issue: string }>} The known advisories.
 */
function readBaseline(file) {
  if (!fs.existsSync(file)) {
    return {};
  }

  return JSON.parse(fs.readFileSync(file, 'utf8')).advisories ?? {};
}

/**
 * Writes the baseline, sorted, from the current advisories.
 * @param {string} file The baseline file.
 * @param {Map<string, { severity: string, issue: string }>} found The current advisories.
 * @returns {void}
 */
function writeBaseline(file, found) {
  const sorted = {};
  for (const key of [...found.keys()].sort()) {
    const { severity, issue } = found.get(key);
    sorted[key] = { severity, issue };
  }
  const content = {
    note: 'High and critical advisories known to the dependency audit (META-45). Written by `yarn audit:delta --update`; never by hand.',
    advisories: sorted,
  };
  fs.writeFileSync(file, `${JSON.stringify(content, null, 2)}\n`);
}

const opts = options(process.argv.slice(2));
const found = advisories(auditOutput(opts.input));

if (opts.isUpdate) {
  writeBaseline(opts.baseline, found);
  console.log(
    `✅ ${path.relative(ROOT, opts.baseline)}: ${found.size} high and critical advisories.`
  );
  process.exit(0);
}

const known = readBaseline(opts.baseline);
const added = [...found.keys()].filter(key => !(key in known)).sort();
const gone = Object.keys(known)
  .filter(key => !found.has(key))
  .sort();

if (gone.length) {
  console.log(
    `ℹ️  ${gone.length} known advisories are no longer reported; \`yarn audit:delta --update\` drops them:`
  );
  gone.forEach(key => console.log(`   ${key}`));
}
if (added.length) {
  console.log(
    `❌ ${added.length} new high or critical advisories (baseline: ${Object.keys(known).length}):`
  );
  for (const key of added) {
    const { severity, issue, url } = found.get(key);
    console.log(
      `   ${severity.padEnd(8)} ${key}\n            ${issue}${url ? `\n            ${url}` : ''}`
    );
  }
  console.log(
    '   Fix them (`yarn up <package>`, or a resolution), or, when no fix exists yet, run'
  );
  console.log('   `yarn audit:delta --update` and say in the PR why each one stays.');
  process.exit(1);
}

const hasGone = gone.length > 0;
console.log(
  `✅ No new high or critical advisories (${found.size} known${hasGone ? `, ${gone.length} fixed` : ''}).`
);
