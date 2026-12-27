#!/usr/bin/env node
/**
 * META-71: the PocketOne that apps/eco-pocketbase/scripts/download-pocketbase.js installs, and what
 * the schema export keeps of its collections. No network and no real binary: the releases are zips
 * made here, whose "binary" is a shell script that prints a version, so this needs a Unix.
 *
 * - The pin names a sum for each platform, and the asset address follows from it.
 * - Install: a fresh one; the same version again (nothing is downloaded); an older version (the
 *   old binary and its pb_data are kept in a backup); a download with another sum, one that is not
 *   the pinned version, a linked binary, a linked pb_data and a running server (nothing changes).
 * - Export: no collection of an extension, and no default that only newer versions write.
 *
 * Run: yarn pocketone:test (CI: check.cjs). The export of a real server:
 * test-pb-schema-export.mjs.
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import {
  assetOf,
  installRelease,
  versionOf,
} from '../../apps/eco-pocketbase/scripts/install-pocketone.js';
import { isExported, toSchema } from '../../apps/eco-pocketbase/scripts/schema-export.js';

const ROOT = path.resolve(import.meta.dirname, '../..');
const PIN = path.join(ROOT, 'apps/eco-pocketbase/scripts/pocketone-release.json');
const WORK = fs.mkdtempSync(path.join(os.tmpdir(), 'pocketone-install-'));
const NEW = '0.0.2-alpha.1';
const OLD = '0.36.7';

const failures = [];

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
 * Writes a program that prints a version.
 * @param {string} file Its path.
 * @param {string} line What it prints.
 */
function writeBinary(file, line) {
  fs.writeFileSync(file, `#!/bin/sh\necho "${line}"\n`, { mode: 0o755 });
}

/**
 * A release file with a binary that reports a version.
 * @param {string} version The version it reports.
 * @returns {Buffer} The zip.
 */
function makeArchive(version) {
  const dir = fs.mkdtempSync(path.join(WORK, 'zip-'));
  writeBinary(path.join(dir, 'pocketone'), `${version} (PocketBase 0.43.3)`);
  execFileSync('python3', ['-I', '-m', 'zipfile', '-c', 'release.zip', 'pocketone'], { cwd: dir });

  return fs.readFileSync(path.join(dir, 'release.zip'));
}

/**
 * A PocketBase folder.
 * @param {{ version?: string, hasData?: boolean }} [content] The version of its binary, none when
 *   left out, and whether it has a pb_data.
 * @returns {string} The folder.
 */
function makeFolder({ version, hasData = false } = {}) {
  const dir = fs.mkdtempSync(path.join(WORK, 'pb-'));
  if (version) writeBinary(path.join(dir, 'pocketbase'), `pocketbase version ${version}`);
  if (hasData) {
    fs.mkdirSync(path.join(dir, 'pb_data'));
    fs.writeFileSync(path.join(dir, 'pb_data/data.db'), 'records');
  }

  return dir;
}

const archive = makeArchive(NEW);

/**
 * A pin whose sum is that of an archive, on every platform.
 * @param {Buffer} content The archive.
 * @returns {{ version: string, sha256: Record<string, string> }} The pin.
 */
function pinOf(content) {
  const sum = createHash('sha256').update(content).digest('hex');
  const { sha256 } = JSON.parse(fs.readFileSync(PIN, 'utf8'));

  return {
    version: NEW,
    sha256: Object.fromEntries(Object.keys(sha256).map(target => [target, sum])),
  };
}

/**
 * Installs into a folder.
 * @param {string} dir The folder.
 * @param {{ content?: Buffer, release?: object, isUp?: boolean }} [options] What the download
 *   returns, the pin, and whether a server answers.
 * @returns {Promise<{ result?: object, error?: string, downloads: number }>} How it went.
 */
async function install(dir, { content = archive, release = pinOf(archive), isUp = false } = {}) {
  let downloads = 0;
  const fetchArchive = async () => {
    downloads++;

    return content;
  };
  try {
    const result = await installRelease({
      dir,
      release,
      fetchArchive,
      isServing: async () => isUp,
    });

    return { result, downloads };
  } catch (error) {
    return { error: error.message, downloads };
  }
}

/**
 * Checks that an install is refused and leaves the folder as it was.
 * @param {string} name The case name.
 * @param {string} dir The folder.
 * @param {object} options As install() takes them.
 * @param {string} text What the error must hold.
 */
async function expectRefused(name, dir, options, text) {
  const before = fs.readdirSync(dir).sort().join();
  const { error, result } = await install(dir, options);
  const after = fs.readdirSync(dir).sort().join();
  check(
    `${name}: refused, and nothing changes`,
    Boolean(error?.includes(text)) &&
      after === before &&
      versionOf(path.join(dir, 'pocketbase')) === OLD,
    `error: ${error}, result: ${JSON.stringify(result)}, files: ${before} -> ${after}`
  );
}

