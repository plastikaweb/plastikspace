/**
 * BAS-03: fills the tracker's local PocketBase with the invented expenses of the design mock (yarn
 * tracker:pb:seed). It deletes the demo user of the .env, with everything that is theirs, and
 * creates it again: any other user stays as it is. The records are written with the session of the
 * demo user, so they go through the API rules like those of the app.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createClient, readAccounts, runScript, signInAsAdmin } from './instance.js';

const SEED_FILE = path.join(import.meta.dirname, 'seed-data.json');

/**
 * The months since year 0.
 * @param {string} day A day or a month, as `YYYY-MM-DD` or `YYYY-MM`.
 * @returns {number} The count.
 */
function monthsOf(day) {
  const [year, month] = day.split('-').map(Number);

  return year * 12 + month - 1;
}

/**
 * Moves a day by whole months, to the last day of the month when it has no such day.
 * @param {string} day The day, as `YYYY-MM-DD`.
 * @param {number} months How many.
 * @returns {string} The moved day.
 */
function moveDay(day, months) {
  const target = monthsOf(day) + months;
  const year = Math.floor(target / 12);
  const month = target % 12;
  const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const date = Math.min(Number(day.slice(8)), lastDay);

  return new Date(Date.UTC(year, month, date)).toISOString().slice(0, 10);
}

/**
 * Creates the demo user again, with none of its records.
 * @returns {Promise<{ pb: import('pocketbase').default, owner: string }>} Its session and its id.
 */
async function resetDemoUser() {
  const { demoEmail, demoPassword } = readAccounts();
  const admin = await signInAsAdmin();
  const users = admin.collection('users');
  const [previous] = await users.getFullList({
    filter: admin.filter('email = {:email}', { email: demoEmail }),
  });
  if (previous) await users.delete(previous.id);
  await users.create({
    email: demoEmail,
    password: demoPassword,
    passwordConfirm: demoPassword,
    name: 'Demo',
    verified: true,
  });
  const pb = createClient();
  const { record } = await pb.collection('users').authWithPassword(demoEmail, demoPassword);

  return { pb, owner: record.id };
}

await runScript('yarn tracker:pb:seed', async () => {
  const { month, tags, savedViews, expenses } = JSON.parse(fs.readFileSync(SEED_FILE, 'utf8'));
  const today = new Date().toISOString().slice(0, 10);
  const months = monthsOf(today) - monthsOf(month);
  const { pb, owner } = await resetDemoUser();

  const tagIds = new Map();
  for (const tag of tags) {
    const { id } = await pb.collection('tags').create({ ...tag, owner });
    tagIds.set(tag.name, id);
  }
  const idsOf = names => names.map(name => tagIds.get(name));

  for (const { filters, ...view } of savedViews) {
    await pb.collection('saved_views').create({
      ...view,
      filters: { ...filters, any: idsOf(filters.any), none: idsOf(filters.none) },
      owner,
    });
  }
  for (const { date, deletedAt, ...expense } of expenses) {
    const trashed = deletedAt && moveDay(deletedAt, months);
    await pb.collection('expenses').create({
      ...expense,
      date: moveDay(date, months),
      // Nothing was put in the trash after today.
      deletedAt: trashed > today ? today : trashed,
      tags: idsOf(expense.tags),
      owner,
    });
  }
  console.info(
    `✅ ${expenses.length} expenses, ${tags.length} tags and ${savedViews.length} saved view for ${readAccounts().demoEmail} (its password is in apps/tracker-pocketbase/.env)`
  );
});
