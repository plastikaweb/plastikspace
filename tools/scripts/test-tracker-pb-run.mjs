#!/usr/bin/env node
/**
 * META-91: tests apps/tracker-pocketbase/scripts/run.js in a temporary repository with a linked
 * worktree, where PocketBase is a stub that answers on the port it gets, and with free ports of
 * this machine instead of 8091.
 *
 * A worktree with no PocketBase starts the one of the main checkout, and one that has its own
 * starts that. When one already answers, a second run says so and starts nothing. A port that
 * something else has, and no PocketBase anywhere, end with an error.
 *
 * Run: yarn tracker:pb:run:test (CI: check.cjs).
 */
import { execFileSync, spawn } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';

const ROOT = path.join(import.meta.dirname, '../..');
const SCRIPTS = 'apps/tracker-pocketbase/scripts';
const BACKEND = 'apps/tracker-pocketbase/pocketbase';
// realpath: the temporary folder of macOS is behind a link, and git and the stub give the real one.
const WORK = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'tracker-pb-run-')));
const LIMIT_MS = 10_000;
/** A hook runs this with GIT_DIR set, which would send the git commands below to the real repo. */
const ENV = Object.fromEntries(
  Object.entries(process.env).filter(([key]) => !key.startsWith('GIT_'))
);
const STUB = `#!/usr/bin/env node
const args = process.argv.slice(2);
if (process.env.STUB_FAILS) process.exit(7);
const port = Number(args.find(arg => arg.startsWith('--http=')).split(':').at(-1));
require('node:http')
  .createServer((_request, response) => response.end('{"message":"API is healthy.","code":200}'))
  .listen(port, '127.0.0.1', () => console.log('PB ' + process.cwd() + ' ' + args.join(' ')));
`;

const failures = [];
/** The process group of each run, to leave none of its stubs behind. */
const groups = [];

/**
 * Records a check.
 * @param {string} name The case name.
 * @param {boolean} passed Whether it passed.
 * @param {string} [detail] What was found instead.
 */
function check(name, passed, detail = '') {
  if (passed) process.stdout.write(`✓ ${name}\n`);
  else failures.push(`${name}${detail ? `:\n${detail}` : ''}`);
}

/**
 * Listens on a port of this machine.
 * @param {number} port The port, or 0 for any.
 * @returns {Promise<net.Server>} The server.
 */
async function listen(port) {
  const server = net.createServer(socket => socket.destroy()).listen(port, '127.0.0.1');
  await once(server, 'listening');

  return server;
}

/**
 * Ports that were free a moment ago, all different.
 * @param {number} count How many.
 * @returns {Promise<number[]>} The ports.
 */
async function freePorts(count) {
  const servers = await Promise.all(Array.from({ length: count }, () => listen(0)));
  const ports = servers.map(server => server.address().port);
  await Promise.all(servers.map(server => once(server.close(), 'close')));

  return ports;
}

/**
 * Runs git in a folder.
 * @param {string} cwd The folder.
 * @param {string[]} args Its arguments.
 * @returns {Buffer} What it prints.
 */
const git = (cwd, ...args) => execFileSync('git', args, { cwd, env: ENV });

/**
 * Puts the scripts of the repo in a checkout.
 * @param {string} dir The checkout.
 */
function addScripts(dir) {
  fs.cpSync(path.join(ROOT, SCRIPTS), path.join(dir, SCRIPTS), { recursive: true });
  fs.mkdirSync(path.join(dir, BACKEND), { recursive: true });
  // instance.js imports the PocketBase client.
  fs.symlinkSync(path.join(ROOT, 'node_modules'), path.join(dir, 'node_modules'));
}

/**
 * A main checkout and a worktree linked to it, with the scripts and no PocketBase.
 * @param {string} name The name of their folder.
 * @returns {{ main: string, worktree: string }} Their folders.
 */
function makeCheckouts(name) {
  const main = path.join(WORK, name, 'main');
  const worktree = path.join(WORK, name, 'worktree');
  fs.mkdirSync(main, { recursive: true });
  git(main, 'init', '-q', '-b', 'develop');
  const author = ['-c', 'user.name=test', '-c', 'user.email=test@example.invalid'];
  git(main, ...author, 'commit', '-q', '--allow-empty', '--no-gpg-sign', '-m', 'first');
  git(main, 'worktree', 'add', '-q', '-b', 'feat/linked', worktree);
  addScripts(main);
  addScripts(worktree);

  return { main, worktree };
}

/**
 * Gives a checkout its PocketBase.
 * @param {string} dir The checkout.
 * @returns {void}
 */
