#!/usr/bin/env node
/**
 * META-71: what the export writes for an instance made from pb_schema.json is pb_schema.json again,
 * whatever the installed version adds to its collections. The pre-commit runs that export on eco
 * commits, so a difference here is an unwanted change in every eco branch.
 *
 * It imports the schema into the isolation suite's throwaway PocketBase, reads the collections
 * back and passes them through apps/eco-pocketbase/scripts/schema-export.js. Collections are
 * compared by name, as an import gives them creation dates of its own, and without the ids of a
 * view's fields, which PocketBase makes up when it creates the view.
 *
 * Run: yarn eco-store:pb:export:test (CI: pb-schema-guard.yml). It needs the PocketBase binary
 * (yarn eco-store:pb:download) and no installed package.
 */
import path from 'node:path';

import { toSchema } from '../../apps/eco-pocketbase/scripts/schema-export.js';
import isolation from './pb-tenant-isolation.cjs';

const BACKEND = path.resolve(import.meta.dirname, '../../apps/eco-pocketbase/pocketbase');

/**
 * The collections by name.
 * @param {object[]} schema The collections.
 * @returns {Map<string, object>} Each collection.
 */
const byName = schema => new Map(schema.map(col => [col.name, col]));

/**
 * A value as text, to compare it.
 * @param {unknown} value A collection, or what one of its keys holds.
 * @returns {string | undefined} Its JSON.
 */
const toText = value => JSON.stringify(value)?.replace(/"_clone_\w+"/g, '"_clone_"');

/**
 * What differs in a collection. It names the keys and not their values, which are the sign-in
 * settings of the collection and do not belong in a CI log.
 * @param {object | undefined} inFile The collection in pb_schema.json.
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

const schema = isolation.loadSchema(path.join(BACKEND, 'pb_schema.json'));
const instance = await isolation.startPocketBase({ schema, hooks: path.join(BACKEND, 'pb_hooks') });
const failures = [];

try {
  const { items, totalItems } = await isolation.asSuperuser(
    instance,
    'GET',
    '/api/collections?perPage=500&sort=created'
  );
  if (items.length !== totalItems) failures.push(`read ${items.length} of ${totalItems}`);

  const expected = byName(schema);
  // The import gave _superusers the settings of the file. An instance made by the sync, which sends
  // no system collection, has the defaults of its version: the export must not write them.
  const superusers = items.find(({ name }) => name === '_superusers');
  superusers.mfa = { ...superusers.mfa, duration: superusers.mfa.duration + 1 };
  const actual = byName(toSchema(items, schema));
  for (const name of new Set([...expected.keys(), ...actual.keys()])) {
    const [inFile, exported] = [expected.get(name), actual.get(name)];
    if (toText(inFile) === toText(exported)) continue;
    failures.push(`${name}: ${describeDifference(inFile, exported)}`);
  }
  console.log(`The instance has ${items.length} collections, and pb_schema.json ${schema.length}.`);
} finally {
  instance.stop();
}

if (failures.length) {
  console.error('✗ The export does not give pb_schema.json back:');
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}
console.log('✓ The export gives pb_schema.json back.');
process.exit(0);
