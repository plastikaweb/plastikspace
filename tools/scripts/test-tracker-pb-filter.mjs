#!/usr/bin/env node
/**
 * FIL-01: the filter of the tracker's expenses finds what it says in a real PocketBase, and the app
 * agrees. The app asks the server for a list and then decides by itself whether an expense just saved
 * is still in it. When the two disagree, the total on screen is not the one of the list.
 *
 * It bundles tracker-expenses-filter.ts, so it checks the code of the app and not a copy. Each case
 * says which expenses it expects, and the server and the app are compared with that, not with each
 * other. The server also has to count them without reading them, as `countExpenses` asks it to.
 *
 * It starts a PocketBase of its own (tracker-pb-instance.mjs) and never touches :8091.
 *
 * Run: yarn tracker:pb:filter:test (CI: ci.yml). It needs the binary (yarn tracker:pb:setup).
 */
import { build } from 'esbuild';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import PocketBase from 'pocketbase';
import { readSchema } from '../../apps/tracker-pocketbase/scripts/instance.js';
import { asSuperuser, records, startInstance, tokenOf } from './tracker-pb-instance.mjs';

const ROOT = path.resolve(import.meta.dirname, '../..');
const FILTER = path.join(ROOT, 'libs/tracker/expenses/data-access/src/tracker-expenses-filter.ts');

/** An id that PocketBase could have given, of a tag that is not there. */
const DELETED_TAG = 'zzzzzzzzzzzzzzz';

/** The expenses, by the name that the cases give them. */
const EXPENSES = {
  groceries: { date: '2026-12-10', amountCents: 1000, tags: ['food'] },
  dinner: { date: '2026-12-15', amountCents: 4500, tags: ['food', 'out'] },
  party: { date: '2026-12-20', amountCents: 9000, tags: ['gifts', 'out', 'food'] },
  cinema: { date: '2026-11-30', amountCents: 1500, tags: ['out'] },
  refund: { date: '2026-12-12', amountCents: -4500, tags: ['food', 'gifts'] },
  rent: { date: '2026-12-01', amountCents: 60_000, tags: ['home'] },
  binned: {
    date: '2026-12-11',
    amountCents: 1000,
    tags: ['food', 'out'],
    deletedAt: '2026-12-12',
  },
};

const OPEN = {
  from: null,
  to: null,
  minCents: null,
  maxCents: null,
  tags: [],
  tagsMode: 'any',
  withoutTags: [],
};
const DECEMBER = { from: '2026-12-01', to: '2026-12-31' };

/** What each case asks for, over `OPEN`, and the expenses it must find. */
const CASES = [
  ['no condition', {}, ['cinema', 'dinner', 'groceries', 'party', 'refund', 'rent']],
  ['one tag', { tags: ['food'] }, ['dinner', 'groceries', 'party', 'refund']],
  ['any of two tags', { tags: ['out', 'home'] }, ['cinema', 'dinner', 'party', 'rent']],
  ['all of two tags', { tags: ['food', 'out'], tagsMode: 'all' }, ['dinner', 'party']],
  ['all of three tags', { tags: ['food', 'gifts', 'out'], tagsMode: 'all' }, ['party']],
  ['all of two tags that no expense has', { tags: ['home', 'out'], tagsMode: 'all' }, []],
  ['without one tag', { withoutTags: ['out'] }, ['groceries', 'refund', 'rent']],
  ['without any of two tags', { withoutTags: ['out', 'gifts'] }, ['groceries', 'rent']],
  ['one tag without another', { tags: ['food'], withoutTags: ['out'] }, ['groceries', 'refund']],
  // `cinema` is of November: without its parentheses, the second tag would bring it.
  [
    'any of two tags in a month',
    { ...DECEMBER, tags: ['food', 'out'] },
    ['dinner', 'groceries', 'party', 'refund'],
  ],
  [
    'a tag and an amount, refunds too',
    { tags: ['food'], minCents: 4500, maxCents: 4500 },
    ['dinner', 'refund'],
  ],
  [
    'everything at once',
    {
      ...DECEMBER,
      minCents: 2000,
      maxCents: 9000,
      tags: ['food', 'gifts'],
      withoutTags: ['out'],
    },
    ['refund'],
  ],
  ['a tag that was deleted', { tags: [DELETED_TAG] }, []],
  ['any of a deleted tag and another', { tags: [DELETED_TAG, 'home'] }, ['rent']],
  ['all of a deleted tag and another', { tags: [DELETED_TAG, 'home'], tagsMode: 'all' }, []],
  ['a deleted tag to avoid', { tags: ['home'], withoutTags: [DELETED_TAG] }, ['rent']],
];

