/**
 * Lists the file names that a record keeps in a file field, which holds one name, a list or nothing.
 * @param {string | string[] | null | undefined} value The value of the field.
 * @returns {string[]} The names, without the empty ones.
 */
export function fileNamesOf(value) {
  return (Array.isArray(value) ? value : [value]).filter(Boolean);
}

/**
 * Adds the fields of a record to a multipart form: lists and objects as JSON, null ones left out.
 * @param {FormData} formData The form to fill.
 * @param {Record<string, unknown>} record The record.
 * @param {string[]} skippedKeys The fields to leave out.
 */
export function appendFields(formData, record, skippedKeys) {
  for (const [key, value] of Object.entries(record)) {
    if (skippedKeys.includes(key) || value === null || value === undefined) continue;
    formData.append(key, typeof value === 'object' ? JSON.stringify(value) : value);
  }
}

/**
 * Tells whether a collection has a record. Any failed read counts as a missing record.
 * @param {import('pocketbase').default} pb The PocketBase client.
 * @param {string} collectionName The collection.
 * @param {string} id The record id.
 * @returns {Promise<boolean>} True when the read finds it.
 */
export async function hasRecord(pb, collectionName, id) {
  try {
    await pb.collection(collectionName).getOne(id);

    return true;
  } catch {
    return false;
  }
}
