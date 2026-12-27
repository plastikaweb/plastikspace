import fs from 'fs';
import path from 'path';
import PocketBase from 'pocketbase';
import { fileURLToPath } from 'url';
import { loadDotEnv, loadStagingEnv } from './load-environment.js';
import { appendFields, fileNamesOf, hasRecord } from './record-form.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// The local credentials from .env; the staging ones, for pulling missing files, from .env.staging.
loadDotEnv();
loadStagingEnv();

// Target environments
const LOCAL_URL = process.env.POCKETBASE_LOCAL_URL || 'http://127.0.0.1:8090';
const STAGING_URL = process.env.POCKETBASE_STAGING_URL;

console.log(`🔧 Target Environment: Local (${LOCAL_URL})`);
if (STAGING_URL) {
  console.log(`🌐 Source for missing files: Staging (${STAGING_URL})`);
} else {
  console.log(
    'ℹ️  POCKETBASE_STAGING_URL not defined (apps/eco-store/.env.staging). Staging file pull disabled.'
  );
}

const LOCAL_ADMIN_EMAIL = process.env.POCKETBASE_DEV_ADMIN_EMAIL;
const LOCAL_ADMIN_PASSWORD = process.env.POCKETBASE_DEV_ADMIN_PASSWORD;

const STAGING_ADMIN_EMAIL = process.env.POCKETBASE_STAGING_ADMIN_EMAIL;
const STAGING_ADMIN_PASSWORD = process.env.POCKETBASE_STAGING_ADMIN_PASSWORD;

if (!LOCAL_ADMIN_EMAIL || !LOCAL_ADMIN_PASSWORD) {
  console.error('❌ Error: Missing local PocketBase credentials in .env');
  console.log('   Checked vars: POCKETBASE_DEV_ADMIN_EMAIL, POCKETBASE_DEV_ADMIN_PASSWORD');
  process.exit(1);
}

const pbLocal = new PocketBase(LOCAL_URL);
const pbStaging = STAGING_URL ? new PocketBase(STAGING_URL) : null;

pbLocal.autoCancellation(false);
if (pbStaging) pbStaging.autoCancellation(false);

/**
 * Reads a file of a record: the local copy, or the staging one when there is none.
 * @param {object} record The record that names the file.
 * @param {string} fileName The file.
 * @param {string} recordFilesDir The local folder with the files of the record.
 * @returns {Promise<Blob | null>} The file, or null when neither place gives it.
 */
async function readRecordFile(record, fileName, recordFilesDir) {
  const localFilePath = path.join(recordFilesDir, fileName);
  if (fs.existsSync(localFilePath)) return new Blob([fs.readFileSync(localFilePath)]);
  if (!pbStaging?.authStore.isValid) return null;

  console.log(`      ⬇️ Missing locally, pulling ${fileName} from staging...`);
  try {
    // Use staging file token for protected files
    const fileUrl = pbStaging.files.getURL(record, fileName, {
      token: pbStaging.authStore.token,
    });
    const response = await fetch(fileUrl);
    if (!response.ok) {
      console.error(`         ❌ Failed to pull ${fileName}: ${response.status}`);
      return null;
    }
    const blob = new Blob([await response.arrayBuffer()]);
    console.log(`         ✅ Successfully pulled ${fileName}.`);

    return blob;
  } catch (e) {
    console.error(`         ❌ Error pulling from staging: ${e.message}`);
    return null;
  }
}

/**
 * Prints why a record was not imported, with the detail PocketBase gives.
 * @param {string} colName The collection.
 * @param {string} recordId The record.
 * @param {Error & { response?: { data?: object } }} err The error of the request.
 */
function logImportError(colName, recordId, err) {
  console.error(`   ❌ Failed to import record ${recordId} in ${colName}:`, err.message);
  if (err.response?.data) {
    console.error('      Details:', JSON.stringify(err.response.data, null, 2));
  }
}

/**
 * Creates or updates a record in the local PocketBase, as a multipart form when it has files.
 * @param {string} colName The collection.
 * @param {object} record The exported record.
 * @param {string[]} fileFieldNames The file fields of the collection.
 * @param {string} recordFilesDir The local folder with the files of the record.
 */
