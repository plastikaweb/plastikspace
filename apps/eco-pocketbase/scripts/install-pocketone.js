import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

/** The names Node and the release files give each platform. */
const OS_NAMES = { darwin: 'darwin', linux: 'linux', win32: 'windows' };
const ARCH_NAMES = { x64: 'amd64', arm64: 'arm64' };

/**
 * The release file of a machine.
 * @param {{ version: string, sha256: Record<string, string> }} release The pinned release.
 * @param {string} platform As `process.platform` gives it.
 * @param {string} arch As `process.arch` gives it.
 * @returns {{ url: string, sha256: string }} Where it is and the sum it must have.
 */
export function assetOf(release, platform, arch) {
  const target = `${OS_NAMES[platform]}_${ARCH_NAMES[arch]}`;
  const sha256 = release.sha256[target];
  if (!sha256) throw new Error(`no pinned PocketOne release for ${platform} ${arch}`);

  return {
    url: `https://github.com/pocketonehq/pocketone/releases/download/v${release.version}/pocketone_${release.version}_${target}.zip`,
    sha256,
  };
}

/**
 * The version a binary reports. PocketBase prints "pocketbase version 0.36.7" and PocketOne
 * "0.0.1-alpha.17 (PocketBase 0.43.3)".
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
 * Extracts a zip with the first tool of the machine that can.
 * @param {string} zip The file.
 * @param {string} dir The folder that receives its content.
 */
function extract(zip, dir) {
  const tools =
    process.platform === 'win32'
      ? [
          [
            'powershell',
            '-NoProfile',
            '-Command',
            `Expand-Archive -LiteralPath '${zip.replaceAll("'", "''")}' -DestinationPath '${dir.replaceAll("'", "''")}' -Force`,
          ],
        ]
      : [
          ['unzip', '-q', '-o', zip, '-d', dir],
          ['python3', '-I', '-m', 'zipfile', '-e', zip, dir],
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
 * Whether a path is a symbolic link, broken ones included.
 * @param {string} file The path.
 * @returns {boolean} Whether it is.
 */
const isLink = file => fs.lstatSync(file, { throwIfNoEntry: false })?.isSymbolicLink() ?? false;

/**
 * Refuses to replace a binary that other checkouts share, or one whose data may be in use.
 * @param {{ dir: string, binary: string, data: string, isServing: () => Promise<boolean> }} place Where
 *   it is installed, and whether a server answers on the local port.
 */
async function assertReplaceable({ dir, binary, data, isServing }) {
  const link = [binary, data].find(isLink);
  if (link) {
    throw new Error(
      `${path.relative(dir, link)} is a link to ${fs.readlinkSync(link)}, which other checkouts use: run yarn eco-store:pb:download in the main checkout`
    );
  }
  if (fs.existsSync(data) && (await isServing())) {
    throw new Error(
      'a PocketBase is running on :8090: stop it first, so that pb_data can be copied'
    );
  }
}

/**
 * Installs the pinned PocketOne as `pocketbase`, the name every script starts. A binary of
 * another version is replaced; with it, pb_data and that binary are first copied to
 * `backup-<version>-<time>`, because a newer version migrates the data when it opens it.
 * Nothing in the folder changes before the download has the pinned sum.
 * @param {object} options What to install and where.
 * @param {string} options.dir The PocketBase folder.
 * @param {{ version: string, sha256: Record<string, string> }} options.release The pinned release.
 * @param {(url: string) => Promise<Buffer>} options.fetchArchive Downloads the release file.
 * @param {() => Promise<boolean>} options.isServing Whether a server answers on the local port.
 * @returns {Promise<{ installed: boolean, backup: string | null }>} Whether it installed the
 *   binary, and the folder of the backup when it made one.
 */
export async function installRelease({ dir, release, fetchArchive, isServing }) {
  const suffix = process.platform === 'win32' ? '.exe' : '';
  const binary = path.join(dir, `pocketbase${suffix}`);
  const data = path.join(dir, 'pb_data');
  const current = versionOf(binary);
  if (current === release.version) return { installed: false, backup: null };

  await assertReplaceable({ dir, binary, data, isServing });
  const { url, sha256 } = assetOf(release, process.platform, process.arch);
  const archive = await fetchArchive(url);
  const actual = createHash('sha256').update(archive).digest('hex');
  if (actual !== sha256) {
    throw new Error(`${url} has the SHA-256 ${actual}, and the pinned one is ${sha256}`);
  }

  fs.mkdirSync(dir, { recursive: true });
  // In the same folder, so that the last step is a rename within one disk.
  const work = fs.mkdtempSync(path.join(dir, '.download-'));
  try {
    const zip = path.join(work, 'pocketone.zip');
    const extracted = path.join(work, `pocketone${suffix}`);
    fs.writeFileSync(zip, archive);
    extract(zip, work);
    fs.chmodSync(extracted, 0o755);
    const downloaded = versionOf(extracted);
    if (downloaded !== release.version) {
      throw new Error(`the downloaded binary reports the version ${downloaded}`);
    }

    const backup = backUp({ dir, binary, data, version: current ?? 'unknown' });
    fs.renameSync(extracted, binary);

    return { installed: true, backup };
  } finally {
    fs.rmSync(work, { recursive: true, force: true });
  }
}

/**
 * Copies pb_data, and the binary that wrote it, to a new folder.
 * @param {{ dir: string, binary: string, data: string, version: string }} source What to copy.
 * @returns {string | null} The folder, or null when there is no pb_data.
 */
function backUp({ dir, binary, data, version }) {
  if (!fs.existsSync(data)) return null;
  const time = new Date().toISOString().replace(/[:.]/g, '-');
  const backup = path.join(dir, `backup-${version}-${time}`);
  // Copy-on-write where the disk has it.
  const options = { recursive: true, mode: fs.constants.COPYFILE_FICLONE };
  fs.cpSync(data, path.join(backup, 'pb_data'), options);
  if (fs.existsSync(binary)) fs.cpSync(binary, path.join(backup, path.basename(binary)), options);

  return backup;
}
