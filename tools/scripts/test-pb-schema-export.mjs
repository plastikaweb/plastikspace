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
 * The collections as text, by name.
 * @param {object[]} schema The collections.
 * @returns {Map<string, string>} The JSON of each.
 */
const byName = schema =>
  new Map(schema.map(col => [col.name, JSON.stringify(col).replace(/"_clone_\w+"/g, '"_clone_"')]));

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
    if (expected.get(name) === actual.get(name)) continue;
    failures.push(
      `${name}\n    file:   ${expected.get(name) ?? 'does not have it'}\n    export: ${actual.get(name) ?? 'does not have it'}`
    );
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
