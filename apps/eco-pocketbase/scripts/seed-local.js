import PocketBase from 'pocketbase';
import { loadDotEnv, loadStagingEnv } from './load-environment.js';
import { appendFields, fileNamesOf, hasRecord } from './record-form.js';

// The local credentials from .env; the staging ones, the source of the pull, from .env.staging.
loadDotEnv();
loadStagingEnv();

// Constants
const LOCAL_URL = process.env.POCKETBASE_LOCAL_URL || 'http://127.0.0.1:8090';
const STAGING_URL = process.env.POCKETBASE_STAGING_URL;

const LOCAL_ADMIN_EMAIL = process.env.POCKETBASE_DEV_ADMIN_EMAIL;
const LOCAL_ADMIN_PASSWORD = process.env.POCKETBASE_DEV_ADMIN_PASSWORD;

const STAGING_ADMIN_EMAIL = process.env.POCKETBASE_STAGING_ADMIN_EMAIL;
const STAGING_ADMIN_PASSWORD = process.env.POCKETBASE_STAGING_ADMIN_PASSWORD;

if (!STAGING_URL) {
  console.warn('⚠️  POCKETBASE_STAGING_URL not defined in environment.');
  console.log(
    '   The staging keys live in apps/eco-store/.env.staging. Skipping data seeding from staging.'
  );
  process.exit(0);
}

const pbLocal = new PocketBase(LOCAL_URL);
const pbStaging = new PocketBase(STAGING_URL);

// Disable auto-cancellation for bulk operations
pbLocal.autoCancellation(false);
pbStaging.autoCancellation(false);

/**
 * Downloads a file of a staging record.
 * @param {object} record The record that names the file.
 * @param {string} filename The file.
 * @returns {Promise<Blob | null>} The file, or null when the download fails.
 */
async function pullFile(record, filename) {
  try {
    const fileUrl = pbStaging.files.getURL(record, filename, {
      token: pbStaging.authStore.token,
    });
    const response = await fetch(fileUrl);
    if (response.ok) return await response.blob();
    console.error(`      ❌ Failed to fetch file ${filename}: ${response.status}`);
  } catch (fileErr) {
    console.error(`      ⚠️ Could not pull file ${filename}:`, fileErr.message);
  }

  return null;
}

/**
 * Creates or updates a staging record in the local PocketBase, as a multipart form when it has files.
 * @param {string} collectionName The collection.
 * @param {object} record The staging record.
 * @param {{ name: string, maxSelect?: number }[]} fileFields The file fields of the local collection.
 */
async function pullRecord(collectionName, record, fileFields) {
  const recordId = record.id;
  const exists = await hasRecord(pbLocal, collectionName, recordId);

  // Prepare data
  const data = { ...record };
  delete data.created;
  delete data.updated;
  delete data.collectionId;
  delete data.collectionName;
  delete data.expand;

  // If it's an auth collection (like 'users'), we might need to provide a password
  // because it's required in the schema but not returned by staging API.
  if (collectionName === 'users' && !exists && !data.password) {
    data.password = 'seed-password-123';
    data.passwordConfirm = 'seed-password-123';
  }

  const formData = new FormData();
  let hasFiles = false;

  for (const { name, maxSelect } of fileFields) {
    let fileList = fileNamesOf(record[name]);

    // ENFORCE FILE LIMITS: Staging might have more files than local schema allows
    if (maxSelect && fileList.length > maxSelect) {
      console.warn(
        `      ⚠️ Truncating files for field ${name} in ${collectionName} (${recordId}): ${fileList.length} -> ${maxSelect}`
      );
      fileList = fileList.slice(0, maxSelect);
    }

    for (const filename of fileList) {
      const blob = await pullFile(record, filename);
      if (blob) {
        formData.append(name, blob, filename);
        hasFiles = true;
      }
    }
  }

  if (hasFiles) {
    appendFields(
      formData,
      data,
      fileFields.map(f => f.name)
    );
  }
  const payload = hasFiles ? formData : data;
  const options = {
    headers: {
      'x-bypass-hooks': 'true',
    },
  };

  if (exists) {
    console.log(`   Updating local record ${recordId}...`);
    await pbLocal.collection(collectionName).update(recordId, payload, options);
  } else {
    console.log(`   Creating local record ${recordId}...`);
    await pbLocal.collection(collectionName).create(payload, options);
  }
}

/**
 * Pulls a collection from staging PocketBase to local.
 * @param {string} collectionName - The name of the collection to pull.
 */
async function pullCollection(collectionName) {
  console.log(`\n📦 Pulling collection: ${collectionName}...`);

  try {
    // 1. Fetch all records from staging
    const records = await pbStaging.collection(collectionName).getFullList({
      sort: 'created',
    });

    console.log(`   Found ${records.length} records in staging.`);

    // Get collection info to find file fields
    const collectionInfo = await pbLocal.collections.getOne(collectionName);

    if (collectionInfo.type === 'view') {
      console.log(`   ⏭️ Skipping ${collectionName} (view collection is read-only).`);
      return;
    }

    const fileFields = collectionInfo.fields.filter(f => f.type === 'file');

    for (const record of records) {
      const recordId = record.id;
      try {
        await pullRecord(collectionName, record, fileFields);
      } catch (err) {
        console.error(
          `   ❌ Error processing record ${recordId} in ${collectionName}:`,
          err.message
        );
        if (err.response?.data) {
          console.error('      Details:', JSON.stringify(err.response.data, null, 2));
        }
      }
    }
    console.log(`   ✅ Finished pulling ${collectionName}.`);
  } catch (err) {
    console.error(`   ❌ Failed to fetch from staging collection ${collectionName}:`, err.message);
    if (err.response?.data) {
      console.error('      Details:', JSON.stringify(err.response.data, null, 2));
    }
  }
}

/**
 * Runs the pull process.
 */
async function run() {
  try {
    console.log('🚀 Starting data pull from staging to local (SEEDING)...');

    // Login
    console.log('🔐 Logging into local PB...');
    // Use _superusers collection for superuser authentication (available in v0.23+)
    await pbLocal
      .collection('_superusers')
      .authWithPassword(LOCAL_ADMIN_EMAIL, LOCAL_ADMIN_PASSWORD);

    console.log('🔐 Logging into staging PB...');
    // Use _superusers collection for superuser authentication (available in v0.23+)
    await pbStaging
      .collection('_superusers')
      .authWithPassword(STAGING_ADMIN_EMAIL, STAGING_ADMIN_PASSWORD);

    console.log('✅ Authenticated successfully!');
    console.log('   Local Is Superuser:', !!pbLocal.authStore.isSuperuser);
    console.log('   Staging Is Superuser:', !!pbStaging.authStore.isSuperuser);

    // Define collection order to respect relations
    const collectionsToPull = [
      'tenants',
      'languages',
      'category_groups',
      'product_categories',
      'tags',
      'products',
      'users',
      'user_addresses',
      'tenant_addresses',
      'product_categories_stats',
      'order_cycles',
      'carts',
      'orders',
    ];

    for (const name of collectionsToPull) {
      await pullCollection(name);
    }

    console.log('\n✨ Data seeding completed successfully!');
    process.exit(0);
  } catch (err) {
    console.error('\n💥 Critical error during seeding:', err.message);
    process.exit(1);
  }
}

run();
