#!/usr/bin/env node
/**
 * BAS-03: tests apps/tracker-pocketbase/scripts/install-pocketone.js. No network and no real
 * binary: the release is a zip made here, whose "binary" is a shell script that prints a version,
 * so this needs a Unix.
 *
 * It installs into an empty folder and over another version with no data, downloads nothing when the
 * pinned version is there, and leaves the folder as it was when pb_data is of another version or of
 * a missing one, the sum is another one or the download is not the pinned version.
 *
 * Run: yarn tracker:pb:setup:test (CI: check.cjs).
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  installRelease,
  readRelease,
  versionOf,
} from '../../apps/tracker-pocketbase/scripts/install-pocketone.js';

const WORK = fs.mkdtempSync(path.join(os.tmpdir(), 'tracker-pocketone-'));
const NEW = '0.0.2-alpha.1';
const OLD = '0.36.7';
const TARGETS = Object.keys(readRelease().sha256);

const failures = [];

/**
 * Records a check.
 * @param {string} name The case name.
 * @param {boolean} passed Whether it passed.
 * @param {string} [detail] What was found instead.
 */
function check(name, passed, detail = '') {
  if (passed) process.stdout.write(`✓ ${name}\n`);
  else failures.push(`${name}${detail ? `: ${detail}` : ''}`);
}

/**
 * Writes a program that prints a version.
 * @param {string} file Its path.
 * @param {string} version The version.
 */
const writeBinary = (file, version) =>
  fs.writeFileSync(file, `#!/bin/sh\necho "${version} (PocketBase 0.43.3)"\n`, { mode: 0o755 });

/**
 * A release file.
 * @param {string} version The version its binary reports.
 * @returns {Buffer} The zip.
 */
function makeArchive(version) {
  const dir = fs.mkdtempSync(path.join(WORK, 'zip-'));
  writeBinary(path.join(dir, 'pocketone'), version);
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
  if (version) writeBinary(path.join(dir, 'pocketbase'), version);
  if (hasData) {
    fs.mkdirSync(path.join(dir, 'pb_data'));
    fs.writeFileSync(path.join(dir, 'pb_data/data.db'), 'records');
  }

  return dir;
}

/**
 * What a folder holds.
 * @param {string} dir The folder.
 * @returns {string} Its files, each with its content.
 */
const contentOf = dir =>
  fs
    .readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile())
    .map(entry => path.join(entry.parentPath, entry.name))
    .sort()
    .map(file => `${path.relative(dir, file)}: ${fs.readFileSync(file, 'utf8')}`)
    .join('\n');

/**
 * Installs into a folder.
 * @param {string} dir The folder.
 * @param {{ archive: Buffer, pinned?: Buffer }} files What the download returns, and the file whose
 *   sum is pinned: the same one when left out.
 * @returns {Promise<{ isNew?: boolean, error?: string, downloads: number }>} How it went.
 */
async function install(dir, { archive, pinned = archive }) {
  const sum = createHash('sha256').update(pinned).digest('hex');
  const release = { version: NEW, sha256: Object.fromEntries(TARGETS.map(name => [name, sum])) };
  let downloads = 0;
  const fetchArchive = async () => {
    downloads++;

    return archive;
  };
  try {
    return { isNew: await installRelease({ dir, release, fetchArchive }), downloads };
  } catch (error) {
    return { error: error.message, downloads };
  }
}

/**
 * Expects an error that says why, and the folder as it was.
 * @param {string} name The case name.
 * @param {string} dir The folder.
 * @param {{ archive: Buffer, pinned?: Buffer }} files As `install` takes them.
 * @param {string} text What the error must hold.
 */
async function expectRefused(name, dir, files, text) {
  const before = contentOf(dir);
  const { error } = await install(dir, files);
  check(`${name} is refused`, error?.includes(text) ?? false, error ?? 'it was installed');
  check(`${name} changes nothing`, contentOf(dir) === before, contentOf(dir));
}

try {
  const { version, sha256 } = readRelease();
  check('the pin names a version', /^\d+\.\d+\.\d+/.test(version), version);
  check(
    'the pin has a sum for each platform',
    TARGETS.length === 6 && Object.values(sha256).every(sum => /^[0-9a-f]{64}$/.test(sum))
  );

  const archive = makeArchive(NEW);
  for (const [name, dir] of [
    ['an empty folder', makeFolder()],
    ['another version with no data', makeFolder({ version: OLD })],
  ]) {
    const { isNew, error } = await install(dir, { archive });
    check(`${name} gets the pinned version`, isNew === true, error);
    check(`${name} holds only the binary`, fs.readdirSync(dir).join() === 'pocketbase');
    check(`${name} has a binary that runs`, versionOf(path.join(dir, 'pocketbase')) === NEW);
  }

  const ready = await install(makeFolder({ version: NEW, hasData: true }), { archive });
  check(
    'the pinned version is not downloaded again',
    ready.isNew === false && ready.downloads === 0,
    ready.error
  );

  await expectRefused(
    'data of another version',
    makeFolder({ version: OLD, hasData: true }),
    { archive },
    `of the version ${OLD}`
  );
  await expectRefused(
    'data with no binary',
    makeFolder({ hasData: true }),
    { archive },
    'of an unknown version'
  );
  await expectRefused(
    'a download with another sum',
    makeFolder({ version: OLD }),
    { archive, pinned: Buffer.from('another file') },
    'SHA-256'
  );
  await expectRefused(
    'a download that is another version',
    makeFolder({ version: OLD }),
    { archive: makeArchive('0.0.3') },
    'the version 0.0.3'
  );
} finally {
  fs.rmSync(WORK, { recursive: true, force: true });
}

for (const failure of failures) process.stderr.write(`✗ ${failure}\n`);
process.stdout.write(failures.length ? `${failures.length} failed\n` : 'All cases passed\n');
process.exitCode = failures.length ? 1 : 0;
