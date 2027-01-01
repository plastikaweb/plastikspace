#!/usr/bin/env node
/**
 * META-90: tests tools/scripts/tracker-serve.mjs in temporary checkouts, where Nx is a stub that
 * listens on the port it gets, and with free ports of this machine instead of 4205 and the rest.
 *
 * Two checkouts get a port each and name their branch. A second run in one gives the address of the
 * first and starts nothing. A port is skipped when it is taken on one address only or another
 * worktree is about to open it, and a note left by a server that is gone is not believed. With no
 * free port, with an argument and when Nx fails, it ends with an error.
 *
 * Run: yarn tracker:serve:test (CI: check.cjs).
 */
import { execFileSync, spawn } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';

const SCRIPT = path.join(import.meta.dirname, 'tracker-serve.mjs');
const WORK = fs.mkdtempSync(path.join(os.tmpdir(), 'tracker-serve-'));
const LIMIT_MS = 10_000;
const NX_STUB = `#!/usr/bin/env node
const args = process.argv.slice(2);
if (process.env.STUB_FAILS) process.exit(7);
const port = Number(args.at(-1).replace('--port=', ''));
require('node:net').createServer().listen(port, '0.0.0.0', () => console.log('NX ' + args.join(' ')));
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
 * Listens on a port.
 * @param {number} port The port, or 0 for any.
 * @param {string} host The address.
 * @returns {Promise<net.Server>} The server.
 */
async function listen(port, host) {
  const server = net.createServer().listen(port, host);
  await once(server, 'listening');

  return server;
}

/**
 * Ports that were free a moment ago, all different.
 * @param {number} count How many.
 * @returns {Promise<number[]>} The ports.
 */
async function freePorts(count) {
  const servers = await Promise.all(Array.from({ length: count }, () => listen(0, '0.0.0.0')));
  const ports = servers.map(server => server.address().port);
  await Promise.all(servers.map(server => once(server.close(), 'close')));

  return ports;
}

/**
 * A checkout with the script and the stub.
 * @param {string} name The name of its folder.
 * @param {string} branch Its branch.
 * @returns {string} The folder.
 */
function makeCheckout(name, branch) {
  const dir = path.join(WORK, name);
  fs.mkdirSync(path.join(dir, 'tools/scripts'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'node_modules/.bin'), { recursive: true });
  fs.copyFileSync(SCRIPT, path.join(dir, 'tools/scripts/tracker-serve.mjs'));
  fs.writeFileSync(path.join(dir, 'node_modules/.bin/nx'), NX_STUB, { mode: 0o755 });
  execFileSync('git', ['init', '-q', '-b', branch, dir]);

  return dir;
}

/**
 * Runs the script until it ends or its server listens.
 * @param {string} dir The checkout.
 * @param {number[]} ports The ports it may take.
 * @param {{ args?: string[], env?: object }} [options] Its arguments and more environment.
 * @returns {Promise<{ output: string, code: number | null, stop: () => Promise<void> }>} What it
 *   wrote, its exit code, null while it serves, and what stops it.
 */
async function run(dir, ports, { args = [], env = {} } = {}) {
  const child = spawn(
    process.execPath,
    [path.join(dir, 'tools/scripts/tracker-serve.mjs'), ...args],
    {
      detached: true,
      env: { ...process.env, TRACKER_SERVE_PORTS: ports.join(','), ...env },
    }
  );
  groups.push(child.pid);
  const ended = once(child, 'exit').then(([code]) => code);
  let output = '';
  const code = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`no answer in time:\n${output}`)), LIMIT_MS);
    const settle = value => {
      clearTimeout(timer);
      resolve(value);
    };
    const read = chunk => {
      output += chunk;
      if (output.includes('NX ')) settle(null);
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
 * Two checkouts at once, and a second run in one of them.
 * @param {number[]} ports Three free ports.
 */
async function testSeveralCheckouts(ports) {
  const [one, two] = [makeCheckout('one', 'feat/one'), makeCheckout('two', 'feat/two')];
  const first = await run(one, ports);
  check(
    'the first checkout takes the first port, and Nx gets it',
    first.output.includes(`http://localhost:${ports[0]}\n`) &&
      first.output.includes(`NX run tracker:serve --port=${ports[0]}\n`),
    first.output
  );
  const second = await run(two, ports);
  check(
    'the second one takes the next, and names its folder and its branch',
    second.output.includes(`http://localhost:${ports[1]}\n`) &&
      /Checkout: two\n\s+Branch: +feat\/two\n/.test(second.output),
    second.output
  );
  const again = await run(one, ports);
  check(
    'a second run in a checkout gives the address of the first and starts nothing',
    again.code === 0 &&
      again.output.includes(`already served on http://localhost:${ports[0]}\n`) &&
      !again.output.includes('NX '),
    `exit ${again.code}\n${again.output}`
  );
  await Promise.all([first.stop(), second.stop()]);
  const isStopped = await listen(ports[0], '0.0.0.0').then(
    server => Boolean(server.close()),
    () => false
  );
  check('SIGTERM stops Nx too', isStopped);
  check('and the note goes', !fs.existsSync(path.join(one, '.nx/tracker-serve.json')));
}

