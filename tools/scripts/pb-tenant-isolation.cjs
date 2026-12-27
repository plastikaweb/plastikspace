#!/usr/bin/env node
/**
 * META-44 — checks that the eco PocketBase keeps each cooperative and each member to their own
 * records.
 *
 *   node tools/scripts/pb-tenant-isolation.cjs [--schema <json>] [--hooks <dir>]
 *
 * It starts a PocketBase of its own on a free port with an empty data folder, imports
 * pb_schema.json, loads pb_hooks, seeds two cooperatives and their users, and runs every actor
 * of pb-tenant-isolation.policy.cjs against every case (list, view, create, update, delete).
 * The folder and the process are removed when it ends. It has no option to name another
 * instance, so it cannot touch :8090, staging or production. Mail goes to a closed port.
 *
 * It needs the PocketBase binary (yarn eco-store:pb:download).
 *
 * Exit codes: 0 no access beyond the known list; 1 a new leak, a fixed one still listed as
 * known, an allowed request refused, or a collection the policy does not describe; 2 usage or
 * setup error.
 */

const { execFile, spawn } = require('child_process');
const crypto = require('crypto');
const fs = require('fs');
const net = require('net');
const os = require('os');
const path = require('path');
const { promisify } = require('util');

const { ACTORS, COLLECTIONS, KNOWN, WORKAROUNDS } = require('./pb-tenant-isolation.policy.cjs');

const ROOT = path.resolve(__dirname, '..', '..');
const BACKEND = path.join(ROOT, 'apps/eco-pocketbase/pocketbase');
const BINARY = path.join(BACKEND, process.platform === 'win32' ? 'pocketbase.exe' : 'pocketbase');
const USER_SCRIPT = path.join(__dirname, 'eco-test-user.cjs');
const ACTIONS = ['list', 'view', 'create', 'update', 'delete'];

const run = promisify(execFile);

class SetupError extends Error {}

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

/**
 * Calls the throwaway PocketBase.
 * @param {string} base The base URL.
 * @param {string | null} token The token of whoever asks.
 * @param {string} method The HTTP method.
 * @param {string} route The API path.
 * @param {object} [body] The JSON body.
 * @returns {Promise<{ status: number, json: any }>} The answer.
 */
