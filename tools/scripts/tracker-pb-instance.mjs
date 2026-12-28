/**
 * BAS-03: the throwaway PocketBase of tracker-pb-isolation.mjs. It runs the binary of the tracker on
 * a free port, with a data folder of its own that goes away with it.
 */
import { execFile, spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import {
  binaryOf,
  readRelease,
  versionOf,
} from '../../apps/tracker-pocketbase/scripts/install-pocketone.js';

export const BACKEND = path.join(import.meta.dirname, '../../apps/tracker-pocketbase/pocketbase');
const BINARY = binaryOf(BACKEND);

/** What keeps the suite from running, as opposed to a case that fails. */
export class SetupError extends Error {}

/**
 * The API path of the records of a collection.
 * @param {string} collection Its name.
 * @returns {string} The path.
 */
export const records = collection => `/api/collections/${collection}/records`;

/**
 * Calls the instance.
 * @param {string} base Its address.
 * @param {string | null} token The token of whoever asks.
 * @param {string} method The HTTP method.
 * @param {string} route The API path.
 * @param {object} [body] The JSON body.
 * @returns {Promise<{ status: number, json: any }>} The answer.
 */
export async function request(base, token, method, route, body) {
  const response = await fetch(`${base}${route}`, {
    method,
    headers: { 'content-type': 'application/json', ...(token ? { authorization: token } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await response.text();

  return { status: response.status, json: text ? JSON.parse(text) : null };
}

/**
 * A superuser call that must succeed.
 * @param {object} instance The running PocketBase.
 * @param {string} method The HTTP method.
 * @param {string} route The API path.
 * @param {object} [body] The JSON body.
 * @returns {Promise<any>} The JSON answer.
 */
export async function asSuperuser(instance, method, route, body) {
  const { status, json } = await request(instance.base, instance.token, method, route, body);
  if (status >= 300) throw new SetupError(`${method} ${route}: ${status} ${JSON.stringify(json)}`);

  return json;
}

/**
 * A token of a user.
 * @param {object} instance The running PocketBase.
 * @param {string} id The user.
 * @returns {Promise<string>} The token.
 */
export async function tokenOf(instance, id) {
  const route = `/api/collections/users/impersonate/${id}`;

  return (await asSuperuser(instance, 'POST', route, { duration: 3600 })).token;
}

/**
 * A port of 127.0.0.1 that nothing listens on.
 * @returns {Promise<number>} The port.
 */
function freePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });
}

/** Checks that the binary is the pinned one: another version may read a rule another way. */
function assertVersion() {
  const { version } = readRelease();
  const current = versionOf(BINARY);
  if (current !== version)
    throw new SetupError(
      `${BINARY} is ${current ?? 'missing'}, and the pinned version is ${version}: run yarn tracker:pb:setup`
    );
}

/**
 * Starts the instance and loads the schema.
 * @param {object[]} schema The collections.
 * @returns {Promise<{ base: string, token: string, stop: () => void }>} Its address, the token of
 *   its superuser and what removes it.
 */
export async function startInstance(schema) {
  assertVersion();
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'tracker-pb-isolation-'));
  const dirs = [
    `--dir=${path.join(folder, 'pb_data')}`,
    `--migrationsDir=${path.join(folder, 'pb_migrations')}`,
  ];
  // It goes in as an argument: one that starts with a dash would be read as a flag.
  const password = `pw-${randomBytes(18).toString('base64url')}`;
  const credentials = { identity: 'isolation@example.test', password };
  let server;
  const stop = () => {
    server?.kill('SIGKILL');
    fs.rmSync(folder, { recursive: true, force: true });
  };
  process.once('exit', stop);
  for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => process.exit(130));

  // Before the first serve: with no superuser PocketBase opens the installer in a browser.
  const upsert = await promisify(execFile)(BINARY, [
    'superuser',
    'upsert',
    credentials.identity,
    password,
    ...dirs,
  ]);
  // It exits 0 even when it fails, so what it printed is kept for the error of the sign-in.
  let log = `${upsert.stdout}${upsert.stderr}`;
  const port = await freePort();
  const base = `http://127.0.0.1:${port}`;
  server = spawn(
    BINARY,
    [
      'serve',
      `--http=127.0.0.1:${port}`,
      `--hooksDir=${path.join(BACKEND, 'pb_hooks')}`,
      '--hooksWatch=false',
      '--automigrate=false',
      ...dirs,
    ],
    { stdio: ['ignore', 'pipe', 'pipe'] }
  );
  const keep = chunk => (log = `${log}${chunk}`.slice(-4000));
  server.stdout.on('data', keep);
  server.stderr.on('data', keep);

  try {
    await waitFor(base, server);
    const token = await signIn(base, credentials);
    await configure({ base, token }, schema);

    return { base, token, stop };
  } catch (error) {
    // The running child would keep this process alive.
    stop();
    throw new SetupError(`${error.message}\n${log}`, { cause: error });
  }
}

