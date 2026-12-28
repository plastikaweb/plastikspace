/**
 * BAS-03: prepares the tracker's PocketBase of this checkout (yarn tracker:pb:setup). It installs
 * the pinned PocketOne, writes a .env with random passwords when there is none, and creates the
 * superuser. Running it again changes nothing that is already in place.
 */
import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import fs from 'node:fs';
import { binaryOf, installRelease } from './install-pocketone.js';
import { BACKEND, ENV_FILE, ENV_KEYS, readAccounts, runScript } from './instance.js';

/**
 * A password that no command line reads as a flag.
 * @returns {string} The password.
 */
const createPassword = () => `pw-${randomBytes(18).toString('base64url')}`;

/** Writes the .env, readable only by its owner, unless there is one. */
function writeAccounts() {
  if (fs.existsSync(ENV_FILE)) return;
  const accounts = {
    adminEmail: 'admin@tracker.test',
    adminPassword: createPassword(),
    demoEmail: 'demo@tracker.test',
    demoPassword: createPassword(),
  };
  const lines = Object.entries(ENV_KEYS).map(([name, key]) => `${key}=${accounts[name]}`);
  fs.writeFileSync(ENV_FILE, `${lines.join('\n')}\n`, { mode: 0o600 });
  console.info('🔑 Accounts written to apps/tracker-pocketbase/.env');
}

/** Creates the superuser of the .env, or gives it the password that is there. */
function saveAdmin() {
  const { adminEmail, adminPassword } = readAccounts();
  // Not execFileSync: the message of its error holds the arguments, and the password is one.
  const { status, error, stdout, stderr } = spawnSync(
    binaryOf(BACKEND),
    ['superuser', 'upsert', adminEmail, adminPassword],
    { encoding: 'utf8' }
  );
  // PocketBase exits 0 even when it fails.
  if (stdout?.includes('Successfully saved superuser')) return;
  const answer = `${stdout ?? ''}${stderr ?? ''}`.trim().replaceAll(adminPassword, '***');
  throw new Error(`the superuser was not saved (${error?.code ?? `exit ${status}`}): ${answer}`);
}

await runScript('yarn tracker:pb:setup', async () => {
  const isNew = await installRelease({ dir: BACKEND });
  console.info(isNew ? '✅ PocketOne installed' : '✅ PocketOne was already installed');
  writeAccounts();
  saveAdmin();
  console.info('✅ Superuser ready. Next: yarn tracker:pb:run, then yarn tracker:pb:sync');
});
