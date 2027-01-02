/**
 * BAS-03: what the scripts of the tracker's PocketBase share. Its address is written here and no
 * script takes another one, so none of them can reach eco's PocketBase or a remote server.
 */
import fs from 'node:fs';
import path from 'node:path';
import { parseEnv } from 'node:util';
import PocketBase from 'pocketbase';

export const PORT = 8091;
export const ADDRESS = `http://127.0.0.1:${PORT}`;
/** Where `yarn tracker:pb:mail` takes the emails of this instance. */
export const MAIL_PORT = 8092;
/** The app in development (`yarn tracker:serve`), for the links of the emails. */
export const APP_ADDRESS = 'http://localhost:4205';
export const BACKEND = path.join(import.meta.dirname, '../pocketbase');
export const ENV_FILE = path.join(import.meta.dirname, '../.env');
const SCHEMA_FILE = path.join(BACKEND, 'pb_schema.json');

/** The keys of the .env, which `yarn tracker:pb:setup` writes. */
export const ENV_KEYS = {
  adminEmail: 'TRACKER_PB_ADMIN_EMAIL',
  adminPassword: 'TRACKER_PB_ADMIN_PASSWORD',
  demoEmail: 'TRACKER_PB_DEMO_EMAIL',
  demoPassword: 'TRACKER_PB_DEMO_PASSWORD',
};

/**
 * Reads the accounts of the local instance.
 * @returns {{ adminEmail: string, adminPassword: string, demoEmail: string, demoPassword: string }}
 *   The accounts.
 */
export function readAccounts() {
  if (!fs.existsSync(ENV_FILE))
    throw new Error(
      'this checkout has no .env: yarn tracker:pb:setup gives it a PocketBase of its own. In a worktree, to use the shared one, run this in the main checkout'
    );
  const env = parseEnv(fs.readFileSync(ENV_FILE, 'utf8'));
  const missing = Object.values(ENV_KEYS).filter(key => !env[key]);
  if (missing.length) throw new Error(`${ENV_FILE} lacks ${missing.join(', ')}`);

  return Object.fromEntries(Object.entries(ENV_KEYS).map(([name, key]) => [name, env[key]]));
}

/**
 * A client of the local instance.
 * @returns {PocketBase} The client, signed out.
 */
export function createClient() {
  const pb = new PocketBase(ADDRESS);
  pb.autoCancellation(false);
  // The timer that renews the session would keep Node running after the last request.
  pb.autoAuthRefresh(false);

  return pb;
}

/**
 * Signs in as the superuser of the local instance.
 * @returns {Promise<PocketBase>} The client.
 */
export async function signInAsAdmin() {
  const { adminEmail, adminPassword } = readAccounts();
  const pb = createClient();
  try {
    await pb.collection('_superusers').authWithPassword(adminEmail, adminPassword);
  } catch (error) {
    if (error.status === 0)
      throw new Error(`nothing answers on ${ADDRESS}: start it with yarn tracker:pb:run`, {
        cause: error,
      });
    throw new Error(
      `the PocketBase on ${ADDRESS} does not take the administrator of this checkout's .env (${error.status}): another checkout may be running its own, or yarn tracker:pb:setup did not finish`,
      { cause: error }
    );
  }

  return pb;
}

/**
 * The schema of the repo.
 * @returns {object[]} The collections, or none when there is no file yet.
 */
export function readSchema() {
  return fs.existsSync(SCHEMA_FILE) ? JSON.parse(fs.readFileSync(SCHEMA_FILE, 'utf8')) : [];
}

/**
 * Writes the schema of the repo.
 * @param {object[]} schema The collections.
 */
export function writeSchema(schema) {
  fs.writeFileSync(SCHEMA_FILE, `${JSON.stringify(schema, null, 2)}\n`);
}

/**
 * A collection without the ids of its fields, to compare it.
 * @param {object} collection The collection.
 * @returns {string} The rest of it.
 */
const withoutFieldIds = collection =>
  JSON.stringify({ ...collection, fields: collection.fields.map(field => ({ ...field, id: '' })) });

/**
 * The view of the file when the instance has the same one. PocketBase works out the fields of a
 * view each time it saves it and gives some of them a new id, which every export would bring.
 * @param {object} collection The collection of the instance.
 * @param {object | undefined} saved The same one in the file.
 * @returns {object} The one the file should hold.
 */
function keepSavedView(collection, saved) {
  const isSameView =
    collection.type === 'view' && saved && withoutFieldIds(collection) === withoutFieldIds(saved);

  return isSameView ? saved : collection;
}

/**
 * A collection without what changes from one instance to another or says nothing: its dates, and
 * the empty help text of a field.
 * @param {object} collection The collection of the instance.
 * @returns {object} What the file holds of it.
 */
function toSaved({ created: _created, updated: _updated, ...collection }) {
  const fields = collection.fields.map(({ help, ...field }) => (help ? { ...field, help } : field));

  return { ...collection, fields };
}

/**
 * The schema of the instance as the file holds it: only our collections, in the order of the file
 * and the new ones last. The system ones depend on the PocketBase version and no rule of ours is
 * in them.
 * @param {PocketBase} pb The client, signed in as the superuser.
 * @param {object[]} [saved] The collections of the file.
 * @returns {Promise<object[]>} The collections.
 */
export async function fetchSchema(pb, saved = readSchema()) {
  const order = new Map(saved.map(({ id }, index) => [id, index]));
  const rank = ({ id }) => order.get(id) ?? order.size;
  const collections = await pb.collections.getFullList({ sort: 'created' });

  return collections
    .filter(({ system }) => !system)
    .sort((first, second) => rank(first) - rank(second))
    .map(collection => keepSavedView(toSaved(collection), saved[order.get(collection.id)]));
}

/**
 * Removes the avatar that every new PocketBase gives `users`, unless the file has one: nothing uses
 * it, and anyone with its address can open such a file. The import leaves it there.
 * @param {PocketBase} pb The client, signed in as the superuser.
 * @param {object[]} schema The collections of the file.
 * @returns {Promise<boolean>} Whether there was one to remove.
 */
export async function dropDefaultAvatar(pb, schema) {
  const isAvatar = ({ name, type }) => name === 'avatar' && type === 'file';
  if (schema.find(({ name }) => name === 'users')?.fields.some(isAvatar)) return false;
  const { id, fields } = await pb.collections.getOne('users');
  if (!fields.some(isAvatar)) return false;
  await pb.collections.update(id, { fields: fields.filter(field => !isAvatar(field)) });

  return true;
}

/**
 * Runs a script and reports its failure in one line.
 * @param {string} name The yarn command, for the message.
 * @param {() => Promise<void>} task What it does.
 */
export async function runScript(name, task) {
  try {
    await task();
  } catch (error) {
    const details = error.response?.data ? ` ${JSON.stringify(error.response.data)}` : '';
    console.error(`❌ ${name}: ${error.message}${details}`);
    process.exitCode = 1;
  }
}