/**
 * Loads the filter of the app.
 * @returns {Promise<object>} What tracker-expenses-filter.ts exports.
 */
async function loadFilter() {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'tracker-pb-filter-'));
  const outfile = path.join(folder, 'filter.mjs');
  try {
    await build({
      entryPoints: [FILTER],
      outfile,
      bundle: true,
      format: 'esm',
      platform: 'node',
      tsconfig: path.join(ROOT, 'tsconfig.base.json'),
      logLevel: 'error',
    });

    return await import(pathToFileURL(outfile).href);
  } finally {
    fs.rmSync(folder, { recursive: true, force: true });
  }
}

/**
 * Creates a user with the tags and the expenses.
 * @param {object} instance The running PocketBase.
 * @returns {Promise<{ owner: string, tagIds: Map<string, string>, nameOf: Map<string, string> }>} The
 *   user, the id of each tag by its name, and the name of each expense by its id.
 */
async function seed(instance) {
  const create = async (name, body) =>
    (await asSuperuser(instance, 'POST', records(name), body)).id;
  const password = 'filter-password';
  const owner = await create('users', {
    email: 'filter@example.test',
    password,
    passwordConfirm: password,
    verified: true,
  });
  const tagIds = new Map();
  for (const name of ['food', 'gifts', 'home', 'out'])
    tagIds.set(name, await create('tags', { owner, name }));
  const nameOf = new Map();
  for (const [name, { tags, ...fields }] of Object.entries(EXPENSES)) {
    const body = { owner, ...fields, tags: tags.map(tag => tagIds.get(tag)) };
    nameOf.set(await create('expenses', body), name);
  }

  return { owner, tagIds, nameOf };
}

/**
 * Runs the cases.
 * @param {object} instance The running PocketBase.
 * @returns {Promise<string[]>} One line per answer that is not the expected one.
 */
async function runCases(instance) {
  const { trackerExpensesFilter, isInTrackerExpensesQuery } = await loadFilter();
  const { owner, tagIds, nameOf } = await seed(instance);
  const pb = new PocketBase(instance.base);
  pb.autoCancellation(false);
  pb.authStore.save(await tokenOf(instance, owner));
  const expenses = pb.collection('expenses');
  const all = await expenses.getFullList();
  const idsOf = tags => tags.map(tag => tagIds.get(tag) ?? tag);
  const namesOf = found => found.map(({ id }) => nameOf.get(id)).sort();
  const failures = [];

  for (const [name, asked, expected] of CASES) {
    const conditions = { ...OPEN, ...asked };
    const query = {
      ...conditions,
      tags: idsOf(conditions.tags),
      withoutTags: idsOf(conditions.withoutTags),
    };
    const filter = trackerExpensesFilter(query, (text, params) => pb.filter(text, params));
    const answers = {
      server: namesOf(await expenses.getFullList({ filter })),
      app: namesOf(all.filter(expense => isInTrackerExpensesQuery(expense, query))),
    };
    const { totalItems } = await expenses.getList(1, 1, { filter });
    const wrong = Object.entries(answers)
      .filter(([, found]) => found.join() !== expected.join())
      .map(([who, found]) => `the ${who} finds ${found.join(', ') || 'none'}`);
    if (totalItems !== expected.length) wrong.push(`the server counts ${totalItems}`);

    if (wrong.length)
      failures.push(
        `${name}: ${wrong.join('; ')}\n    wanted: ${expected.join(', ') || 'none'}\n    filter: ${filter}`
      );
    else console.log(`✓ ${name}`);
  }

  return failures;
}

const instance = await startInstance(readSchema());
try {
  const failures = await runCases(instance);
  for (const failure of failures) console.error(`✗ ${failure}`);
  console.log(
    failures.length ? `${failures.length} of ${CASES.length} failed` : 'All cases passed'
  );
  process.exitCode = failures.length ? 1 : 0;
} finally {
  instance.stop();
}