/**
 * Waits until the server answers.
 * @param {string} base Its address.
 * @param {import('node:child_process').ChildProcess} server Its process.
 */
async function waitFor(base, server) {
  const deadline = Date.now() + 15_000;
  while (!(await fetch(`${base}/api/health`).catch(() => null))?.ok) {
    if (server.exitCode !== null || Date.now() > deadline)
      throw new SetupError(`PocketBase did not start on ${base}`);
    await new Promise(resolve => setTimeout(resolve, 100));
  }
}

/**
 * Signs in as the superuser.
 * @param {string} base The address of the instance.
 * @param {{ identity: string, password: string }} credentials The account.
 * @returns {Promise<string>} Its token.
 */
async function signIn(base, credentials) {
  const route = '/api/collections/_superusers/auth-with-password';
  const { status, json } = await request(base, null, 'POST', route, credentials);
  if (status >= 300)
    throw new SetupError(`the superuser cannot sign in: ${status} ${JSON.stringify(json)}`);

  return json.token;
}

/**
 * Loads the settings and the schema.
 * @param {{ base: string, token: string }} instance The running PocketBase.
 * @param {object[]} schema The collections.
 */
async function configure(instance, schema) {
  await asSuperuser(instance, 'PATCH', '/api/settings', {
    // Mail goes to a closed port: with SMTP off PocketBase would hand it to sendmail.
    smtp: { enabled: true, host: '127.0.0.1', port: await freePort() },
    rateLimits: { enabled: false },
  });
  await asSuperuser(instance, 'PUT', '/api/collections/import', {
    collections: schema,
    deleteMissing: false,
  });
}

/**
 * Reads what an answer says about access. A refusal by a rule is a 403, a 404 or, on create, a 400
 * with no field errors; anything else cannot be judged.
 * @param {string} action The action.
 * @param {{ status: number, json: any }} answer The answer.
 * @param {string} [id] The record listed.
 * @returns {'allowed' | 'refused' | 'unclear'} The outcome.
 */
export function outcomeOf(action, { status, json }, id) {
  if (action === 'list' && status === 200)
    return json.items.some(record => record.id === id) ? 'allowed' : 'refused';
  if (status === 200 || status === 204) return 'allowed';
  if (status === 403 || (status === 404 && action !== 'create')) return 'refused';
  if (status === 400 && action === 'create' && !Object.keys(json.data ?? {}).length)
    return 'refused';
  // The rule let the delete through, and only the records that point here stopped it.
  if (status === 400 && action === 'delete' && /relation reference/i.test(json.message))
    return 'allowed';

  return 'unclear';
}

/**
 * The attempts that did not end as they should.
 * @param {{ id: string, isAllowed: boolean, outcome: string, answer: object }[]} results One per
 *   attempt.
 * @returns {string[]} One line each.
 */
export function failuresOf(results) {
  return results.flatMap(({ id, isAllowed, outcome, answer: { status, json } }) => {
    if (outcome === 'unclear') return [`UNCLEAR  ${id}: ${status} ${JSON.stringify(json)}`];
    if (isAllowed && outcome === 'refused')
      return [`REFUSED  ${id}: should be allowed, got ${status}`];
    if (!isAllowed && outcome === 'allowed')
      return [`LEAK     ${id}: ${status}, and it must be refused`];

    return [];
  });
}
