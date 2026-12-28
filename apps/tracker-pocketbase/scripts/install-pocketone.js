/**
 * BAS-03: installs the PocketOne pinned in pocketone-release.json as the tracker's `pocketbase`.
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

/** The names Node and the release files give each platform. */
const OS_NAMES = { darwin: 'darwin', linux: 'linux', win32: 'windows' };
const ARCH_NAMES = { x64: 'amd64', arm64: 'arm64' };
const SUFFIX = process.platform === 'win32' ? '.exe' : '';

/**
 * The binary of a PocketBase folder.
 * @param {string} dir The folder.
 * @returns {string} Its path.
 */
export const binaryOf = dir => path.join(dir, `pocketbase${SUFFIX}`);

/**
 * The pinned release.
 * @returns {{ version: string, sha256: Record<string, string> }} Its version and the sum of each file.
 */
export function readRelease() {
  return JSON.parse(
    fs.readFileSync(path.join(import.meta.dirname, 'pocketone-release.json'), 'utf8')
  );
}

/**
 * The version a binary reports, such as "0.0.1-alpha.17 (PocketBase 0.43.3)".
 * @param {string} binary Its path.
 * @returns {string | null} The version, or null when it is missing or does not run.
 */
export function versionOf(binary) {
  try {
    const output = execFileSync(binary, ['--version'], {
      cwd: path.dirname(binary),
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      timeout: 20_000,
    });

    return output.match(/\d+\.\d+\.\d+(?:-[\w.]+)?/)?.[0] ?? null;
  } catch {
    return null;
  }
}

/**
 * Downloads a file.
 * @param {string} url Its address.
 * @returns {Promise<Buffer>} Its content.
 */
async function download(url) {
  console.info(`⬇️  Downloading ${url}`);
  const response = await fetch(url);
  if (!response.ok) throw new Error(`the download answered ${response.status}`);

  return Buffer.from(await response.arrayBuffer());
}

/**
 * Extracts a zip with the first tool of the machine that can.
 * @param {string} zip The file.
 * @param {string} dir The folder that receives its content.
 */
function extract(zip, dir) {
  const tools = [
    ['unzip', '-q', '-o', zip, '-d', dir],
    ['python3', '-I', '-m', 'zipfile', '-e', zip, dir],
    // The one of macOS and Windows opens a zip too.
    ['tar', '-xf', zip, '-C', dir],
  ];
  for (const [command, ...args] of tools) {
    try {
      execFileSync(command, args, { stdio: 'ignore' });

      return;
    } catch {
      // The next tool.
    }
  }
  throw new Error(`could not extract the zip with ${tools.map(([name]) => name).join(', ')}`);
}

/**
 * Installs the pinned release, unless it is there. It does not replace a version that has data: a
 * newer one migrates pb_data when it opens it. Nothing changes before the download has its sum.
 * @param {object} options What to install and where.
 * @param {string} options.dir The PocketBase folder.
 * @param {{ version: string, sha256: Record<string, string> }} [options.release] The release.
 * @param {(url: string) => Promise<Buffer>} [options.fetchArchive] Downloads its file.
 * @returns {Promise<boolean>} Whether it installed it.
 */
export async function installRelease({ dir, release = readRelease(), fetchArchive = download }) {
  const binary = binaryOf(dir);
  const current = versionOf(binary);
  if (current === release.version) return false;
  const data = path.join(dir, 'pb_data');
  if (fs.existsSync(data))
    throw new Error(
      `${data} is of ${current ? `the version ${current}` : 'an unknown version'}, and the pinned one is ${release.version}: stop PocketBase, move that folder away and run this again`
    );

  const target = `${OS_NAMES[process.platform]}_${ARCH_NAMES[process.arch]}`;
  const wanted = release.sha256[target];
  if (!wanted) throw new Error(`no pinned PocketOne release for ${target}`);
  const url = `https://github.com/pocketonehq/pocketone/releases/download/v${release.version}/pocketone_${release.version}_${target}.zip`;
  const archive = await fetchArchive(url);
  const actual = createHash('sha256').update(archive).digest('hex');
  if (actual !== wanted)
    throw new Error(`${url} has the SHA-256 ${actual}, and the pinned one is ${wanted}`);

  // In the same folder, so that the last step is a rename within one disk.
  const work = fs.mkdtempSync(path.join(dir, '.download-'));
  try {
    const zip = path.join(work, 'pocketone.zip');
    const extracted = path.join(work, `pocketone${SUFFIX}`);
    fs.writeFileSync(zip, archive);
    extract(zip, work);
    fs.chmodSync(extracted, 0o755);
    const found = versionOf(extracted);
    if (found !== release.version)
      throw new Error(
        `the download is the version ${found}, and the pinned one ${release.version}`
      );
    fs.renameSync(extracted, binary);
  } finally {
    fs.rmSync(work, { recursive: true, force: true });
  }

  return true;
}