async function importRecord(colName, record, fileFieldNames, recordFilesDir) {
  const exists = await hasRecord(pbLocal, colName, record.id);

  const data = { ...record };
  // Remove system/generated fields
  delete data.collectionId;
  delete data.collectionName;
  delete data.created;
  delete data.updated;
  delete data.expand;

  const formData = new FormData();
  let hasFiles = false;

  for (const fieldName of fileFieldNames) {
    for (const fileName of fileNamesOf(record[fieldName])) {
      const blob = await readRecordFile(record, fileName, recordFilesDir);
      if (blob) {
        formData.append(fieldName, blob, fileName);
        hasFiles = true;
      }
    }
  }

  if (hasFiles) appendFields(formData, data, fileFieldNames);
  const payload = hasFiles ? formData : data;

  if (exists) {
    await pbLocal.collection(colName).update(record.id, payload);
  } else {
    await pbLocal.collection(colName).create(payload);
  }
}

/**
 * Main import function
 */
async function importAll() {
  try {
    console.log('🔐 Authenticating with local PocketBase...');
    try {
      await pbLocal
        .collection('_superusers')
        .authWithPassword(LOCAL_ADMIN_EMAIL, LOCAL_ADMIN_PASSWORD);
      console.log('✅ Local authentication successful!');
    } catch (authErr) {
      console.error('❌ Local authentication failed:', authErr.message);
      if (authErr.response?.data) {
        console.error('   Details:', JSON.stringify(authErr.response.data, null, 2));
      }
      process.exit(1);
    }

    if (pbStaging && STAGING_ADMIN_EMAIL && STAGING_ADMIN_PASSWORD) {
      console.log('🔐 Authenticating with staging PocketBase (for file pulls)...');
      try {
        await pbStaging
          .collection('_superusers')
          .authWithPassword(STAGING_ADMIN_EMAIL, STAGING_ADMIN_PASSWORD);
        console.log('✅ Staging authentication successful!');
      } catch (e) {
        console.warn(
          '⚠️  Staging authentication failed. Protected files may not be pulled:',
          e.message
        );
      }
    }

    const dataDir = path.join(__dirname, '..', 'pocketbase', 'data');
    const storageDir = path.join(dataDir, 'storage');

    if (!fs.existsSync(dataDir)) {
      console.error(`❌ Data directory not found: ${dataDir}`);
      process.exit(1);
    }

    // Define the order of import to respect relations
    const collectionsToImport = [
      'tenants',
      'languages',
      'category_groups',
      'product_categories',
      'tags',
      'products',
      'user_addresses',
      'tenant_addresses',
      'product_categories_stats',
      'order_cycles',
      'users',
      'carts',
      'orders',
    ];

    for (const colName of collectionsToImport) {
      const filePath = path.join(dataDir, `${colName}.json`);
      if (!fs.existsSync(filePath)) {
        console.warn(`⚠️  Data file for ${colName} not found, skipping...`);
        continue;
      }

      console.log(`📦 Importing collection: ${colName}...`);
      const records = JSON.parse(fs.readFileSync(filePath, 'utf8'));

      // Get collection schema to identify file fields and type
      let collection;
      try {
        collection = await pbLocal.collections.getOne(colName);
      } catch (err) {
        console.error(`   ❌ Failed to get collection info for ${colName}:`, err.message);
        continue;
      }

      if (collection.type === 'view') {
        console.log(`   ⏭️ Skipping ${colName} (view collection is read-only).`);
        continue;
      }

      const fileFieldNames = collection.fields.filter(f => f.type === 'file').map(f => f.name);

      for (const record of records) {
        try {
          const recordFilesDir = path.join(storageDir, collection.id, record.id);
          await importRecord(colName, record, fileFieldNames, recordFilesDir);
        } catch (err) {
          logImportError(colName, record.id, err);
        }
      }
      console.log(`   ✅ Finished ${colName}.`);
    }

    console.log('\n✨ Data import completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Critical Error during import:', error.message);
    if (error.response?.data) {
      console.error('   Details:', JSON.stringify(error.response.data, null, 2));
    }
    process.exit(1);
  }
}

importAll();
