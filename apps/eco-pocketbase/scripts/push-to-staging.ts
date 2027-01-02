#!/usr/bin/env node
/* eslint-disable no-console */

import PocketBase, { type RecordModel } from 'pocketbase';
import { loadDotEnv, loadStagingEnv } from './load-environment.js';
import { appendFields, fileNamesOf, hasRecord } from './record-form.js';

// The local credentials from .env, the staging ones from .env.staging.
loadDotEnv();
loadStagingEnv();

const LOCAL_URL = process.env.POCKETBASE_LOCAL_URL || 'http://127.0.0.1:8090';
const LOCAL_EMAIL = process.env.POCKETBASE_DEV_ADMIN_EMAIL;
const LOCAL_PASSWORD = process.env.POCKETBASE_DEV_ADMIN_PASSWORD;

const STAGING_URL = process.env.POCKETBASE_STAGING_URL;
const STAGING_EMAIL = process.env.POCKETBASE_STAGING_ADMIN_EMAIL;
const STAGING_PASSWORD = process.env.POCKETBASE_STAGING_ADMIN_PASSWORD;

if (!STAGING_URL || !STAGING_EMAIL || !STAGING_PASSWORD || !LOCAL_EMAIL || !LOCAL_PASSWORD) {
  console.error(
    '❌ Falten credencials: les de LOCAL van a apps/eco-store/.env i les de STAGING a apps/eco-store/.env.staging'
  );
  process.exit(1);
}

const pbLocal = new PocketBase(LOCAL_URL);
const pbStaging = new PocketBase(STAGING_URL);

// Disable auto-cancellation
pbLocal.autoCancellation(false);
pbStaging.autoCancellation(false);

// The timer that renews the session would keep Node running after the last request.
pbLocal.autoAuthRefresh(false);
pbStaging.autoAuthRefresh(false);

const COLLECTIONS = [
  'tenants',
  'users',
  'products',
  'user_addresses',
  'tenant_addresses',
  'order_cycles',
  'orders',
];

// Map of collections and their file fields
const FILE_FIELDS: Record<string, string[]> = {
  tenants: ['logo'],
  users: ['avatar'],
  products: ['images'],
};

const SYSTEM_FIELDS = ['collectionId', 'collectionName', 'created', 'updated', 'expand'];

/**
 * @description Download a file of a local record.
 * @param {RecordModel} record The record that names the file.
 * @param {string} filename The file.
 * @returns {Promise<Blob | null>} The file, or null when the download fails.
 */
async function readLocalFile(record: RecordModel, filename: string): Promise<Blob | null> {
  try {
    const response = await fetch(pbLocal.files.getURL(record, filename));

    if (response.ok) return await response.blob();
    console.warn(`      ⚠️ Error descarregant fitxer local ${filename}: ${response.status}`);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);

    console.warn(`      ⚠️ Excepció descarregant fitxer ${filename}:`, msg);
  }

  return null;
}

/**
 * @description Print why a record was not pushed, with the detail PocketBase gives.
 * @param {string} recordId The record.
 * @param {unknown} err The error of the request.
 * @returns {void}
 */
function logPushError(recordId: string, err: unknown): void {
  const { message, response } = err as {
    message: string;
    response?: { data: Record<string, unknown> };
  };

  console.error(`   ❌ Error amb el registre ${recordId}:`, message);
  if (response?.data) {
    console.error('      Detalls:', JSON.stringify(response.data));
  }
}

/**
 * @description Create or update a local record in staging, with its files, as a multipart form.
 * @param {string} collectionName The collection.
 * @param {RecordModel} record The local record.
 * @returns {Promise<void>}
 */
async function pushRecord(collectionName: string, record: RecordModel): Promise<void> {
  const id = record.id;
  const fileFields = FILE_FIELDS[collectionName] || [];
  const formData = new FormData();

  appendFields(formData, record, [...SYSTEM_FIELDS, ...fileFields]);

  for (const field of fileFields) {
    for (const filename of fileNamesOf(record[field])) {
      const blob = await readLocalFile(record, filename);

      if (blob) formData.append(field, blob, filename);
    }
  }

  const options = {
    headers: { 'x-bypass-hooks': 'true' },
  };

  if (await hasRecord(pbStaging, collectionName, id)) {
    console.log(`   🔄 Actualitzant ${id}...`);
    await pbStaging.collection(collectionName).update(id, formData, options);
  } else {
    console.log(`   ➕ Creant ${id}...`);
    if (collectionName === 'users') {
      formData.append('password', 'seed-password-123');
      formData.append('passwordConfirm', 'seed-password-123');
    }
    await pbStaging.collection(collectionName).create(formData, options);
  }
}

/**
 * @description Push data from local PocketBase instance to staging.
 * @returns {Promise<void>}
 */
async function pushToStaging() {
  console.log('🚀 Iniciant sincronització AMB FITXERS de LOCAL cap a STAGING...');

  try {
    await pbLocal
      .collection('_superusers')
      .authWithPassword(LOCAL_EMAIL ?? '', LOCAL_PASSWORD ?? '');
    await pbStaging
      .collection('_superusers')
      .authWithPassword(STAGING_EMAIL ?? '', STAGING_PASSWORD ?? '');
    console.log('✅ Autenticat als dos entorns.');

    for (const collectionName of COLLECTIONS) {
      console.log(`\n📦 Processant col·lecció: ${collectionName}...`);

      const localRecords = await pbLocal.collection(collectionName).getFullList({
        sort: 'created',
      });

      console.log(`   Trobats ${localRecords.length} registres locals.`);

      for (const record of localRecords) {
        try {
          await pushRecord(collectionName, record);
        } catch (err) {
          logPushError(record.id, err);
        }
      }
      console.log(`   ✅ Sincronització de ${collectionName} finalitzada.`);
    }
    console.log('\n✨ Push a STAGING completat! ✨');
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);

    console.error('\n💥 Error crític:', msg);
    process.exit(1);
  }
}

pushToStaging();
