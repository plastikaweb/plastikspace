#!/usr/bin/env node
/**
 * META-65 — checks what the eco PocketBase hooks and the rule branches do, where the tenant
 * isolation suite (META-44) only checks who reaches which collection: response fields, a
 * request filed in another member's name, fields only the server writes, final states and the
 * side effects of the hooks.
 *
 *   node tools/scripts/pb-hook-scenarios.cjs [--schema <json>] [--hooks <dir>]
 *
 * It starts the isolation suite's throwaway PocketBase (free port, empty data folder,
 * pb_schema.json and pb_hooks, its cooperatives and users) and runs each scenario below as
 * named actors. It has no option to name another instance, so it cannot touch :8090, staging
 * or production. Mail goes to a closed port, so no scenario writes a reply through the API
 * (on_request_reply.pb.js would refuse the write): a row that needs one is created by the
 * superuser, which mails nothing.
 *
 * Exit codes: 0 every scenario passes, or fails and is listed as known; 1 a scenario fails, or
 * a known one passes; 2 usage or setup error.
 */

const path = require('path');

const {
  SetupError,
  asSuperuser,
  loadSchema,
  records,
  request,
  seed,
  startPocketBase,
  tokenOf,
} = require('./pb-tenant-isolation.cjs');

const ROOT = path.resolve(__dirname, '..', '..');
const BACKEND = path.join(ROOT, 'apps/eco-pocketbase/pocketbase');
const DAY_MS = 86_400_000;

/**
 * Scenarios that fail today, by the task that fixes them. A listed scenario that passes fails
 * the run: remove it with the fix, so that it keeps passing.
 */
const KNOWN = {};

/**
 * A PocketBase date as a time, or NaN when it is empty.
 * @param {string} value The date as the API returns it.
 * @returns {number} Milliseconds since the epoch.
 */
const timeOf = value => (value ? Date.parse(value.replace(' ', 'T')) : NaN);

/**
 * A PocketBase date some days from now.
 * @param {number} days Days to add, negative for the past.
 * @returns {string} The date.
 */
const daysFromNow = days => new Date(Date.now() + days * DAY_MS).toISOString().replace('T', ' ');

/**
 * What a scenario gets: the seeded world, a client per actor, the superuser and the checks.
 * Each check that fails adds a line to the scenario's failures; the scenario goes on, so one
 * run reports every broken effect.
 * @param {object} instance The running PocketBase.
 * @param {object} world The seeded ids, emails and tokens.
 * @returns {object} The context.
 */
