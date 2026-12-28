#!/usr/bin/env node
/**
 * BAS-03: checks that the PocketBase of the tracker keeps each user to their own records.
 *
 *   node tools/scripts/tracker-pb-isolation.mjs [--schema <json>]
 *
 * It starts a PocketBase of its own on a free port with an empty data folder
 * (tracker-pb-instance.mjs), imports pb_schema.json, creates two users, and has each of them, and a
 * guest, try every action on the records of both. It also tries to point a record at someone
 * else's, to give one away, to delete what an expense points at, and compares the totals of the
 * views with the expenses behind them. It has no option to name another instance, so it cannot
 * touch :8091 nor a remote server.
 *
 * It needs the PocketBase binary (yarn tracker:pb:setup).
 *
 * Exit codes: 0 everybody has only their own; 1 a leak, an allowed request refused, a wrong total,
 * or a collection that this file does not describe; 2 usage or setup error.
 */
import fs from 'node:fs';
import path from 'node:path';
import {
  asSuperuser,
  BACKEND,
  failuresOf,
  outcomeOf,
  records,
  request,
  SetupError,
  startInstance,
  tokenOf,
} from './tracker-pb-instance.mjs';

const OWNERS = ['A', 'B'];
const ACTORS = ['guest', ...OWNERS];

/** The day `offset` days from today, in UTC like the views. */
const dayFromToday = offset => new Date(Date.now() + offset * 864e5).toISOString().slice(0, 10);
const TODAY = dayFromToday(0);
const THIS_MONTH = TODAY.slice(0, 7);
const LAST_MONTH = dayFromToday(-Number(TODAY.slice(8))).slice(0, 7);

/**
 * Every collection with an owner: the fields of a valid record, apart from the owner, and a change
 * that its owner may make. The relations to other records are not listed: they come from the schema.
 */
const OWNED = {
  tags: { body: world => ({ name: world.unique('tag') }), change: { archived: true } },
  import_batches: { body: () => ({ fileName: 'march.csv', rows: 3 }), change: { rows: 4 } },
  expenses: {
    body: (world, user) => ({
      date: '2025-03-15',
      amountCents: 1000,
      tags: [world.record.tags[user]],
      importBatch: world.record.import_batches[user],
    }),
    change: { amountCents: 1200 },
  },
  saved_views: {
    body: () => ({ name: 'A view', filters: { any: [] }, display: 'list' }),
    change: { name: 'Another name' },
  },
};

/** The totals of each user, from the expenses that `seedExpenses` creates. */
const TOTALS = {
  monthly_totals: {
    A: [`${LAST_MONTH} 250 (1)`, `${THIS_MONTH} 700 (2)`],
    B: [`${THIS_MONTH} 90 (1)`],
  },
  monthly_tag_totals: {
    A: [`${LAST_MONTH} home 250 (1)`, `${THIS_MONTH} food 700 (2)`, `${THIS_MONTH} home 1000 (1)`],
    B: [`${THIS_MONTH} food 90 (1)`],
  },
};

/**
 * What this file does not describe of the schema, or describes and is not there.
 * @param {object[]} schema The collections.
 * @returns {string[]} One line per gap.
 */
function coverageGaps(schema) {
  const names = schema.filter(({ system }) => !system).map(({ name }) => name);
  const described = ['users', ...Object.keys(OWNED), ...Object.keys(TOTALS)];

  return [
    ...names
      .filter(name => !described.includes(name))
      .map(name => `${name}: nothing checks who can reach it`),
    ...described
      .filter(name => !names.includes(name))
      .map(name => `${name}: described here, and the schema does not have it`),
  ];
}

/**
 * The relations of the owned collections to records that have an owner too.
 * @param {object[]} schema The collections.
 * @returns {{ name: string, field: string, target: string, isMultiple: boolean, isRequired: boolean }[]}
 *   The relations.
 */