try {
  const pin = JSON.parse(fs.readFileSync(PIN, 'utf8'));
  const targets = [
    ['darwin', 'x64'],
    ['darwin', 'arm64'],
    ['linux', 'x64'],
    ['linux', 'arm64'],
    ['win32', 'x64'],
    ['win32', 'arm64'],
  ];
  const assets = targets.map(([platform, arch]) => assetOf(pin, platform, arch));
  check(
    'the pin has a different sum for each platform',
    assets.every(({ sha256 }) => /^[0-9a-f]{64}$/.test(sha256)) &&
      new Set(assets.map(({ sha256 }) => sha256)).size === targets.length
  );
  check(
    'the address of an asset names its version and platform',
    assets[2].url ===
      `https://github.com/pocketonehq/pocketone/releases/download/v${pin.version}/pocketone_${pin.version}_linux_amd64.zip`,
    assets[2].url
  );

  const fresh = makeFolder();
  const first = await install(fresh);
  check(
    'a fresh install puts the binary in place, with no backup',
    first.result?.installed === true &&
      first.result.backup === null &&
      fs.readdirSync(fresh).join() === 'pocketbase' &&
      versionOf(path.join(fresh, 'pocketbase')) === NEW,
    JSON.stringify(first)
  );
  const again = await install(fresh);
  check(
    'the same version again downloads nothing',
    again.result?.installed === false && again.downloads === 0,
    JSON.stringify(again)
  );

  const old = makeFolder({ version: OLD, hasData: true });
  const upgrade = await install(old);
  const backup = upgrade.result?.backup;
  check(
    'an old version is replaced, and pb_data stays',
    versionOf(path.join(old, 'pocketbase')) === NEW &&
      fs.readFileSync(path.join(old, 'pb_data/data.db'), 'utf8') === 'records',
    JSON.stringify(upgrade)
  );
  check(
    'the backup holds the old binary and its pb_data',
    Boolean(backup) &&
      path.basename(backup).startsWith(`backup-${OLD}-`) &&
      versionOf(path.join(backup, 'pocketbase')) === OLD &&
      fs.readFileSync(path.join(backup, 'pb_data/data.db'), 'utf8') === 'records',
    String(backup)
  );

  const broken = makeFolder();
  fs.writeFileSync(path.join(broken, 'pocketbase'), 'not a program', { mode: 0o755 });
  await install(broken);
  check(
    'a binary that does not run is replaced',
    versionOf(path.join(broken, 'pocketbase')) === NEW
  );

  await expectRefused(
    'a download with another sum',
    makeFolder({ version: OLD, hasData: true }),
    { content: makeArchive('6.6.6') },
    'SHA-256'
  );
  const other = makeArchive('0.0.1-alpha.17');
  await expectRefused(
    'a release that reports another version',
    makeFolder({ version: OLD, hasData: true }),
    { content: other, release: pinOf(other) },
    'reports the version'
  );
  await expectRefused(
    'a server on :8090',
    makeFolder({ version: OLD, hasData: true }),
    { isUp: true },
    ':8090'
  );

  for (const name of ['pocketbase', 'pb_data']) {
    const main = makeFolder({ version: OLD, hasData: true });
    const linked = makeFolder({ version: OLD, hasData: true });
    fs.rmSync(path.join(linked, name), { recursive: true });
    fs.symlinkSync(path.join(main, name), path.join(linked, name));
    await expectRefused(`a linked ${name}`, linked, {}, 'main checkout');
  }

  const collections = [
    { id: 's', name: '_superusers', system: true, fields: [] },
    { id: 'l', name: '_llm_calls', system: true, fields: [] },
    {
      id: 'u',
      name: 'users',
      system: false,
      fields: [
        { id: 'e', help: '', exceptDomains: [], onlyDomains: ['a.test'] },
        { id: 'n', exceptDomains: null, onlyDomains: [] },
        { id: 't', help: 'Shown' },
      ],
    },
  ];
  const fieldsOf = (schema, name) =>
    JSON.stringify(schema.find(collection => collection.name === name)?.fields);
  check(
    'the export leaves the collections of an extension out',
    collections
      .filter(isExported)
      .map(({ name }) => name)
      .join() === '_superusers,users'
  );
  const previous = [
    {
      id: 'u',
      fields: [
        { id: 'e', exceptDomains: null, onlyDomains: null },
        { id: 'n', exceptDomains: [], onlyDomains: ['old.test'] },
      ],
    },
  ];
  const users = fieldsOf(toSchema(collections, previous), 'users');
  check(
    'an empty help is dropped, an empty domain list keeps the form of the file, real values stay',
    users ===
      JSON.stringify([
        { id: 'e', exceptDomains: null, onlyDomains: ['a.test'] },
        { id: 'n', exceptDomains: [], onlyDomains: [] },
        { id: 't', help: 'Shown' },
      ]),
    users
  );
  const unknown = fieldsOf(toSchema(collections), 'users');
  check(
    'with no file yet, the domain lists stay as the instance gives them',
    unknown.includes('"exceptDomains":[],"onlyDomains":["a.test"]'),
    unknown
  );
} finally {
  fs.rmSync(WORK, { recursive: true, force: true });
}

if (failures.length) {
  console.error(`\n✗ ${failures.length} check(s) failed:`);
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}
console.log('\nAll PocketOne install checks passed.');