function context(instance, world) {
  const failures = [];
  const client = token => ({
    get: (collection, id) => request(instance.base, token, 'GET', `${records(collection)}/${id}`),
    list: (collection, filter) =>
      request(
        instance.base,
        token,
        'GET',
        `${records(collection)}?${new URLSearchParams({ filter })}`
      ),
    create: (collection, body) => request(instance.base, token, 'POST', records(collection), body),
    update: (collection, id, body) =>
      request(instance.base, token, 'PATCH', `${records(collection)}/${id}`, body),
    remove: (collection, id) =>
      request(instance.base, token, 'DELETE', `${records(collection)}/${id}`),
  });
  const superuser = client(instance.token);
  const as = name => client(name === 'guest' ? null : world.token[name]);

  const t = {
    world,
    as,
    superuser,
    failures,
    /**
     * Runs a cron job now, as the superuser.
     * @param {string} id The job.
     * @returns {Promise<any>} The answer.
     */
    runCron: id => asSuperuser(instance, 'POST', `/api/crons/${id}`),
    /**
     * Polls until the check holds: PocketBase answers a cron run before the job ends.
     * @param {() => Promise<boolean>} check What must become true.
     * @param {number} [ms] How long to wait.
     * @returns {Promise<boolean>} Whether it held in time.
     */
    async eventually(check, ms = 5000) {
      for (const end = Date.now() + ms; ;) {
        if (await check()) return true;
        if (Date.now() > end) return false;
        await new Promise(resolve => setTimeout(resolve, 50));
      }
    },
    /**
     * Records a failure unless the condition holds.
     * @param {boolean} condition What must be true.
     * @param {string} message What went wrong otherwise.
     */
    expect(condition, message) {
      if (!condition) failures.push(message);
    },
    /**
     * An answer that must succeed; anything else is a failure and stops the scenario.
     * @param {Promise<{ status: number, json: any }>} pending The request.
     * @param {string} what What was asked, for the report.
     * @returns {Promise<any>} The record.
     */
    async ok(pending, what) {
      const { status, json } = await pending;
      if (status !== 200) throw new Error(`${what}: ${status} ${JSON.stringify(json)}`);

      return json;
    },
    /**
     * An answer that a rule must refuse: 403, 404, or 400 with no field errors. A 400 with field
     * errors is a validation or a hook, which says nothing about the rule.
     * @param {Promise<{ status: number, json: any }>} pending The request.
     * @param {string} what What was asked, for the report.
     */
    async refused(pending, what) {
      const { status, json } = await pending;
      const isRefused =
        status === 403 ||
        status === 404 ||
        (status === 400 && !Object.keys(json?.data ?? {}).length);
      t.expect(
        isRefused,
        `${what} must be refused by its rule, got ${status} ${JSON.stringify(json)}`
      );
    },
    /**
     * The record as it is stored, read by the superuser.
     * @param {string} collection The collection.
     * @param {string} id The record.
     * @returns {Promise<any>} The record, or null when it no longer exists.
     */
    async stored(collection, id) {
      const { status, json } = await superuser.get(collection, id);
      if (status === 404) return null;
      if (status !== 200) throw new Error(`reading ${collection}/${id}: ${status}`);

      return json;
    },
    /**
     * A new user, an active member of A unless told otherwise.
     * @param {object} [overrides] Fields that differ.
     * @returns {Promise<any>} The record, as the superuser reads it.
     */
    user(overrides) {
      const password = 'scenario-password';

      return asSuperuser(instance, 'POST', records('users'), {
        email: `${world.unique('scenario')}@example.test`,
        password,
        passwordConfirm: password,
        name: 'Scenario',
        normalizedName: 'scenario',
        tenant: world.tenant.A,
        role: 'PARTNER',
        membershipStatus: 'ACTIVE',
        verified: true,
        ...overrides,
      });
    },
    /**
     * A member of its own, so that what a scenario saves meets nothing another one left.
     * @param {'A' | 'B'} tenant The cooperative.
     * @param {object} [overrides] Fields that differ.
     * @returns {Promise<{ id: string, email: string, client: object }>} The member.
     */
    async member(tenant, overrides) {
      const { id, email } = await t.user({ tenant: world.tenant[tenant], ...overrides });

      return { id, email, client: client(await tokenOf(instance, id)) };
    },
  };

  return t;
}

const address = (user, overrides) => ({
  user,
  name: 'Home',
  address: 'Carrer Major 1',
  city: 'Barcelona',
  zip: '08001',
  ...overrides,
});

const contact = (world, overrides) => ({
  tenant: world.tenant.A,
  type: 'CONTACT',
  name: 'Someone',
  email: `${world.unique('request')}@example.test`,
  message: 'Hello',
  ...overrides,
});