function relationsOf(schema) {
  const nameOf = new Map(schema.map(({ id, name }) => [id, name]));

  return schema
    .filter(({ name }) => name in OWNED)
    .flatMap(({ name, fields }) =>
      fields
        .filter(
          ({ type, collectionId }) => type === 'relation' && nameOf.get(collectionId) in OWNED
        )
        .map(field => ({
          name,
          field: field.name,
          target: nameOf.get(field.collectionId),
          isMultiple: field.maxSelect > 1,
          isRequired: field.required,
        }))
    );
}

/**
 * Creates the two users, and what the cases point at.
 * @param {object} instance The running PocketBase.
 * @returns {Promise<object>} The ids and the tokens.
 */
async function seed(instance) {
  let counter = 0;
  const world = {
    user: {},
    token: { guest: null },
    record: { tags: {}, import_batches: {}, expenses: {}, saved_views: {} },
    homeTag: {},
    unique: prefix => `${prefix}-${++counter}`,
  };
  const create = async (name, body) =>
    (await asSuperuser(instance, 'POST', records(name), body)).id;

  for (const user of OWNERS) {
    const password = 'isolation-password';
    const owner = await create('users', {
      email: `${user.toLowerCase()}@example.test`,
      password,
      passwordConfirm: password,
      verified: true,
    });
    world.user[user] = owner;
    world.token[user] = await tokenOf(instance, owner);
    // Both have tags with the same names: a name is unique for its owner only.
    world.record.tags[user] = await create('tags', { owner, name: 'food' });
    world.homeTag[user] = await create('tags', { owner, name: 'home' });
    for (const name of ['import_batches', 'saved_views'])
      world.record[name][user] = await create(name, { owner, ...OWNED[name].body(world, user) });
  }
  await seedExpenses(world, create);

  return world;
}

/**
 * Creates the expenses behind `TOTALS`: one with two tags, a refund, one in the trash, one for a
 * later day and one of last month, and one of the other user.
 * @param {object} world The seeded ids.
 * @param {(name: string, body: object) => Promise<string>} create Creates a record.
 */
async function seedExpenses(world, create) {
  const [food, home] = [world.record.tags.A, world.homeTag.A];
  const expenses = [
    { date: TODAY, amountCents: 1000, tags: [food, home] },
    { date: TODAY, amountCents: -300, tags: [food] },
    { date: TODAY, amountCents: 5000, tags: [food], deletedAt: TODAY },
    { date: dayFromToday(2), amountCents: 7000, tags: [home] },
    { date: `${LAST_MONTH}-15`, amountCents: 250, tags: [home] },
  ];
  for (const expense of expenses)
    world.record.expenses.A = await create('expenses', { owner: world.user.A, ...expense });
  world.record.expenses.B = await create('expenses', {
    owner: world.user.B,
    date: TODAY,
    amountCents: 90,
    tags: [world.record.tags.B],
  });
}

/**
 * The attempts of one actor, which keep what each one got for `judge`.
 * @param {object} instance The running PocketBase.
 * @param {object} world The seeded ids.
 * @param {object[]} results Where the results go.
 * @returns {object} One function per kind of attempt.
 */
