/**
 * META-71 — installs the PocketOne release pinned in pocketone-release.json, a build of
 * PocketBase, as apps/eco-pocketbase/pocketbase/pocketbase. How to move to another release:
 * POCKETBASE.md, "PocketOne".
 */
import fs from 'node:fs';
import path from 'node:path';
import { installRelease } from './install-pocketone.js';

const DIR = path.join(import.meta.dirname, '../pocketbase');
const release = JSON.parse(
  fs.readFileSync(path.join(import.meta.dirname, 'pocketone-release.json'), 'utf8')
);

/**
 * Downloads the release file.
 * @param {string} url Its address.
 * @returns {Promise<Buffer>} Its content.
 */
async function fetchArchive(url) {
  console.info(`⬇️  Downloading ${url}`);
  const response = await fetch(url);
  if (!response.ok) throw new Error(`the download answered ${response.status}`);

  return Buffer.from(await response.arrayBuffer());
}

/**
 * Whether a server may be using pb_data: only a refused connection proves that none is. A sandbox
 * that blocks the port, for one, fails in another way.
 * @returns {Promise<boolean>} Whether it may.
 */
async function isServing() {
  try {
    await fetch('http://127.0.0.1:8090/api/health', { signal: AbortSignal.timeout(2000) });

    return true;
  } catch (error) {
    return error.cause?.code !== 'ECONNREFUSED';
  }
}

try {
  const { installed, backup } = await installRelease({
    dir: DIR,
    release,
    fetchArchive,
    isServing,
  });
  if (backup) {
    console.info(`💾 The previous binary and its pb_data are in ${path.relative('.', backup)}`);
  }
  console.info(
    installed
      ? `✅ PocketOne ${release.version} installed`
      : `✅ PocketOne ${release.version} is already installed`
  );
} catch (error) {
  console.error(`❌ PocketOne ${release.version} was not installed: ${error.message}`);
  process.exit(1);
}