/** Each scenario names the task whose behaviour it holds, and reads what the server stored. */
const SCENARIOS = [
  {
    id: 'BUG-018 a default address saved on create or update clears the member’s other defaults',
    async run(t) {
      const member = await t.member('A');
      const save = (id, body) =>
        id
          ? t.ok(member.client.update('user_addresses', id, body), `updating ${id}`)
          : t.ok(member.client.create('user_addresses', address(member.id, body)), 'creating');
      const isDefault = async id => (await t.stored('user_addresses', id)).default;

      const first = await save(null, { default: true });
      const second = await save(null, { default: true });
      t.expect(!(await isDefault(first.id)), 'a second default on create left the first default');
      t.expect(await isDefault(second.id), 'the address created as default is not the default');

      await save(first.id, { default: true });
      t.expect(await isDefault(first.id), 'the address set back to default is not the default');
      t.expect(!(await isDefault(second.id)), 'setting a default on update left the other default');
    },
  },
  {
    id: 'BUG-018 a non-default write and another member’s addresses keep their default',
    async run(t) {
      const member = await t.member('A');
      const peer = await t.member('A');
      const create = (who, body) =>
        t.ok(who.client.create('user_addresses', address(who.id, body)), 'creating');
      const isDefault = async id => (await t.stored('user_addresses', id)).default;

      const peerDefault = await create(peer, { default: true });
      const memberDefault = await create(member, { default: true });
      const other = await create(member, { default: false });
      t.expect(await isDefault(memberDefault.id), 'a non-default create cleared the default');

      await t.ok(member.client.update('user_addresses', other.id, { name: 'Work' }), 'editing');
      t.expect(await isDefault(memberDefault.id), 'a non-default edit cleared the default');
      t.expect(await isDefault(peerDefault.id), 'another member’s default address was cleared');
    },
  },
  {
    id: 'BUG-010 an order with more than 100 € of VAT is saved with its amounts',
    async run(t) {
      const { world } = t;
      const member = await t.member('A');
      const product = await t.ok(
        t.superuser.create('products', {
          name: { ca: 'Producte' },
          normalizedName: world.unique('bulk'),
          unitType: 'unit',
          category: world.category,
          tenant: world.tenant.A,
          inStock: true,
          price: 100,
          iva: 0.21,
          priceWithIva: 121,
        }),
        'seeding a product'
      );

      const order = await t.ok(
        member.client.create('orders', {
          orderNumber: world.unique('order'),
          tenant: world.tenant.A,
          user: member.id,
          status: 'PENDING',
          paymentStatus: 'UNPAID',
          deliveryMethod: 'pickup',
          address: address(member.id),
          items: [{ productId: product.id, requestedQuantity: 10 }],
        }),
        'a member placing an order with 210 € of VAT'
      );
      const { subtotal, tax, total } = await t.stored('orders', order.id);
      t.expect(
        subtotal === 1000 && tax === 210 && total === 1210,
        `the order was stored with subtotal ${subtotal}, tax ${tax} and total ${total}`
      );
    },
  },
  {
    id: 'TRL-05 only an active member or one on a running trial places an order',
    async run(t) {
      const { world } = t;
      const product = await t.ok(
        t.superuser.create('products', {
          name: { ca: 'Producte' },
          normalizedName: world.unique('trial'),
          unitType: 'unit',
          category: world.category,
          tenant: world.tenant.A,
          inStock: true,
          price: 1,
          iva: 0.21,
          priceWithIva: 1.21,
        }),
        'seeding a product'
      );
      const place = async overrides => {
        const member = await t.member('A', overrides);

        return member.client.create('orders', {
          orderNumber: world.unique('order'),
          tenant: world.tenant.A,
          user: member.id,
          status: 'PENDING',
          paymentStatus: 'UNPAID',
          deliveryMethod: 'pickup',
          address: address(member.id),
          items: [{ productId: product.id, requestedQuantity: 1 }],
        });
      };
      const running = { membershipStatus: 'TRIAL', trialEndsAt: daysFromNow(7) };
      const expired = { membershipStatus: 'TRIAL', trialEndsAt: daysFromNow(-1) };

      await t.ok(place(running), 'an order on a running trial');
      await t.refused(place(expired), 'an order on an expired trial');
      await t.refused(place({ membershipStatus: 'INACTIVE' }), 'an order of an inactive member');
    },
  },
  {
    id: 'B-35 a member cannot file a request in another member’s name',
    async run(t) {
      const { world } = t;
      const ending = (tenant, email) =>
        contact(world, { tenant: world.tenant[tenant], type: 'MEMBERSHIP_TERMINATION', email });

      await t.refused(
        t.as('memberA').create('tenant_requests', ending('A', world.email.peerA)),
        'memberA filing a membership termination with peerA’s email'
      );
      await t.refused(
        t.as('memberB').create('tenant_requests', {
          ...ending('A', world.email.memberB),
          type: 'ACCOUNT_DELETION',
        }),
        'memberB filing an account deletion in cooperative A'
      );
      const filter = `email = "${world.email.peerA}" || email = "${world.email.memberB}"`;
      const { json } = await t.superuser.list('tenant_requests', filter);
      t.expect(json?.items?.length === 0, `a refused request was stored: ${JSON.stringify(json)}`);

      // The same request in the member's own name goes through, so the refusals above are the
      // rule's and not a broken body.
      await t.ok(
        t.as('memberA').create('tenant_requests', ending('A', world.email.memberA)),
        'memberA filing a membership termination in their own name'
      );
    },
  },
  {
    id: 'B-35 only the cooperative’s admins see which account a request is linked to',
    async run(t) {
      const { world } = t;
      const fromGuest = await t.ok(
        t
          .as('guest')
          .create(
            'tenant_requests',
            contact(world, { email: ` ${world.email.memberA.toUpperCase()} ` })
          ),
        'a guest sending the contact form'
      );
      t.expect(!('user' in fromGuest), 'the guest’s create response holds `user`');
      t.expect(
        fromGuest.email === world.email.memberA,
        `the email was stored as "${fromGuest.email}"`
      );

      const fromMember = await t.ok(
        t
          .as('memberA')
          .create(
            'tenant_requests',
            contact(world, { type: 'ACCOUNT_DELETION', email: world.email.memberA })
          ),
        'memberA asking to delete their account'
      );
      t.expect(!('user' in fromMember), 'the member’s create response holds `user`');

      // The link exists, and its admin sees it: without this the checks above pass on a hook
      // that never links.
      for (const id of [fromGuest.id, fromMember.id]) {
        const seen = await t.ok(t.as('adminA').get('tenant_requests', id), 'adminA reading it');
        t.expect(seen.user === world.user.memberA, `adminA reads user "${seen.user}" on ${id}`);
      }
    },
  },
  {
    id: 'B-35 processedAt and repliedAt are written by the server only',
    async run(t) {
      const { world } = t;
      for (const field of ['processedAt', 'repliedAt'])
        await t.refused(
          t.as('guest').create('tenant_requests', contact(world, { [field]: daysFromNow(-30) })),
          `a create that sets ${field}`
        );

      const row = await t.ok(t.superuser.create('tenant_requests', contact(world)), 'seeding');
      for (const field of ['processedAt', 'repliedAt'])
        await t.refused(
          t.as('adminA').update('tenant_requests', row.id, { [field]: daysFromNow(-30) }),
          `adminA setting ${field}`
        );
      const untouched = await t.stored('tenant_requests', row.id);
      t.expect(!untouched.processedAt && !untouched.repliedAt, 'a refused write left a date');

      const before = Date.now();
      await t.ok(
        t.as('adminA').update('tenant_requests', row.id, {
          status: 'DISMISSED',
          processedBy: world.user.adminA,
        }),
        'adminA dismissing the request'
      );
      const stamped = timeOf((await t.stored('tenant_requests', row.id)).processedAt);
      t.expect(
        stamped >= before - 5000 && stamped <= Date.now() + 5000,
        `the dismissal did not stamp processedAt with the time of the write (${stamped})`
      );
    },
  },
  {
    id: 'B-35 a resolved request is final',
    async run(t) {
      const { world } = t;
      const dismissed = await t.ok(
        t.superuser.create('tenant_requests', contact(world, { status: 'DISMISSED' })),
        'seeding a dismissed contact message'
      );
      for (const status of ['PENDING', 'PROCESSED'])
        await t.refused(
          t.as('adminA').update('tenant_requests', dismissed.id, {
            status,
            processedBy: world.user.adminA,
          }),
          `adminA moving a dismissed request to ${status}`
        );
      t.expect(
        (await t.stored('tenant_requests', dismissed.id)).status === 'DISMISSED',
        'the dismissed request changed status'
      );

      // Created by the superuser with its reply: no mail goes out on create.
      const executed = await t.ok(
        t.superuser.create(
          'tenant_requests',
          contact(world, {
            type: 'ACCOUNT_DELETION',
            status: 'PROCESSED',
            reply: 'Your account was deleted.',
          })
        ),
        'seeding an executed account deletion'
      );
      await t.refused(
        t.as('adminA').update('tenant_requests', executed.id, { reply: 'Rewritten.' }),
        'adminA rewriting the reply of an executed deletion'
      );
      await t.refused(
        t.as('adminA').update('tenant_requests', executed.id, {
          plannedExecutionAt: daysFromNow(30),
        }),
        'adminA planning an executed deletion again'
      );
      const kept = await t.stored('tenant_requests', executed.id);
      t.expect(
        kept.reply === 'Your account was deleted.' && !kept.plannedExecutionAt,
        `the executed deletion changed: ${JSON.stringify(kept)}`
      );
    },
  },
  {
    id: 'B-36 restoring an invitation keeps the date it was last revoked',
    async run(t) {
      const { world } = t;
      const admin = t.as('adminA');
      const invite = await t.ok(
        admin.create('member_allowlist', {
          tenant: world.tenant.A,
          email: `${world.unique('invite')}@example.test`,
        }),
        'adminA inviting'
      );
      await t.refused(
        admin.update('member_allowlist', invite.id, { revokedAt: daysFromNow(-30) }),
        'adminA setting revokedAt'
      );
      t.expect(!(await t.stored('member_allowlist', invite.id)).revokedAt, 'revokedAt was written');

      await t.ok(admin.update('member_allowlist', invite.id, { revoked: true }), 'revoking');
      const revokedAt = (await t.stored('member_allowlist', invite.id)).revokedAt;
      t.expect(Boolean(revokedAt), 'revoking did not stamp revokedAt');

      await t.ok(admin.update('member_allowlist', invite.id, { revoked: false }), 'restoring');
      const restored = await t.stored('member_allowlist', invite.id);
      t.expect(
        !restored.revoked && restored.revokedAt === revokedAt,
        `restoring changed revokedAt from "${revokedAt}" to "${restored.revokedAt}"`
      );
    },
  },
  {
    id: 'B-36 an invitation used by an account cannot be deleted or readdressed',
    async run(t) {
      const { world } = t;
      const admin = t.as('adminA');
      const address = () => `${world.unique('invite')}@example.test`;
      // The registration flow (PRV-05b) links the account as superuser; no client can.
      const used = await t.ok(
        t.superuser.create('member_allowlist', {
          tenant: world.tenant.A,
          email: address(),
          user: world.user.memberA,
          usedAt: daysFromNow(-10),
        }),
        'seeding a used invitation'
      );
      await t.refused(
        admin.remove('member_allowlist', used.id),
        'adminA deleting a used invitation'
      );
      await t.refused(
        admin.update('member_allowlist', used.id, { email: address() }),
        'adminA changing the address of a used invitation'
      );
      const kept = await t.stored('member_allowlist', used.id);
      t.expect(Boolean(kept), 'the used invitation was deleted');
      t.expect(kept?.email === used.email, 'the used invitation changed its address');

      // An invitation nobody used can go, revoked or not.
      const unused = await t.ok(
        admin.create('member_allowlist', {
          tenant: world.tenant.A,
          email: address(),
          revoked: true,
        }),
        'adminA inviting'
      );
      const { status } = await admin.remove('member_allowlist', unused.id);
      t.expect(status === 204, `adminA deleting an unused invitation answered ${status}`);
      t.expect(
        !(await t.stored('member_allowlist', unused.id)),
        'the unused invitation is still there'
      );
    },
  },
  {
    id: 'B-11 only who may read a member finds them by email, and an admin’s email stays hidden',
    async run(t) {
      const member = await t.member('A');
      const found = async (actor, collection, field) =>
        (
          await t.ok(
            t.as(actor).list(collection, `${field} ?= "${member.email}"`),
            `${actor} searching ${collection} by ${field}`
          )
        ).items;

      const [match] = await found('adminA', 'users', 'email');
      t.expect(
        match?.id === member.id && match.email === member.email,
        `adminA did not find the member by email: ${JSON.stringify(match)}`
      );
      // `tenants` is readable by anyone, and a filter can cross into its users.
      t.expect(
        (await found('adminA', 'tenants', 'users_via_tenant.email')).length === 1,
        'adminA did not match the member through tenants, so the next checks prove nothing'
      );
      for (const actor of ['guest', 'memberA', 'memberB', 'adminB']) {
        t.expect(
          !(await found(actor, 'users', 'email')).length,
          `${actor} found the member by email`
        );
        t.expect(
          !(await found(actor, 'tenants', 'users_via_tenant.email')).length,
          `${actor} confirmed the member’s email through tenants`
        );
      }

      for (const role of ['TENANT_ADMIN', 'GLOBAL_ADMIN']) {
        const admin = await t.user({ role, emailVisibility: true });
        t.expect(!admin.emailVisibility, `the email of a new ${role} is visible`);
      }
    },
  },
  {
    id: 'B-11 the email follows the role on every update, whatever the member sends',
    async run(t) {
      const { memberA } = t.world.user;
      await t.ok(
        t.as('memberA').update('users', memberA, { emailVisibility: false }),
        'memberA hiding their email'
      );
      t.expect(
        (await t.stored('users', memberA)).emailVisibility,
        'a member hid their email from the search'
      );

      const promoted = await t.member('A');
      const asAdminA = async () =>
        (await t.ok(t.as('adminA').list('users', `id = "${promoted.id}"`), 'adminA reading them'))
          .items[0];
      const setRole = role =>
        t.ok(t.as('globalA').update('users', promoted.id, { role }), `globalA setting ${role}`);

      t.expect((await asAdminA())?.email, 'adminA cannot read the member before the promotion');
      await setRole('GLOBAL_ADMIN');
      const hidden = await asAdminA();
      t.expect(
        hidden?.role === 'GLOBAL_ADMIN' && !hidden.email,
        'adminA reads the email of a member promoted to GLOBAL_ADMIN'
      );
      await setRole('PARTNER');
      t.expect(
        (await t.stored('users', promoted.id)).emailVisibility,
        'an administrator back to member is still hidden'
      );
    },
  },
  {
    id: 'B-15 a new trial ends in 30 days, unless it comes with a date',
    async run(t) {
      const before = Date.now();
      const trial = await t.user({ membershipStatus: 'TRIAL' });
      const start = timeOf(trial.trialEndsAt) - 30 * DAY_MS;
      t.expect(
        start >= before - 5000 && start <= Date.now() + 5000,
        `a new trial ends at "${trial.trialEndsAt}"`
      );

      const trialEndsAt = daysFromNow(7);
      const dated = await t.user({ membershipStatus: 'TRIAL', trialEndsAt });
      t.expect(
        dated.trialEndsAt === trialEndsAt,
        `a trial created until ${trialEndsAt} ends at "${dated.trialEndsAt}"`
      );

      const active = await t.user({ membershipStatus: 'ACTIVE' });
      t.expect(!active.trialEndsAt, `an active member got a trial until ${active.trialEndsAt}`);
    },
  },
  {
    id: 'AQ-12 the purge deletes only dismissed contact messages, unanswered, past 12 months',
    async run(t) {
      const { world } = t;
      const seedRow = (label, overrides) =>
        t.ok(
          t.superuser.create(
            'tenant_requests',
            contact(world, { status: 'DISMISSED', processedAt: daysFromNow(-400), ...overrides })
          ),
          `seeding ${label}`
        );
      const expired = await seedRow('an expired message');
      const kept = {
        'an answered message': await seedRow('an answered message', { reply: 'Thanks.' }),
        'a message dismissed 11 months ago': await seedRow('a recent one', {
          processedAt: daysFromNow(-335),
        }),
        'a pending message': await seedRow('a pending one', { status: 'PENDING' }),
        'a dismissed signup': await seedRow('a signup', { type: 'SIGNUP' }),
      };

      // One transaction deletes every match: once the expired row is gone, the others are final.
      await t.runCron('tenant_requests_purge'); // asSuperuser throws on an error status
      t.expect(
        await t.eventually(async () => !(await t.stored('tenant_requests', expired.id))),
        'the expired message is still there after 5 s'
      );
      for (const [label, row] of Object.entries(kept))
        t.expect(Boolean(await t.stored('tenant_requests', row.id)), `the purge deleted ${label}`);
    },
  },
];