/**
 * Ports taken by something else, and a note that is no longer true.
 * @param {number[]} ports Three free ports.
 */
async function testTakenPorts(ports) {
  const dir = makeCheckout('taken', 'feat/taken');
  const other = await listen(ports[0], '127.0.0.1');
  const skipped = await run(dir, ports);
  check(
    'a port taken on 127.0.0.1 only is skipped',
    skipped.output.includes(`http://localhost:${ports[1]}\n`),
    skipped.output
  );
  await skipped.stop();

  fs.writeFileSync(
    path.join(dir, '.nx/tracker-serve.json'),
    JSON.stringify({ pid: 2 ** 30, port: ports[0] })
  );
  const stale = await run(dir, ports);
  check(
    'a note of a process that is gone is not believed, though its port is taken',
    stale.code === null && stale.output.includes(`http://localhost:${ports[1]}\n`),
    stale.output
  );
  await stale.stop();

  fs.writeFileSync(
    path.join(dir, '.nx/tracker-serve.json'),
    JSON.stringify({ pid: process.pid, port: ports[2] })
  );
  const reused = await run(dir, ports);
  check(
    'nor one whose port is free, though its process number is in use',
    reused.code === null && reused.output.includes(`http://localhost:${ports[1]}\n`),
    reused.output
  );
  await reused.stop();

  const none = await run(dir, [ports[0]]);
  check(
    'no free port: exit 1, and Nx does not start',
    none.code === 1 && none.output.includes(`Every port is taken: ${ports[0]}`),
    `exit ${none.code}\n${none.output}`
  );
  other.close();
}

/**
 * A worktree that is still building: it has noted its port and not opened it.
 * @param {number[]} ports Three free ports.
 */
async function testStartingWorktree(ports) {
  const dir = makeCheckout('main', 'develop');
  const worktree = path.join(WORK, 'linked');
  const id = ['-c', 'user.name=test', '-c', 'user.email=test@example.invalid'];
  execFileSync('git', [...id, 'commit', '-q', '--allow-empty', '-m', 'first'], {
    cwd: dir,
  });
  execFileSync('git', ['worktree', 'add', '-q', '-b', 'feat/linked', worktree], { cwd: dir });
  fs.mkdirSync(path.join(worktree, '.nx'));
  fs.writeFileSync(
    path.join(worktree, '.nx/tracker-serve.json'),
    JSON.stringify({ pid: process.pid, port: ports[0] })
  );
  const next = await run(dir, ports);
  check(
    'the port that another worktree is about to open is skipped',
    next.output.includes(`http://localhost:${ports[1]}\n`),
    next.output
  );
  await next.stop();
}

/**
 * What ends with an error.
 * @param {number[]} ports Three free ports.
 */
async function testErrors(ports) {
  const dir = makeCheckout('errors', 'feat/errors');
  const argument = await run(dir, ports, { args: ['--open'] });
  check('an argument: exit 2', argument.code === 2, `exit ${argument.code}\n${argument.output}`);
  const failed = await run(dir, ports, { env: { STUB_FAILS: '1' } });
  check('the exit code of Nx is kept', failed.code === 7, `exit ${failed.code}\n${failed.output}`);
}

try {
  const ports = await freePorts(12);
  await Promise.all([
    testSeveralCheckouts(ports.slice(0, 3)),
    testTakenPorts(ports.slice(3, 6)),
    testErrors(ports.slice(6, 9)),
    testStartingWorktree(ports.slice(9)),
  ]);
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
process.stdout.write('\ntracker-serve: all cases pass\n');
