#!/usr/bin/env node

import { readFileSync, existsSync } from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/** The app that holds the environment files and the .env files these scripts read. */
const ECO_STORE_DIR = path.join(__dirname, '..', '..', 'eco-store');

/**
 * Loads the Angular environment configuration.
 * @param {string} envName - The environment name ('development', 'staging', 'production').
 * @returns {object} - The environment configuration.
 */
export function loadEnvironment(envName = 'staging') {
  const envPath = path.join(ECO_STORE_DIR, 'src', 'environments', `environment.${envName}.ts`);

  try {
    // read the TypeScript file
    const content = readFileSync(envPath, 'utf-8');

    // extract baseApiUrl with a simple regex
    const baseApiUrlMatch = content.match(/baseApiUrl:\s*['"]([^'"]+)['"]/);

    if (!baseApiUrlMatch) {
      throw new Error(`No baseApiUrl found in ${envPath}`);
    }

    const baseApiUrl = baseApiUrlMatch[1];

    // extract client with a regex
    const clientMatch = content.match(/client:\s*['"]([^'"]+)['"]/);
    const client = clientMatch ? clientMatch[1] : null;

    return {
      baseApiUrl,
      client,
      environment: envName,
    };
  } catch (error) {
    console.error(`❌ Error loading environment '${envName}':`, error.message);
    throw error;
  }
}

/**
 * Gets the PocketBase URL according to the environment.
 * @param {string} envName - The environment name.
 * @returns {string} - The PocketBase URL.
 */
export function getPocketBaseUrl(envName) {
  const env = loadEnvironment(envName);
  return env.baseApiUrl;
}

/** The keys apps/eco-store/.env.staging may set: the staging URL and admin credentials. */
const STAGING_KEY_PREFIX = 'POCKETBASE_STAGING_';

/**
 * Sets each `KEY=value` line of an env file whose key process.env does not hold yet.
 * @param {string} content The file's text.
 * @param {(key: string) => boolean} [isAllowed] Which keys the file may set; any by default.
 */
function applyEnvLines(content, isAllowed = () => true) {
  content.split('\n').forEach(line => {
    // Skip comments and empty lines
    if (!line || line.startsWith('#')) return;

    const [key, ...valueParts] = line.split('=');
    if (key && valueParts.length > 0) {
      const trimmedKey = key.trim();
      let value = valueParts.join('=').trim();

      // Remove quotes if present
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.substring(1, value.length - 1);
      }

      if (trimmedKey && isAllowed(trimmedKey) && !process.env[trimmedKey]) {
        process.env[trimmedKey] = value;
      }
    }
  });
}

/**
 * Manually loads environment variables from apps/eco-store/.env. A variable already set wins.
 * It reads no staging key: a script that talks to staging also calls loadStagingEnv().
 */
export function loadDotEnv() {
  const envPath = path.join(ECO_STORE_DIR, '.env');

  if (existsSync(envPath)) {
    try {
      applyEnvLines(readFileSync(envPath, 'utf-8'));
    } catch (error) {
      console.warn('⚠️ Could not load .env file:', error.message);
    }
  }
}

/**
 * Loads the staging keys from apps/eco-store/.env.staging, after loadDotEnv(). A variable already
 * set, or one .env sets, wins.
 *
 * Only a script that talks to staging calls it, so the pre-commit's local export never opens the
 * file (META-56). Only POCKETBASE_STAGING_* keys are read, so the file can neither choose a target
 * (POCKETBASE_ENV) nor replace a local credential. Claude Code may not read it: in its sandbox the
 * read fails, and the scripts go on without staging, as when the file is missing.
 */
export function loadStagingEnv() {
  let stagingContent;

  try {
    stagingContent = readFileSync(path.join(ECO_STORE_DIR, '.env.staging'), 'utf-8');
  } catch {
    // Missing, or unreadable where Claude Code runs: no staging keys, and nothing to report.
    return;
  }
  applyEnvLines(stagingContent, key => key.startsWith(STAGING_KEY_PREFIX));
}
