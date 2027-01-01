#!/usr/bin/env node
/**
 * META-90: serves the tracker on the first free port, and says which checkout it is.
 *
 * With a task per worktree, the second server found 4205 taken and ended. The ports go from ten to
 * ten: 4200 to 4204 are of the other apps, and 4305 of the production build (apps/tracker/README.md).
 *
 * Nx runs a target once per checkout: a second run waits for the first and never opens its port. So
 * this notes its port in .nx, and a second run gives the address of the first instead. The other
 * checkouts read the note too: the server opens its port only after the first build.
 *
 * Run: yarn tracker:serve, with the SCSS watcher, or yarn tracker:serve:app.
 * Exit codes: the one of Nx; 0 when this checkout is already served; 2 with arguments; 1 with no
 * free port.
 */
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '../..');
const NOTE_FILE = '.nx/tracker-serve.json';
const NOTE = path.join(ROOT, NOTE_FILE);
/** Its test gives ports of its own: the real ones may be in use. */
const PORTS =
  process.env.TRACKER_SERVE_PORTS?.split(',').map(Number) ??
  Array.from({ length: 10 }, (_, index) => 4205 + index * 10);
/** The dev server takes the first one; a server on one of the others would answer for localhost. */
const HOSTS = ['0.0.0.0', '127.0.0.1', '::1'];
/** A machine with no IPv6. */
const NO_SUCH_HOST = new Set(['EADDRNOTAVAIL', 'EAFNOSUPPORT']);

/**
 * Whether a server could listen there.
 * @param {number} port The port.
 * @param {string} host The address.
 * @returns {Promise<boolean>} False when another one does.
 */
function canListen(port, host) {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once('error', error => {
      if (error.code === 'EADDRINUSE') resolve(false);
      else if (NO_SUCH_HOST.has(error.code)) resolve(true);
      else reject(error);
    });
    server.listen({ port, host, exclusive: true }, () => server.close(() => resolve(true)));
  });
}

/**
 * Whether nothing listens on a port of this machine.
 * @param {number} port The port.
 * @returns {Promise<boolean>} True when it is free.
 */
async function isFree(port) {
  for (const host of HOSTS) if (!(await canListen(port, host))) return false;

  return true;
}

/**
 * The first free port of a list.
 * @param {number[]} ports The ports, in order of preference.
 * @returns {Promise<number | null>} The port, or null when all are taken.
 */
async function firstFreePort(ports) {
  for (const port of ports) if (await isFree(port)) return port;

  return null;
}

/**
 * Whether a process is running.
 * @param {number} pid Its number.
 * @returns {boolean} True when it is.
 */
function isAlive(pid) {
  try {
    process.kill(pid, 0);

    return true;
  } catch (error) {
    return error.code === 'EPERM';
  }
}

/**
 * The port that the running command of a checkout noted.
 * @param {string} checkout Its folder.
 * @returns {number | null} The port, or null when no command runs there.
 */
function notedPort(checkout) {
  try {
    const { pid, port } = JSON.parse(fs.readFileSync(path.join(checkout, NOTE_FILE), 'utf8'));

    return isAlive(pid) ? port : null;
  } catch (error) {
    if (error.code === 'ENOENT' || error instanceof SyntaxError) return null;
    throw error;
  }
}

/**
 * The port where this checkout is already served. A note may outlive its server, and its pid go to
 * another process, so the port has to be taken too.
 * @returns {Promise<number | null>} The port, or null when it is not served.
 */
async function servedPort() {
  const port = notedPort(ROOT);

  return port && !(await isFree(port)) ? port : null;
}

/**
 * Runs git in this checkout.
 * @param {string[]} args Its arguments.
 * @returns {string} What it prints.
 */
const git = args => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' }).trim();

/**
 * The ports that the other checkouts have or are about to open.
 * @returns {Set<number | null>} The ports.
 */
function portsOfOthers() {
  const checkouts = git(['worktree', 'list', '--porcelain'])
    .split('\n')
    .filter(line => line.startsWith('worktree '))
    .map(line => line.slice('worktree '.length));

  return new Set(checkouts.filter(checkout => checkout !== ROOT).map(notedPort));
}

/**
 * The branch of this checkout.
 * @returns {string} Its name, or the commit when there is none.
 */
function branchName() {
  return (
    git(['branch', '--show-current']) || `no branch, at ${git(['rev-parse', '--short', 'HEAD'])}`
  );
}

/**
 * Serves the app until it ends.
 * @param {number} port The port.
 * @returns {Promise<number>} The exit code.
 */
function serve(port) {
  fs.mkdirSync(path.dirname(NOTE), { recursive: true });
  fs.writeFileSync(NOTE, JSON.stringify({ pid: process.pid, port }));
  process.once('exit', () => fs.rmSync(NOTE, { force: true }));

  return new Promise((resolve, reject) => {
    const nx = path.join(ROOT, 'node_modules/.bin/nx');
    const child = spawn(nx, ['run', 'tracker:serve', `--port=${port}`], {
      cwd: ROOT,
      stdio: 'inherit',
    });
    // Ctrl+C reaches Nx by itself: the terminal sends it to both.
    process.on('SIGINT', () => {});
    for (const signal of ['SIGTERM', 'SIGHUP']) process.on(signal, () => child.kill(signal));
    child.once('error', reject);
    child.once('exit', (code, signal) => resolve(code ?? 128 + os.constants.signals[signal]));
  });
}

/**
 * Runs the command.
 * @param {string[]} args The arguments after the script name.
 * @returns {Promise<number>} The exit code.
 */
async function main(args) {
  if (args.length) {
    console.error('❌ It takes no arguments. For others: yarn nx run tracker:serve --port=<port>');

    return 2;
  }
  const where = `   Checkout: ${path.basename(ROOT)}\n   Branch:   ${branchName()}\n`;
  const served = await servedPort();

  if (served) {
    console.info(`\nℹ️  This checkout is already served on http://localhost:${served}\n${where}`);

    return 0;
  }
  const taken = portsOfOthers();
  const port = await firstFreePort(PORTS.filter(candidate => !taken.has(candidate)));

  if (!port) {
    console.error(`❌ Every port is taken: ${PORTS.join(', ')}. Stop a server first.`);

    return 1;
  }
  console.info(`\n🚀 plastikTracker on http://localhost:${port}\n${where}`);

  return serve(port);
}

process.exitCode = await main(process.argv.slice(2));
