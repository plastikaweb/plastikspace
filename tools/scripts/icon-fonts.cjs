#!/usr/bin/env node
/**
 * META-69 — downloads the icon font each app serves.
 *
 * eco-store, eco-admin and tracker serve Material Symbols themselves, cut down to the icons they draw:
 * the whole variable font weighs several MB. Each app lists its icons in `material-symbols.txt`,
 * one name per line in alphabetical order. This script asks Google Fonts for that subset and
 * writes it to `public/fonts/material-symbols/material-symbols-outlined.woff2`; commit both files.
 * Google Fonts ignores a name it does not know, and the app then shows that name as text.
 *
 * Nothing runs it on its own: run it after changing a list. It needs the network.
 *
 * Usage:
 *   node tools/scripts/icon-fonts.cjs [eco-store|eco-admin|tracker]   (all when none is given)
 *
 * Exit codes: 0 written; 1 a list is wrong or a download failed; 2 usage error.
 */

const fs = require('node:fs');
const path = require('node:path');

const REPO_ROOT = path.resolve(__dirname, '..', '..');
const APPS = ['eco-store', 'eco-admin', 'tracker'];
const AXES = 'opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200';
/** Google Fonts answers woff2 only to a browser it knows; to any other client it sends TTF. */
const USER_AGENT =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36';
const FONT_URL_RE = /url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\) format\('woff2'\)/g;
const TIMEOUT_MS = 30_000;

/**
 * Reads the icon names of an app.
 * @param {string} app The app folder under apps/.
 * @returns {string[]} The names, which are unique and in alphabetical order.
 */
function readIcons(app) {
  const names = fs
    .readFileSync(path.join(REPO_ROOT, 'apps', app, 'material-symbols.txt'), 'utf8')
    .split('\n')
    .filter(Boolean);
  const invalid = names.filter(name => !/^[a-z0-9_]+$/.test(name));
  if (invalid.length > 0) throw new Error(`not an icon name: ${invalid.join(', ')}`);

  // The order keeps the diff of a new icon to one line and a repeated name visible.
  const misplaced = names.find((name, index) => index > 0 && names[index - 1] >= name);
  if (misplaced) throw new Error(`"${misplaced}" is repeated or out of alphabetical order`);
  if (names.length === 0) throw new Error('the list is empty');

  return names;
}

/**
 * Downloads a URL.
 * @param {string} url The address.
 * @returns {Promise<Buffer>} The body of the answer.
 */
async function download(url) {
  const response = await fetch(url, {
    headers: { 'user-agent': USER_AGENT },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`${new URL(url).host} answered ${response.status}`);

  return Buffer.from(await response.arrayBuffer());
}

/**
 * Writes the icon font of an app.
 * @param {string} app The app folder under apps/.
 * @returns {Promise<string>} What was written, in one line.
 */
async function writeFont(app) {
  const icons = readIcons(app);
  const css = await download(
    `https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:${AXES}&icon_names=${icons.join(',')}`
  );
  const urls = [...css.toString('utf8').matchAll(FONT_URL_RE)].map(match => match[1]);
  if (urls.length !== 1) throw new Error(`expected one woff2 file, got ${urls.length}`);

  const font = await download(urls[0]);
  if (font.toString('latin1', 0, 4) !== 'wOF2') throw new Error('the font is not a woff2 file');

  const target = path.join('apps', app, 'public/fonts/material-symbols');
  fs.mkdirSync(path.join(REPO_ROOT, target), { recursive: true });
  fs.writeFileSync(path.join(REPO_ROOT, target, 'material-symbols-outlined.woff2'), font);

  return `${app}: ${icons.length} icons, ${Math.round(font.length / 1024)} KB`;
}

/**
 * Runs the command line.
 * @returns {Promise<void>} Resolves when every app is done.
 */
async function main() {
  const args = process.argv.slice(2);
  const unknown = args.filter(arg => !APPS.includes(arg));
  if (unknown.length > 0) {
    console.error(`Unknown app: ${unknown.join(', ')}. Use ${APPS.join(' or ')}.`);
    process.exitCode = 2;

    return;
  }

  for (const app of args.length > 0 ? args : APPS) {
    try {
      console.log(`✓ ${await writeFont(app)}`);
    } catch (error) {
      console.error(`✗ ${app}: ${error.message}`);
      process.exitCode = 1;
    }
  }
}

main();