function createAttempts(instance, world, results) {
  const send = (actor, method, route, body) =>
    request(instance.base, world.token[actor], method, route, body);
  const remove = (name, id) => request(instance.base, instance.token, 'DELETE', routeOf(name, id));
  const routeOf = (name, id) => `${records(name)}/${id}`;
  const keep = (id, isAllowed, outcome, answer) => results.push({ id, isAllowed, outcome, answer });

  /** A fresh record of the owner, which the superuser creates, with some fields of its own. */
  const prepare = async (name, owner, fields = {}) => {
    const body = { ...OWNED[name].body(world, owner), owner: world.user[owner], ...fields };

    return (await asSuperuser(instance, 'POST', records(name), body)).id;
  };

  return {
    remove,
    prepare,
    /** Lists and opens a record that exists. */
    read: async ({ name, id, owner, actor }) => {
      const query = new URLSearchParams({ filter: `id="${id}"` });
      const list = await send(actor, 'GET', `${records(name)}?${query}`);
      const view = await send(actor, 'GET', routeOf(name, id));
      const isAllowed = actor === owner;
      keep(`${name} list of ${owner} by ${actor}`, isAllowed, outcomeOf('list', list, id), list);
      keep(`${name} view of ${owner} by ${actor}`, isAllowed, outcomeOf('view', view), view);
    },
    create: async ({ name, label, actor, isAllowed, body, refusingField }) => {
      const answer = await send(actor, 'POST', records(name), body);
      const isInvalid = answer.status === 400 && Boolean(answer.json.data?.[refusingField]);
      const outcome = isInvalid ? 'refused' : outcomeOf('create', answer);
      keep(`${name} create ${label} by ${actor}`, isAllowed, outcome, answer);
      if (answer.status === 200) await remove(name, answer.json.id);
    },
    update: async ({ name, label, id, actor, isAllowed, body }) => {
      const answer = await send(actor, 'PATCH', routeOf(name, id), body);
      keep(`${name} update ${label} by ${actor}`, isAllowed, outcomeOf('update', answer), answer);
    },
    delete: async ({ name, label, id, actor, isAllowed }) => {
      const answer = await send(actor, 'DELETE', routeOf(name, id));
      keep(`${name} delete ${label} by ${actor}`, isAllowed, outcomeOf('delete', answer), answer);
    },
  };
}

/**
 * Every action of everybody on the records of both users.
 * @param {object} attempts The attempts.
 * @param {object} world The seeded ids.
 */
async function tryOwnedRecords(attempts, world) {
  for (const [name, { body, change }] of Object.entries(OWNED)) {
    for (const owner of OWNERS) {
      for (const actor of ACTORS) {
        const isAllowed = actor === owner;
        // The relations of the body are the actor's own, so that only its owner can refuse it.
        const fields = body(world, actor === 'guest' ? owner : actor);
        const label = `of ${owner}`;
        const id = await attempts.prepare(name, owner);
        await attempts.read({ name, id, owner, actor });
        await attempts.create({
          name,
          label,
          actor,
          isAllowed,
          body: { ...fields, owner: world.user[owner] },
        });
        await attempts.update({ name, label, id, actor, isAllowed, body: change });
        await attempts.delete({ name, label, id, actor, isAllowed });
        await attempts.remove(name, id);
      }
    }
    await attempts.create({
      name,
      label: 'with no owner',
      actor: 'guest',
      isAllowed: false,
      body: body(world, 'A'),
      refusingField: 'owner',
    });
    await tryGivingAway(attempts, world, name);
  }
}

/**
 * Changing the owner of one's own record, and sending the same owner again. `+owner` is not here:
 * a record always has an owner, and a single relation keeps the last id, so it changes nothing.
 * @param {object} attempts The attempts.
 * @param {object} world The seeded ids.
 * @param {string} name The collection.
 */
async function tryGivingAway(attempts, world, name) {
  for (const [key, owner, isAllowed] of [
    ['owner', 'A', true],
    ['owner', 'B', false],
    ['owner+', 'B', false],
  ]) {
    const id = await attempts.prepare(name, 'A');
    await attempts.update({
      name,
      label: `with ${key} ${owner}`,
      id,
      actor: 'A',
      isAllowed,
      body: { [key]: world.user[owner] },
    });
    await attempts.remove(name, id);
  }
}

/**
 * Pointing one's own record at someone else's, in each way the API takes.
 * @param {object} attempts The attempts.
 * @param {object} world The seeded ids.
 * @param {object[]} relations As `relationsOf` returns them.
 */