/**
 * Sorts the results against the known list.
 * @param {{ id: string, failures: string[] }[]} results One per scenario run.
 * @param {Record<string, string[]>} known Scenario ids by the task that fixes them.
 * @returns {{ lines: string[], open: Record<string, string[]>, failed: number }} The report.
 */
function judge(results, known) {
  const taskOf = new Map(Object.entries(known).flatMap(([task, ids]) => ids.map(id => [id, task])));
  const unseen = new Set(taskOf.keys());
  const lines = [];
  const open = {};
  let failed = 0;

  for (const { id, failures } of results) {
    const task = taskOf.get(id);
    unseen.delete(id);
    if (failures.length && task) (open[task] ??= []).push(id);
    else if (failures.length) {
      failed++;
      lines.push(`FAIL     ${id}`, ...failures.map(failure => `           ${failure}`));
    } else if (task) {
      failed++;
      lines.push(`FIXED    ${id}: passes now, remove it from the ${task} known list`);
    }
  }
  for (const id of unseen) {
    failed++;
    lines.push(`UNKNOWN  ${id}: in the known list, but no such scenario`);
  }

  return { lines, open, failed };
}

/**
 * Parses the command line.
 * @param {string[]} argv Arguments after the script name.
 * @returns {{ schema: string, hooks: string }} The files to load.
 */
