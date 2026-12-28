/**
 * BAS-03: writes pb_schema.json from the tracker's local PocketBase (yarn tracker:pb:export). It
 * exports no records.
 */
import { fetchSchema, readSchema, runScript, signInAsAdmin, writeSchema } from './instance.js';

await runScript('yarn tracker:pb:export', async () => {
  const schema = await fetchSchema(await signInAsAdmin());
  const isSame = JSON.stringify(schema) === JSON.stringify(readSchema());
  writeSchema(schema);
  console.info(
    isSame
      ? `✅ pb_schema.json already had the ${schema.length} collections as they are`
      : `✅ pb_schema.json written with ${schema.length} collections: review its diff`
  );
});
