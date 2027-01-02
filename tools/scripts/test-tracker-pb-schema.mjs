#!/usr/bin/env node
/**
 * BAS-07: the tracker's pb_schema.json loads into a new PocketBase, and exporting it gives the same
 * file back. A file edited by hand, or exported by another version, would either not load or bring
 * changes nobody made to the next export.
 *
 * It imports the file into the throwaway instance of the isolation suite, as `yarn tracker:pb:sync`
 * does, and reads it back as `yarn tracker:pb:export` does. Collections are compared without the
 * ids of a view's fields, which PocketBase makes up when it creates the view. The last cases break
 * a copy of the file and expect the comparison to name what broke.
 *
 * Run: yarn tracker:pb:schema:test (CI: ci.yml). It needs the binary (yarn tracker:pb:setup).
 */
import PocketBase from 'pocketbase';
import {
  dropDefaultAvatar,
  fetchSchema,
  readSchema,
} from '../../apps/tracker-pocketbase/scripts/instance.js';
import { startInstance } from './tracker-pb-instance.mjs';

const failures = [];

/**
 * Records a case.
 * @param {string} name The case name.
 * @param {string[]} found What the round trip reported.
 * @param {string[]} wanted What it should report.
 */
function check(name, found, wanted) {
  if (found.join('\n') === wanted.join('\n')) console.log(`✓ ${name}`);
  else
    failures.push(
      `${name}\n    found:  ${found.join('; ') || 'no difference'}\n    wanted: ${wanted.join('; ') || 'no difference'}`
    );
}

/**
 * A value as text, to compare it.
 * @param {unknown} value A collection, or what one of its keys holds.
 * @returns {string | undefined} Its JSON.
 */
const toText = value => JSON.stringify(value)?.replace(/"_clone_\w+"/g, '"_clone_"');

/**
 * What differs in a collection. It names the keys and not their values, which are the sign-in
 * settings of the collection and do not belong in a CI log.
 * @param {object | undefined} inFile The collection in the file.
 * @param {object | undefined} exported The collection as the export gives it.
 * @returns {string} The difference.
 */
function describeDifference(inFile, exported) {
  if (!inFile) return 'the file does not have it';
  if (!exported) return 'the export does not have it';
  const keys = [...new Set([...Object.keys(inFile), ...Object.keys(exported)])];
  const different = keys.filter(key => toText(inFile[key]) !== toText(exported[key]));

  return different.length ? `differs in ${different.join(', ')}` : 'has its keys in another order';
}

/**
 * Loads a schema into a new instance and exports it.
 * @param {object[]} schema The collections of the file.
 * @returns {Promise<string[]>} What the export changed, one line per collection.
 */
async function roundTrip(schema) {
  const instance = await startInstance(schema);
  try {
    const pb = new PocketBase(instance.base);
    pb.autoCancellation(false);
    // The timer that renews the session would keep Node running after the last case.
    pb.autoAuthRefresh(false);
    pb.authStore.save(instance.token);
    await dropDefaultAvatar(pb, schema);
    const byName = collections => new Map(collections.map(col => [col.name, col]));
    const expected = byName(schema);
    const actual = byName(await fetchSchema(pb, schema));

    return [...new Set([...expected.keys(), ...actual.keys()])]
      .filter(name => toText(expected.get(name)) !== toText(actual.get(name)))
      .map(name => `${name}: ${describeDifference(expected.get(name), actual.get(name))}`);
  } finally {
    instance.stop();
  }
}

/**
 * A copy of the schema with a change in `tags`.
 * @param {(tags: object) => void} change Edits the collection.
 * @returns {object[]} The collections.
 */
function schemaWith(change) {
  const schema = readSchema();
  change(schema.find(({ name }) => name === 'tags'));

  return schema;
}

/**
 * Loads a schema that PocketBase must reject.
 * @param {object[]} schema The collections.
 * @returns {Promise<string[]>} Where it stopped.
 */
async function rejection(schema) {
  try {
    await roundTrip(schema);

    return ['it loaded'];
  } catch (error) {
    return [error.message.split(':')[0]];
  }
}

const schema = readSchema();
if (!schema.length) throw new Error('there is no pb_schema.json to check');

// Each one has an instance of its own, so they run at the same time.
const [whole, unknownKey, missingKey, unknownType] = await Promise.all([
  roundTrip(schema),
  roundTrip(schemaWith(tags => (tags.fields[0].madeUp = true))),
  roundTrip(schemaWith(tags => delete tags.indexes)),
  rejection(schemaWith(tags => tags.fields.push({ name: 'odd', type: 'no-such-type' }))),
]);
check('pb_schema.json loads, and its export gives it back', whole, []);
check('a key PocketBase does not know is reported', unknownKey, ['tags: differs in fields']);
check('a key the file lacks is reported', missingKey, ['tags: differs in indexes']);
check('a field of an unknown type does not load', unknownType, ['PUT /api/collections/import']);

for (const failure of failures) console.error(`✗ ${failure}`);
console.log(failures.length ? `${failures.length} failed` : 'All cases passed');
process.exitCode = failures.length ? 1 : 0;