function parse(argv) {
  const options = {
    schema: path.join(BACKEND, 'pb_schema.json'),
    hooks: path.join(BACKEND, 'pb_hooks'),
  };
  for (let i = 0; i < argv.length; i++) {
    const flag = argv[i];
    const value = argv[++i];
    if ((flag !== '--schema' && flag !== '--hooks') || value === undefined)
      throw new SetupError('usage: pb-hook-scenarios.cjs [--schema <json>] [--hooks <dir>]');
    options[flag.slice(2)] = path.resolve(value);
  }

  return options;
}

/**
 * Runs every scenario and reports.
 * @param {string[]} argv Arguments after the script name.
 * @returns {Promise<number>} The exit code.
 */
async function main(argv) {
  const print = line => process.stdout.write(`${line}\n`);
  let instance;
  try {
    const options = parse(argv);
    instance = await startPocketBase({ schema: loadSchema(options.schema), hooks: options.hooks });
    const world = await seed(instance);
    const results = [];

    for (const scenario of SCENARIOS) {
      const t = context(instance, world);
      try {
        await scenario.run(t);
      } catch (error) {
        t.failures.push(`stopped: ${error.message}`);
      }
      results.push({ id: scenario.id, failures: t.failures });
    }

    const { lines, open, failed } = judge(results, KNOWN);
    for (const [task, ids] of Object.entries(open)) {
      print(`Known, failing until ${task} (${ids.length}):`);
      for (const id of ids) print(`  ${id}`);
    }
    for (const line of lines) print(line);
    const known = Object.values(open).flat().length;
    print(
      failed
        ? `❌ Hook scenarios: ${failed} of ${SCENARIOS.length} failed (${known} known).`
        : `✅ Hook scenarios: ${SCENARIOS.length} scenarios, ${known} known failures, nothing new.`
    );

    return failed ? 1 : 0;
  } catch (error) {
    process.stderr.write(`pb-hook-scenarios: ${error.stack ?? error.message}\n`);

    return 2;
  } finally {
    instance?.stop();
  }
}

if (require.main === module) main(process.argv.slice(2)).then(code => (process.exitCode = code));

module.exports = { KNOWN, SCENARIOS, judge };