async function request(base, token, method, route, body) {
  const response = await fetch(`${base}${route}`, {
    method,
    headers: {
      'content-type': 'application/json',
      ...(token ? { authorization: token } : {}),
    },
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
async function asSuperuser(instance, method, route, body) {
  const { status, json } = await request(instance.base, instance.token, method, route, body);
  if (status >= 300) throw new SetupError(`${method} ${route}: ${status} ${JSON.stringify(json)}`);

  return json;
}

const records = collection => `/api/collections/${collection}/records`;

/**
 * The schema to import, with the workarounds of the policy applied.
 * @param {string} file The pb_schema.json to read.
 * @returns {object[]} The collections.
 */
function loadSchema(file) {
  const schema = JSON.parse(fs.readFileSync(file, 'utf8'));
  for (const workaround of WORKAROUNDS) {
    const collection = schema.find(candidate => candidate.name === workaround.collection);
    const index = collection?.fields.findIndex(field => field.name === workaround.field) ?? -1;
    if (index < 0 || !workaround.isNeeded(collection.fields[index]))
      throw new SetupError(
        `the ${workaround.task} workaround for ${workaround.collection}.${workaround.field} no longer applies: remove it from the policy`
      );
    collection.fields[index] = workaround.apply(collection.fields[index]);
  }

  return schema;
}

/**
 * What the policy misses of the schema: a collection, an action on it, or a relation to tenants
 * or users.
 * @param {object[]} schema The collections.
 * @returns {string[]} One line per gap.
 */
function coverageGaps(schema) {
  const own = schema.filter(collection => !collection.system);
  const names = new Set(own.map(collection => collection.name));
  const ownerIds = new Set(
    schema.filter(({ name }) => name === 'tenants' || name === 'users').map(({ id }) => id)
  );
  const gaps = Object.keys(COLLECTIONS)
    .filter(name => !names.has(name))
    .map(name => `the policy describes ${name}, which the schema does not have`);
  const world = stubWorld();

  for (const collection of own) {
    const policy = COLLECTIONS[collection.name];
    if (!policy) {
      gaps.push(`${collection.name} has no policy: nothing checks who can reach it`);
      continue;
    }
    const isView = collection.type === 'view';
    for (const kind of isView ? ['read'] : ['read', 'create', 'update', 'remove']) {
      if (!policy[kind]?.length) gaps.push(`${collection.name} has no ${kind} case`);
    }
    if (isView) continue;
    const written = new Set(
      (policy.update ?? []).flatMap(variant => Object.keys(variant.body(world, ACTORS[1])))
    );
    for (const field of collection.fields) {
      if (field.type !== 'relation' || !ownerIds.has(field.collectionId)) continue;
      if (!written.has(field.name))
        gaps.push(
          `${collection.name}.${field.name} points at an owner and no update case writes it`
        );
    }
  }

  return gaps;
}

/**
 * A world of placeholders, to read the field names a body writes.
 * @returns {object} The world.
 */
function stubWorld() {
  const ids = new Proxy({}, { get: () => 'id' });

  return { tenant: ids, user: ids, email: ids, unique: prefix => prefix };
}

/**
 * Starts the throwaway PocketBase and imports the schema.
 * @param {{ schema: object[], hooks: string }} options What to load.
 * @returns {Promise<object>} The instance, with a `stop` that removes it.
 */
async function startPocketBase({ schema, hooks }) {
  if (!fs.existsSync(BINARY))
    throw new SetupError(`no PocketBase binary at ${BINARY}: run yarn eco-store:pb:download`);
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'pb-isolation-'));
  const dirs = [
    `--dir=${path.join(folder, 'pb_data')}`,
    `--migrationsDir=${path.join(folder, 'pb_migrations')}`,
  ];
  const credentials = {
    identity: 'isolation@example.test',
    // It goes in as an argument: one that starts with a dash would be read as a flag.
    password: `pw-${crypto.randomBytes(18).toString('base64url')}`,
  };
  let server;
  let log = '';
  const stop = () => {
    server?.kill('SIGKILL');
    fs.rmSync(folder, { recursive: true, force: true });
  };
  process.once('exit', stop);
  for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => process.exit(130));

  // Before the first serve: with no superuser PocketBase opens the installer in a browser.
  const upsert = await run(BINARY, [
    'superuser',
    'upsert',
    credentials.identity,
    credentials.password,
    ...dirs,
  ]);
  // It exits 0 even when it fails, so what it printed is kept for the error of the sign-in.
  log = `${upsert.stdout}${upsert.stderr}`;
  const port = await freePort();
  const base = `http://127.0.0.1:${port}`;
  server = spawn(
    BINARY,
    [
      'serve',
      `--http=127.0.0.1:${port}`,
      `--hooksDir=${hooks}`,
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
    return await configure({ base, server, schema, credentials, stop, output: () => log });
  } catch (error) {
    // The running child would keep this process alive.
    stop();
    throw error;
  }
}

/**
 * Waits for the server, signs in as its superuser and loads the settings and the schema.
 * @param {object} options The server and what to load into it.
 * @returns {Promise<object>} The instance.
 */
async function configure({ base, server, schema, credentials, stop, output }) {
  const deadline = Date.now() + 15_000;
  while (!(await fetch(`${base}/api/health`).catch(() => null))?.ok) {
    if (server.exitCode !== null || Date.now() > deadline)
      throw new SetupError(`PocketBase did not start on ${base}\n${output()}`);
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  const auth = await request(
    base,
    null,
    'POST',
    '/api/collections/_superusers/auth-with-password',
    credentials
  );
  if (auth.status >= 300)
    throw new SetupError(
      `superuser sign-in failed: ${auth.status} ${JSON.stringify(auth.json)}\n${output()}`
    );
  const instance = { base, token: auth.json.token, credentials, stop };
  // The order hook mails a receipt, and with SMTP off PocketBase would hand it to sendmail.
  await asSuperuser(instance, 'PATCH', '/api/settings', {
    smtp: { enabled: true, host: '127.0.0.1', port: await freePort() },
    rateLimits: { enabled: false },
  });
  await asSuperuser(instance, 'PUT', '/api/collections/import', {
    collections: schema,
    deleteMissing: false,
  });

  return instance;
}

/**
 * A token of a user. Impersonation, because administrators sign in with a second factor.
 * @param {object} instance The running PocketBase.
 * @param {string} id The user.
 * @returns {Promise<string>} The token.
 */
async function tokenOf(instance, id) {
  const route = `/api/collections/users/impersonate/${id}`;

  return (await asSuperuser(instance, 'POST', route, { duration: 3600 })).token;
}

/**
 * Seeds the cooperatives, one user per actor (through eco-test-user.cjs) and the records the
 * cases hang from.
 * @param {object} instance The running PocketBase.
 * @returns {Promise<object>} The ids, emails and tokens.
 */
async function seed(instance) {
  let counter = 0;
  const world = {
    tenant: {},
    user: {},
    email: {},
    token: {},
    unique: prefix => `${prefix}-${++counter}`,
  };
  const create = async (collection, body) =>
    (await asSuperuser(instance, 'POST', records(collection), body)).id;

  for (const tenant of ['A', 'B']) {
    world.tenant[tenant] = await create('tenants', {
      ...COLLECTIONS.tenants.create[0].body(world),
      normalizedName: `iso-${tenant.toLowerCase()}`,
      active: true,
    });
  }
  const env = {
    ...process.env,
    ECO_TEST_USER_PB_URL: instance.base,
    POCKETBASE_DEV_ADMIN_EMAIL: instance.credentials.identity,
    POCKETBASE_DEV_ADMIN_PASSWORD: instance.credentials.password,
  };
  for (const actor of ACTORS.filter(({ role }) => role)) {
    const { stdout } = await run(
      process.execPath,
      [
        USER_SCRIPT,
        'create',
        '--role',
        actor.role,
        '--tenant',
        `iso-${actor.tenant.toLowerCase()}`,
      ],
      { env }
    );
    const user = JSON.parse(stdout);
    world.user[actor.name] = user.id;
    world.email[actor.name] = user.email;
    world.token[actor.name] = await tokenOf(instance, user.id);
  }

  // The hooks are part of what is checked, and PocketBase starts just the same without them.
  const probe = await asSuperuser(instance, 'POST', records('member_allowlist'), {
    tenant: world.tenant.A,
    email: 'Probe@Example.test',
  });
  if (probe.email !== 'probe@example.test') throw new SetupError('pb_hooks did not load');
  await asSuperuser(instance, 'DELETE', `${records('member_allowlist')}/${probe.id}`);

  world.language = await create('languages', { code: 'ca', name: 'Català' });
  world.group = await create('category_groups', { name: { ca: 'Grup' } });
  world.category = await create('product_categories', COLLECTIONS.product_categories.record(world));
  world.product = await create('products', COLLECTIONS.products.record(world));
  const stats = await asSuperuser(instance, 'GET', records('product_categories_stats'));
  world.statsRow = stats.items[0]?.id;

  return world;
}

/**
 * The record a case acts on, as the superuser leaves it, and how to undo it afterwards.
 * @param {object} instance The running PocketBase.
 * @param {object} world The seeded ids.
 * @param {string} name The collection.
 * @param {object} variant The case.
 * @param {object} actor Who is about to try; `self` of the users cases gets its id and token.
 * @returns {Promise<{ id: string, dispose: () => Promise<unknown> }>} The record.
 */
async function prepare(instance, world, name, variant, actor) {
  const policy = COLLECTIONS[name];
  let id;
  let dispose = async () => null;

  if (policy.target) {
    id = policy.target(world);
    if (policy.reset)
      dispose = () => asSuperuser(instance, 'PATCH', `${records(name)}/${id}`, policy.reset(world));
  } else {
    const email = `${world.unique('self')}@example.test`;
    const password = 'isolation-password';
    const body =
      name === 'users'
        ? {
            email,
            password,
            passwordConfirm: password,
            name: 'Self',
            normalizedName: 'self',
            tenant: world.tenant.A,
            role: 'PARTNER',
            membershipStatus: 'ACTIVE',
            verified: true,
          }
        : policy.record(world);
    id = (await asSuperuser(instance, 'POST', records(name), body)).id;
    // 404 means the case itself deleted it.
    dispose = () => request(instance.base, instance.token, 'DELETE', `${records(name)}/${id}`);
    if (actor.name === 'self') {
      world.user.self = id;
      world.token.self = await tokenOf(instance, id);
    }
  }
  if (variant.before)
    await asSuperuser(instance, 'PATCH', `${records(name)}/${id}`, variant.before);

  return { id, dispose };
}

/**
 * Reads what an answer says about access. A refusal by a rule is a 403, a 404 or, on create,
 * a 400 with no field errors; anything else cannot be judged.
 * @param {string} action The action.
 * @param {{ status: number, json: any }} answer The answer.
 * @param {string} [id] The record listed.
 * @returns {'allowed' | 'refused' | 'unclear'} The outcome.
 */
function outcomeOf(action, { status, json }, id) {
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
 * Every case of the policy, one per actor.
 * @returns {object[]} The cases.
 */
function cases() {
  const variantsOf = {
    list: 'read',
    view: 'read',
    create: 'create',
    update: 'update',
    delete: 'remove',
  };

  return Object.entries(COLLECTIONS).flatMap(([name, policy]) =>
    ACTIONS.flatMap(action =>
      (policy[variantsOf[action]] ?? []).flatMap(variant =>
        // An extra actor is the record a case acts on, so none exists yet on create.
        [...ACTORS, ...(action === 'create' ? [] : (policy.extraActors ?? []))].map(actor => ({
          id: `${name} ${action}${variant.label ? ` (${variant.label})` : ''} by ${actor.name}`,
          name,
          action,
          variant,
          actor,
        }))
      )
    )
  );
}

/**
 * Runs one case.
 * @param {object} instance The running PocketBase.
 * @param {object} world The seeded ids.
 * @param {object} testCase The case.
 * @returns {Promise<{ outcome: string, answer: object }>} What happened.
 */
async function attempt(instance, world, { name, action, variant, actor }) {
  const route = records(name);
  const target = action === 'create' ? null : await prepare(instance, world, name, variant, actor);
  const token = world.token[actor.name] ?? null;
  const send = (method, url, body) => request(instance.base, token, method, url, body);
  let answer;

  if (action === 'list')
    answer = await send('GET', `${route}?${new URLSearchParams({ filter: `id="${target.id}"` })}`);
  else if (action === 'view') answer = await send('GET', `${route}/${target.id}`);
  else if (action === 'create') answer = await send('POST', route, variant.body(world, actor));
  else if (action === 'update')
    answer = await send('PATCH', `${route}/${target.id}`, variant.body(world, actor));
  else answer = await send('DELETE', `${route}/${target.id}`);

  const outcome = outcomeOf(action, answer, target?.id);
  if (action === 'create' && answer.status === 200)
    await asSuperuser(instance, 'DELETE', `${route}/${answer.json.id}`);
  await target?.dispose();

  return { outcome, answer };
}

/**
 * Runs every case.
 * @param {object} instance The running PocketBase.
 * @param {object} world The seeded ids.
 * @returns {Promise<object[]>} One result per case, for `judge`.
 */
async function runCases(instance, world) {
  const results = [];
  for (const testCase of cases()) {
    const { id, variant, actor } = testCase;
    const { outcome, answer } = await attempt(instance, world, testCase);
    results.push({ id, isAllowed: variant.allowed(actor), outcome, answer });
  }

  return results;
}

/**
 * Sorts the results against the policy and the known list.
 * @param {{ id: string, isAllowed: boolean, outcome: string, answer: object }[]} results One per case.
 * @param {Record<string, string[]>} knownLeaks Case ids by the task that closes them.
 * @returns {{ leaks: Record<string, string[]>, failures: string[] }} The known leaks by task and the failures.
 */
function judge(results, knownLeaks) {
  const known = new Map(
    Object.entries(knownLeaks).flatMap(([task, ids]) => ids.map(id => [id, task]))
  );
  const unseen = new Set(known.keys());
  const leaks = {};
  const failures = [];

  for (const { id, isAllowed, outcome, answer } of results) {
    const task = known.get(id);
    unseen.delete(id);

    if (outcome === 'unclear')
      failures.push(`UNCLEAR  ${id}: ${answer.status} ${JSON.stringify(answer.json)}`);
    else if (isAllowed && outcome === 'refused')
      failures.push(`REFUSED  ${id}: should be allowed, got ${answer.status}`);
    else if (!isAllowed && outcome === 'allowed') {
      if (task) (leaks[task] ??= []).push(id);
      else failures.push(`LEAK     ${id}: ${answer.status}, and it must be refused`);
    } else if (task)
      failures.push(`FIXED    ${id}: refused now, remove it from the ${task} known list`);
  }
  for (const id of unseen) failures.push(`UNKNOWN  ${id}: in the known list, but no such case`);

  return { leaks, failures };
}

/**
 * Parses the command line.
 * @param {string[]} argv Arguments after the script name.
 * @returns {{ schema: string, hooks: string }} The files to load.
 */
function parse(argv) {
  const options = {
    schema: path.join(BACKEND, 'pb_schema.json'),
    hooks: path.join(BACKEND, 'pb_hooks'),
  };
  for (let i = 0; i < argv.length; i++) {
    const flag = argv[i];
    const value = argv[++i];
    if ((flag !== '--schema' && flag !== '--hooks') || value === undefined)
      throw new SetupError('usage: pb-tenant-isolation.cjs [--schema <json>] [--hooks <dir>]');
    options[flag.slice(2)] = path.resolve(value);
  }

  return options;
}

/**
 * Runs the suite and reports.
 * @param {string[]} argv Arguments after the script name.
 * @returns {Promise<number>} The exit code.
 */
async function main(argv) {
  const print = line => process.stdout.write(`${line}\n`);
  let instance;
  try {
    const options = parse(argv);
    const schema = loadSchema(options.schema);
    const gaps = coverageGaps(schema);
    if (gaps.length) {
      for (const gap of gaps) print(`UNCOVERED  ${gap}`);
      print('Describe it in tools/scripts/pb-tenant-isolation.policy.cjs.');

      return 1;
    }
    instance = await startPocketBase({ schema, hooks: options.hooks });
    const world = await seed(instance);
    const results = await runCases(instance, world);
    const { leaks, failures } = judge(results, KNOWN);
    const total = results.length;

    for (const [task, ids] of Object.entries(leaks)) {
      print(`Known, open until ${task} (${ids.length}):`);
      for (const id of ids) print(`  ${id}`);
    }
    for (const failure of failures) print(failure);
    const open = Object.values(leaks).flat().length;
    print(
      failures.length
        ? `❌ Tenant isolation: ${failures.length} of ${total} cases failed (${open} known leaks).`
        : `✅ Tenant isolation: ${total} cases, ${open} known leaks, nothing new.`
    );

    return failures.length ? 1 : 0;
  } catch (error) {
    process.stderr.write(`pb-tenant-isolation: ${error.stack ?? error.message}\n`);

    return 2;
  } finally {
    instance?.stop();
  }
}

if (require.main === module) main(process.argv.slice(2)).then(code => (process.exitCode = code));

// META-65: the hook scenarios (pb-hook-scenarios.cjs) start and seed the same throwaway instance.
// The self-test calls `judge` with results of its own.
module.exports = {
  SetupError,
  asSuperuser,
  judge,
  loadSchema,
  records,
  request,
  seed,
  startPocketBase,
  tokenOf,
};
