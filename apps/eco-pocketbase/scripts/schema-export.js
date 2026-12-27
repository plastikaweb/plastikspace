/**
 * What of the instance's collections goes to pb_schema.json (META-71). PocketOne adds system
 * collections of its own (its MCP server, OAuth server, bulk mail...) and writes some defaults
 * another way than PocketBase 0.36 did: neither may reach the file, which staging is synced from.
 */

/** The system collections of PocketBase itself, which pb_schema.json has always held. */
const CORE_SYSTEM_COLLECTIONS = new Set([
  '_mfas',
  '_otps',
  '_externalAuths',
  '_authOrigins',
  '_superusers',
]);

/**
 * Whether a collection is ours or PocketBase's, and not one an extension of PocketOne created.
 * @param {{ name: string, system: boolean }} collection The collection.
 * @returns {boolean} Whether the export keeps it.
 */
export function isExported(collection) {
  return !collection.system || CORE_SYSTEM_COLLECTIONS.has(collection.name);
}

/**
 * Whether a list of email domains is empty: older versions write null, newer ones [], and a field
 * can be stored either way.
 * @param {string[] | null | undefined} domains The list.
 * @returns {boolean} Whether it names no domain.
 */
const isEmpty = domains => !domains?.length;

/**
 * A field without what depends on the version that wrote it: no empty `help`, which older versions
 * do not have, and an empty list of email domains in the form the file already gives it.
 * @param {object} field The field as the API returns it.
 * @param {object | undefined} previous The same field in the current pb_schema.json.
 * @returns {object} The field as pb_schema.json holds it, its keys in the same order.
 */
function normalizeField(field, previous) {
  const normalized = { ...field };
  if (normalized.help === '') delete normalized.help;
  for (const key of ['exceptDomains', 'onlyDomains']) {
    const isSame =
      previous && key in previous && isEmpty(normalized[key]) && isEmpty(previous[key]);
    if (key in normalized && isSame) normalized[key] = previous[key];
  }

  return normalized;
}

/**
 * The content of pb_schema.json for the collections of an instance. A system collection that the
 * file has stays as it is there: the sync never sends one, and its defaults (token durations, mail
 * templates) are those of the version that created the instance.
 * @param {object[]} collections Every collection, as the API returns them.
 * @param {object[]} [previous] The current content of pb_schema.json.
 * @returns {object[]} The ones the export keeps, with the keys the file holds.
 */
export function toSchema(collections, previous = []) {
  const previousSystem = new Map(previous.filter(col => col.system).map(col => [col.name, col]));
  const previousFields = new Map(
    previous.flatMap(col => col.fields.map(field => [`${col.id}/${field.id}`, field]))
  );

  return collections
    .filter(isExported)
    .map(col => previousSystem.get(col.name) ?? toEntry(col, previousFields));
}

/**
 * The entry of a collection in pb_schema.json.
 * @param {object} col The collection as the API returns it.
 * @param {Map<string, object>} previousFields The fields of the file, by collection and field id.
 * @returns {object} The keys the file holds.
 */
function toEntry(col, previousFields) {
  return {
    id: col.id,
    name: col.name,
    type: col.type,
    system: col.system,
    fields: col.fields.map(field =>
      normalizeField(field, previousFields.get(`${col.id}/${field.id}`))
    ),
    indexes: col.indexes || [],
    listRule: col.listRule,
    viewRule: col.viewRule,
    createRule: col.createRule,
    updateRule: col.updateRule,
    deleteRule: col.deleteRule,
    options: col.options,
    viewQuery: col.viewQuery,
    authRule: col.authRule,
    manageRule: col.manageRule,
    authAlert: col.authAlert,
    oauth2: col.oauth2,
    passwordAuth: col.passwordAuth,
    mfa: col.mfa,
    otp: col.otp,
    authToken: col.authToken,
    passwordResetToken: col.passwordResetToken,
    emailChangeToken: col.emailChangeToken,
    verificationToken: col.verificationToken,
    fileToken: col.fileToken,
    verificationTemplate: col.verificationTemplate,
    resetPasswordTemplate: col.resetPasswordTemplate,
    confirmEmailChangeTemplate: col.confirmEmailChangeTemplate,
  };
}
