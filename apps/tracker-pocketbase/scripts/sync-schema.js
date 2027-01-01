/**
 * BAS-03: loads pb_schema.json into the tracker's local PocketBase (yarn tracker:pb:sync). It
 * deletes nothing but `users.avatar`: any other collection or field that only the instance has
 * stays, with its records, and is named at the end. It also sets what the emails need (BAS-04).
 */
import {
  APP_ADDRESS,
  dropDefaultAvatar,
  fetchSchema,
  MAIL_PORT,
  readSchema,
  runScript,
  signInAsAdmin,
} from './instance.js';

/**
 * Sets the name and the address of the app that the emails carry, and sends them to
 * `yarn tracker:pb:mail`. The schema does not hold these settings, and each instance has its own.
 * @param {import('pocketbase').default} pb The client, signed in as the superuser.
 */
async function saveMailSettings(pb) {
  await pb.settings.update({
    meta: {
      appName: 'plastikTracker',
      appURL: APP_ADDRESS,
      senderName: 'plastikTracker',
      senderAddress: 'no-reply@tracker.test',
    },
    smtp: { enabled: true, host: '127.0.0.1', port: MAIL_PORT, tls: false },
  });
  console.info('✅ Emails go to yarn tracker:pb:mail');
}

/**
 * What the instance has and the file does not.
 * @param {object[]} schema The collections of the file.
 * @param {object[]} live The collections of the instance.
 * @returns {string[]} The collections, and the fields as `collection.field`.
 */
function extrasOf(schema, live) {
  const saved = new Map(schema.map(({ id, fields }) => [id, new Set(fields.map(({ id }) => id))]));

  return live.flatMap(({ id, name, type, fields }) => {
    if (!saved.has(id)) return [name];
    // PocketBase works out the fields of a view from its query.
    if (type === 'view') return [];

    return fields
      .filter(field => !saved.get(id).has(field.id))
      .map(field => `${name}.${field.name}`);
  });
}

await runScript('yarn tracker:pb:sync', async () => {
  const schema = readSchema();
  if (!schema.length) throw new Error('there is no pb_schema.json to load');
  const pb = await signInAsAdmin();
  await pb.collections.import(schema, false);
  console.info(`✅ ${schema.length} collections loaded`);
  if (await dropDefaultAvatar(pb, schema)) console.info('✅ The default users.avatar removed');
  await saveMailSettings(pb);

  const extras = extrasOf(schema, await fetchSchema(pb));
  if (extras.length)
    console.warn(
      `⚠️  Only in this instance: ${extras.join(', ')}. Delete them in its Admin UI, or keep them with yarn tracker:pb:export`
    );
});