async function tryRelations(attempts, world, relations) {
  for (const { name, field, target, isMultiple, isRequired } of relations) {
    const own = world.record[target].A;
    const foreign = world.record[target].B;
    const wrap = id => (isMultiple ? [id] : id);
    const mixed = isMultiple
      ? [
          ['own and foreign', [own, foreign]],
          ['foreign and own', [foreign, own]],
        ]
      : [];
    const sets = [['own', wrap(own)], ['foreign', wrap(foreign)], ...mixed];
    if (!isRequired) sets.push(['no', wrap('')]);
    const changes = [
      ...sets.map(([label, value]) => [label, { [field]: value }]),
      ['added own', { [`${field}+`]: own }],
      ['added foreign', { [`${field}+`]: foreign }],
      ['prepended foreign', { [`+${field}`]: foreign }],
    ];
    const isAllowed = label => !label.includes('foreign');

    for (const [label, value] of sets) {
      await attempts.create({
        name,
        label: `with ${label} ${field}`,
        actor: 'A',
        isAllowed: isAllowed(label),
        body: { ...OWNED[name].body(world, 'A'), owner: world.user.A, [field]: value },
      });
    }
    for (const [label, body] of changes) {
      // A single relation keeps the last id, so `+field` on one that is set answers 200 and stores
      // nothing: the modifiers start from an empty one, where the id would stay.
      const isEmptyFirst = !isMultiple && !(field in body);
      const id = await attempts.prepare(name, 'A', isEmptyFirst ? { [field]: '' } : {});
      await attempts.update({
        name,
        label: `with ${label} ${field}`,
        id,
        actor: 'A',
        isAllowed: isAllowed(label),
        body,
      });
      await attempts.remove(name, id);
    }
  }
}

/**
 * The accounts: nobody signs up nor deletes one, and each user reads and changes only their own.
 * @param {object} attempts The attempts.
 * @param {object} world The seeded ids.
 */
async function tryAccounts(attempts, world) {
  const name = 'users';
  for (const actor of ACTORS) {
    const password = 'isolation-password';
    await attempts.create({
      name,
      label: 'of a new account',
      actor,
      isAllowed: false,
      body: { email: `new-${actor}@example.test`, password, passwordConfirm: password },
    });
    for (const owner of OWNERS) {
      const id = world.user[owner];
      const label = `of ${owner}`;
      const isAllowed = actor === owner;
      await attempts.read({ name, id, owner, actor });
      await attempts.update({ name, label, id, actor, isAllowed, body: { name: 'New name' } });
    }
  }
}

/**
 * Deleting an account, at the end: where a rule lets it through, its records go with it.
 * @param {object} attempts The attempts.
 * @param {object} world The seeded ids.
 */
async function tryAccountRemoval(attempts, world) {
  for (const [actor, owner] of [
    ['guest', 'A'],
    ['B', 'A'],
    ['B', 'B'],
  ])
    await attempts.delete({
      name: 'users',
      label: `of ${owner}`,
      id: world.user[owner],
      actor,
      isAllowed: false,
    });
}

/**
 * Deleting a tag or an import that an expense has: PocketBase would take it off the expense with no
 * warning, unless it is the only tag, which an expense needs.
 * @param {object} attempts The attempts.
 * @param {object} world The seeded ids.
 */
async function tryRecordsInUse(attempts, world) {
  for (const [name, pointAt] of [
    ['tags', id => ({ tags: [world.record.tags.A, id] })],
    ['import_batches', id => ({ importBatch: id })],
  ]) {
    for (const [label, state] of [
      ['in use', {}],
      ['in use by an expense in the trash', { deletedAt: TODAY }],
    ]) {
      const id = await attempts.prepare(name, 'A');
      const expense = await attempts.prepare('expenses', 'A', { ...pointAt(id), ...state });
      await attempts.delete({ name, label, id, actor: 'A', isAllowed: false });
      await attempts.remove('expenses', expense);
      await attempts.remove(name, id);
    }
  }
}