const install = dir =>
  fs.writeFileSync(path.join(dir, BACKEND, 'pocketbase'), STUB, { mode: 0o755 });

/**
 * Runs the script until it ends or its PocketBase listens.
 * @param {string} dir The checkout.
 * @param {number} port The port.
 * @param {object} [env] More environment.
 * @returns {Promise<{ output: string, code: number | null, stop: () => Promise<void> }>} What it
 *   wrote, its exit code, null while it serves, and what stops it.
 */
async function run(dir, port, env = {}) {
  const child = spawn(process.execPath, [path.join(dir, SCRIPTS, 'run.js')], {
    detached: true,
    env: { ...ENV, TRACKER_PB_RUN_TEST_PORT: port, ...env },
  });
  groups.push(child.pid);
  const ended = once(child, 'exit');
  let output = '';
  const code = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`no answer in time:\n${output}`)), LIMIT_MS);
    const settle = value => {
      clearTimeout(timer);
      resolve(value);
    };
    const read = chunk => {
      output += chunk;
      if (output.includes('PB ')) settle(null);
    };
    child.stdout.on('data', read);
    child.stderr.on('data', read);
    once(child, 'close').then(([value]) => settle(value));
  });
  const stop = async () => {
    child.kill('SIGTERM');
    await ended;
  };

  return { output, code, stop };
}

/**
 * A worktree with no PocketBase, and a second run while the first one is up.
 * @param {number} port A free port.
 */
async function testBorrowed(port) {
  const { main, worktree } = makeCheckouts('borrowed');
  install(main);
  const first = await run(worktree, port);
  const command = `PB ${path.join(main, BACKEND)} serve --http=127.0.0.1:${port} --automigrate=false\n`;
  check(
    'a worktree with no PocketBase starts the one of the main checkout, in its folder',
    first.output.includes(command) && first.output.includes('PocketBase of the main checkout'),
    first.output
  );
  const second = await run(worktree, port);
  check(
    'a second run says that one is running, starts nothing and ends well',
    second.code === 0 &&
      second.output.includes(`already running on http://127.0.0.1:${port}`) &&
      !second.output.includes('another checkout'),
    `exit ${second.code}\n${second.output}`
  );
  const owner = await run(main, port);
  check(
    'a checkout that has its own hears that the one running may be of another',
    owner.code === 0 && owner.output.includes('another checkout'),
    `exit ${owner.code}\n${owner.output}`
  );
  await first.stop();
  const isStopped = await listen(port).then(
    server => Boolean(server.close()),
    () => false
  );
  check('SIGTERM stops PocketBase too', isStopped);
}

/**
 * A worktree that ran its own setup.
 * @param {number} port A free port.
 */
async function testOwn(port) {
  const { main, worktree } = makeCheckouts('own');
  install(main);
  install(worktree);
  const own = await run(worktree, port);
  check(
    'a worktree that has its own PocketBase starts that one',
    own.output.includes(`PB ${path.join(worktree, BACKEND)} serve`) &&
      own.output.includes('PocketBase of this checkout'),
    own.output
  );
  await own.stop();
}

/**
 * What ends with an error.
 * @param {number} port A free port.
 */
async function testErrors(port) {
  const { main, worktree } = makeCheckouts('errors');
  const nothing = await run(worktree, port);
  check(
    'no PocketBase anywhere: exit 1, and it says where to install it',
    nothing.code === 1 && nothing.output.includes(`run yarn tracker:pb:setup in ${main}`),
    `exit ${nothing.code}\n${nothing.output}`
  );
  install(main);
  const failed = await run(worktree, port, { STUB_FAILS: '1' });
  check(
    'the exit code of PocketBase is kept',
    failed.code === 7,
    `exit ${failed.code}\n${failed.output}`
  );
  const other = await listen(port);
  const taken = await run(worktree, port);
  check(
    'a port that something else has: exit 1, and nothing starts',
    taken.code === 1 && taken.output.includes(`port ${port} is taken`),
    `exit ${taken.code}\n${taken.output}`
  );
  other.close();
}

try {
  const ports = await freePorts(3);
  await Promise.all([testBorrowed(ports[0]), testOwn(ports[1]), testErrors(ports[2])]);
} catch (error) {
  failures.push(error.stack);
} finally {
  for (const pid of groups) {
    try {
      process.kill(-pid, 'SIGKILL');
    } catch {
      // It had ended.
    }
  }
  fs.rmSync(WORK, { recursive: true, force: true });
}

if (failures.length) {
  process.stderr.write(`\n✗ ${failures.join('\n✗ ')}\n`);
  process.exit(1);
}
process.stdout.write('\ntracker-pb-run: all cases pass\n');
