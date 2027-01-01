/**
 * META-91: starts the tracker's PocketBase (yarn tracker:pb:run), from any worktree.
 *
 * Git ignores the binary and its data, so a worktree with none starts the one of the main checkout.
 * Only one can use the port: when one answers there, this says so and exits 0, which lets the
 * VS Code task "Tracker: arrancar" work in every window.
 */
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { binaryOf } from './install-pocketone.js';
import { BACKEND, PORT, runScript } from './instance.js';

const ROOT = path.join(import.meta.dirname, '../../..');
/** Its test gives a port of its own: the real one may be in use. No other script reads it. */
const port = Number(process.env.TRACKER_PB_RUN_TEST_PORT ?? PORT);
const address = `http://127.0.0.1:${port}`;

/**
 * Whether a PocketBase answers on the port.
 * @returns {Promise<boolean>} False when nothing does, or something else.
 */
async function isRunning() {
  try {
    const response = await fetch(`${address}/api/health`, { signal: AbortSignal.timeout(3000) });

    return (await response.json()).message === 'API is healthy.';
  } catch {
    return false;
  }
}

/**
 * Whether the port is taken.
 * @returns {Promise<boolean>} True when something listens there.
 */
function isTaken() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once('error', error => {
      if (error.code === 'EADDRINUSE') resolve(true);
      else reject(error);
    });
    server.listen({ port, host: '127.0.0.1', exclusive: true }, () =>
      server.close(() => resolve(false))
    );
  });
}

/**
 * The main checkout, which git lists first.
 * @returns {string} Its folder.
 */
function mainCheckout() {
  const list = execFileSync('git', ['worktree', 'list', '--porcelain'], {
    cwd: ROOT,
    encoding: 'utf8',
  });

  return list.split('\n')[0].slice('worktree '.length);
}

/**
 * The PocketBase folder to start: the one of this checkout, or else the one of the main checkout.
 * @returns {{ dir: string, isOwn: boolean }} The folder, and whether it is of this checkout.
 */
function findBackend() {
  if (fs.existsSync(binaryOf(BACKEND))) return { dir: BACKEND, isOwn: true };
  const main = mainCheckout();
  const dir = path.join(main, path.relative(ROOT, BACKEND));
  if (fs.existsSync(binaryOf(dir))) return { dir, isOwn: false };
  throw new Error(`there is no PocketBase to start: run yarn tracker:pb:setup in ${main}`);
}

/**
 * Runs PocketBase until it ends.
 * @param {string} dir Its folder.
 * @returns {Promise<number>} The exit code.
 */
function serve(dir) {
  return new Promise((resolve, reject) => {
    const child = spawn(
      binaryOf(dir),
      ['serve', `--http=127.0.0.1:${port}`, '--automigrate=false'],
      { cwd: dir, stdio: 'inherit' }
    );
    // Ctrl+C reaches PocketBase by itself: the terminal sends it to both.
    process.on('SIGINT', () => undefined);
    for (const signal of ['SIGTERM', 'SIGHUP']) process.on(signal, () => child.kill(signal));
    child.once('error', reject);
    child.once('exit', (code, signal) => resolve(code ?? 128 + os.constants.signals[signal]));
  });
}

await runScript('yarn tracker:pb:run', async () => {
  if (await isRunning()) {
    console.info(`\nℹ️  PocketBase is already running on ${address}, and this uses it.`);
    console.info('   It stops when the terminal that started it closes.');
    if (fs.existsSync(binaryOf(BACKEND)))
      console.info('   It may be the one of another checkout: this one has its own too.');

    return;
  }
  if (await isTaken()) throw new Error(`port ${port} is taken by something that is no PocketBase`);
  const { dir, isOwn } = findBackend();
  console.info(`\n🗄️  PocketBase of ${isOwn ? 'this checkout' : 'the main checkout'}: ${dir}`);
  console.info(`   Its accounts: ${path.join(dir, '../.env')}\n`);
  process.exitCode = await serve(dir);
});