/**
 * Compares the totals that each user reads with those of their expenses.
 * @param {object} instance The running PocketBase.
 * @param {object} world The seeded ids.
 * @returns {Promise<string[]>} One line per list that is not the expected one.
 */
async function checkTotals(instance, world) {
  const failures = [];
  const nameOf = new Map(
    OWNERS.flatMap(user => [
      [world.record.tags[user], ' food'],
      [world.homeTag[user], ' home'],
    ])
  );
  for (const [name, expected] of Object.entries(TOTALS)) {
    for (const user of OWNERS) {
      const { json } = await request(instance.base, world.token[user], 'GET', records(name));
      const rows = (json.items ?? [])
        .map(
          ({ month, tag, totalCents, count }) =>
            `${month}${tag ? (nameOf.get(tag) ?? ` ${tag}`) : ''} ${totalCents} (${count})`
        )
        .sort();
      if (rows.join() !== expected[user].join())
        failures.push(
          `TOTALS   ${name} of ${user}: ${rows.join(', ') || 'none'}; expected ${expected[user].join(', ')}`
        );
    }
  }

  return failures;
}

/**
 * Runs everything on a started instance.
 * @param {object} instance The running PocketBase.
 * @param {object[]} schema The collections.
 * @returns {Promise<{ failures: string[], total: number }>} What failed, and how many cases ran.
 */
async function runSuite(instance, schema) {
  const world = await seed(instance);
  const results = [];
  const attempts = createAttempts(instance, world, results);
  const wrongTotals = await checkTotals(instance, world);

  for (const name of Object.keys(TOTALS)) {
    for (const owner of OWNERS) {
      const prefix = name === 'monthly_totals' ? world.user[owner] : world.record.tags[owner];
      for (const actor of ACTORS)
        await attempts.read({ name, id: `${prefix}_${THIS_MONTH}`, owner, actor });
    }
  }
  await tryOwnedRecords(attempts, world);
  await tryRelations(attempts, world, relationsOf(schema));
  await tryRecordsInUse(attempts, world);
  await tryAccounts(attempts, world);
  await tryAccountRemoval(attempts, world);

  return {
    failures: [...wrongTotals, ...failuresOf(results)],
    total: results.length + Object.keys(TOTALS).length * OWNERS.length,
  };
}

/**
 * Reads the command line.
 * @param {string[]} argv Arguments after the script name.
 * @returns {string} The schema to check.
 */
function schemaFileOf(argv) {
  if (!argv.length) return path.join(BACKEND, 'pb_schema.json');
  if (argv.length !== 2 || argv[0] !== '--schema')
    throw new SetupError('usage: tracker-pb-isolation.mjs [--schema <json>]');

  return path.resolve(argv[1]);
}

/**
 * Runs the suite and reports.
 * @param {string[]} argv Arguments after the script name.
 * @returns {Promise<number>} The exit code.
 */
async function main(argv) {
  const print = line => process.stdout.write(`${line}\n`);
  let instance;
  try {
    const schema = JSON.parse(fs.readFileSync(schemaFileOf(argv), 'utf8'));
    const gaps = coverageGaps(schema);
    if (gaps.length) {
      for (const gap of gaps) print(`UNCOVERED  ${gap}`);
      print('Describe it in tools/scripts/tracker-pb-isolation.mjs.');

      return 1;
    }
    instance = await startInstance(schema);
    const { failures, total } = await runSuite(instance, schema);
    for (const failure of failures) print(failure);
    print(
      failures.length
        ? `❌ Tracker isolation: ${failures.length} of ${total} cases failed.`
        : `✅ Tracker isolation: ${total} cases, each user has only their own records.`
    );

    return failures.length ? 1 : 0;
  } catch (error) {
    process.stderr.write(`tracker-pb-isolation: ${error.stack ?? error.message}\n`);

    return 2;
  } finally {
    instance?.stop();
  }
}

process.exitCode = await main(process.argv.slice(2));
