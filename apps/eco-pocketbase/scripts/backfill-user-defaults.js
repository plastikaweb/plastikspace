#!/usr/bin/env node
/**
 * Gives the users created before pb_hooks/new_user_defaults.pb.js what that hook sets (B-11,
 * B-15): a visible email for members only, and an end date for trials without one. Those trials
 * get 30 days from today, as counting from the day they joined would end most at once.
 *
 *   POCKETBASE_ENV=<development|staging> yarn eco-store:pb:backfill-users [--write]
 *
 * It only lists the changes unless --write is given. A second run finds nothing to change.
 */
import PocketBase from 'pocketbase';
import { getPocketBaseUrl, loadDotEnv, loadStagingEnv } from './load-environment.js';

const CREDENTIALS = { development: 'POCKETBASE_DEV', staging: 'POCKETBASE_STAGING' };
const TRIAL_DAYS = 30;

// Read before loadDotEnv(), as in sync-pocketbase-schema.js: .env must not choose the instance.
const environment = process.env.POCKETBASE_ENV ?? '';
const flags = process.argv.slice(2);
const isWrite = flags.includes('--write');

if (!Object.hasOwn(CREDENTIALS, environment) || flags.some(flag => flag !== '--write')) {
  console.error(
    '❌ Usage: POCKETBASE_ENV=<development|staging> yarn eco-store:pb:backfill-users [--write]'
  );
  process.exit(2);
}

loadDotEnv();
if (environment === 'staging') loadStagingEnv();

const url = getPocketBaseUrl(environment);
const pb = new PocketBase(url);
// The timer that renews the session would keep Node running after the last request.
pb.autoAuthRefresh(false);

/**
 * The fields of a user that differ from what the hook sets.
 * @param {import('pocketbase').RecordModel} user The stored user.
 * @param {string} trialEndsAt The end date for a trial that has none.
 * @returns {Record<string, unknown>} The changes, empty when there are none.
 */
function missingDefaults(user, trialEndsAt) {
  const emailVisibility = user.role === 'PARTNER';

  return {
    ...(user.emailVisibility !== emailVisibility && { emailVisibility }),
    ...(user.membershipStatus === 'TRIAL' && !user.trialEndsAt && { trialEndsAt }),
  };
}

try {
  await pb
    .collection('_superusers')
    .authWithPassword(
      process.env[`${CREDENTIALS[environment]}_ADMIN_EMAIL`] ?? '',
      process.env[`${CREDENTIALS[environment]}_ADMIN_PASSWORD`] ?? ''
    );

  const end = new Date();
  end.setUTCDate(end.getUTCDate() + TRIAL_DAYS);

  const users = await pb.collection('users').getFullList();
  let changed = 0;

  for (const user of users) {
    const changes = missingDefaults(user, end.toISOString());

    if (!Object.keys(changes).length) continue;
    // The id only: the output may end up in a log, and the email is personal data.
    console.log(`${user.id} ${JSON.stringify(changes)}`);
    if (isWrite) await pb.collection('users').update(user.id, changes);
    changed++;
  }

  console.log(
    `${isWrite ? '✅ Changed' : '🔎 Would change'} ${changed} of ${users.length} users in ${url}`
  );
} catch (error) {
  console.error('❌ Backfill failed:', error.message);
  process.exitCode = 1;
}
