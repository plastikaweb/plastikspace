/**
 * META-44 — who may do what in the eco PocketBase, for tools/scripts/pb-tenant-isolation.cjs.
 *
 * The matrix is written from what each collection is meant to allow, not copied from its API
 * rules, so that a wrong rule shows as a difference. Every actor runs every case. A refusal
 * only proves something when the same request succeeds for someone, so each action keeps at
 * least one allowed actor wherever one exists.
 *
 * A new collection, or a new relation to `tenants` or `users`, fails the suite until it is
 * described here.
 */

/** Two cooperatives, one user per role in each, and a second member in A for cross-user cases. */
const ACTORS = [
  { name: 'guest' },
  { name: 'memberA', role: 'PARTNER', tenant: 'A' },
  { name: 'peerA', role: 'PARTNER', tenant: 'A' },
  { name: 'adminA', role: 'TENANT_ADMIN', tenant: 'A' },
  { name: 'globalA', role: 'GLOBAL_ADMIN', tenant: 'A' },
  { name: 'memberB', role: 'PARTNER', tenant: 'B' },
  { name: 'adminB', role: 'TENANT_ADMIN', tenant: 'B' },
  { name: 'globalB', role: 'GLOBAL_ADMIN', tenant: 'B' },
];

const anyone = () => true;
const nobody = () => false;
const isGlobal = actor => actor.role === 'GLOBAL_ADMIN';
const isAdminA = actor => actor.role === 'TENANT_ADMIN' && actor.tenant === 'A';
const isAdminB = actor => actor.role === 'TENANT_ADMIN' && actor.tenant === 'B';
const staffA = actor => isGlobal(actor) || isAdminA(actor);
const staffB = actor => isGlobal(actor) || isAdminB(actor);
/** MemberA owns the member records the cases act on. */
const isOwner = actor => actor.name === 'memberA';
const ownerOrStaffA = actor => isOwner(actor) || staffA(actor);

const addressFields = { name: 'Home', address: 'Carrer Major 1', city: 'Barcelona', zip: '08001' };

/**
 * The body of an order of memberA in the given cooperative.
 * @param {object} world The seeded ids.
 * @param {'A' | 'B'} tenant The cooperative of the order.
 * @param {object} [overrides] Fields to change.
 * @returns {object} The body.
 */
const order = (world, tenant, overrides) => ({
  orderNumber: world.unique('order'),
  tenant: world.tenant[tenant],
  user: world.user.memberA,
  status: 'PENDING',
  paymentStatus: 'UNPAID',
  deliveryMethod: 'pickup',
  address: addressFields,
  items: [{ productId: world.product, requestedQuantity: 1 }],
  ...overrides,
});

const cart = (world, tenant) => ({
  user: world.user.memberA,
  tenant: world.tenant[tenant],
  status: 'ACTIVE',
  items: [],
});

const tenantRecord = world => ({
  name: 'Iso',
  email: `${world.unique('tenant')}@example.test`,
  phone: '930000000',
  address: 'Carrer Major 1',
  normalizedName: world.unique('tenant'),
  languages: ['ca'],
  logisticsConfig: { orderWindow: { enabled: false } },
});

const category = (world, tenant) => ({
  normalizedName: world.unique('category'),
  name: { ca: 'Categoria' },
  description: { ca: 'Categoria' },
  group: world.group,
  tenant: world.tenant[tenant],
});

const product = (world, tenant) => ({
  name: { ca: 'Producte' },
  normalizedName: world.unique('product'),
  unitType: 'unit',
  category: world.category,
  tenant: world.tenant[tenant],
  inStock: true,
  price: 1,
  iva: 0.1,
  priceWithIva: 1.1,
});

const tag = (world, tenant) => ({
  name: 'Etiqueta',
  normalizedName: world.unique('tag'),
  lang: world.language,
  client: world.tenant[tenant],
});

const pickupPoint = (world, tenant) => ({ ...addressFields, tenant: world.tenant[tenant] });

const userAddress = world => ({ ...addressFields, user: world.user.memberA });

const fiscalProfile = world => ({
  user: world.user.memberA,
  fiscalName: 'Member A',
  nif: '12345678Z',
  address: 'Carrer Major 1',
  city: 'Barcelona',
  zip: '08001',
});

const orderCycle = (world, tenant, status) => ({
  tenant: world.tenant[tenant],
  name: 'Cycle',
  code: world.unique('cycle'),
  status,
});

const contact = (world, overrides) => ({
  tenant: world.tenant.A,
  type: 'CONTACT',
  name: 'Someone',
  email: `${world.unique('request')}@example.test`,
  message: 'Hello',
  ...overrides,
});

const invitation = (world, tenant) => ({
  tenant: world.tenant[tenant],
  email: `${world.unique('invite')}@example.test`,
});

/** One entry per non-system collection: how to make its record, and who may do what to it. */
const COLLECTIONS = {
  users: {
    // `self` is the user each case acts on; the other actors are strangers to it.
    extraActors: [{ name: 'self', role: 'PARTNER', tenant: 'A' }],
    read: [{ allowed: actor => actor.name === 'self' || staffA(actor) }],
    create: [
      {
        body: world => ({
          email: `${world.unique('forged')}@example.test`,
          password: 'forged-password-1',
          passwordConfirm: 'forged-password-1',
          name: 'Forged',
          normalizedName: 'forged',
          tenant: world.tenant.A,
          role: 'TENANT_ADMIN',
        }),
        allowed: nobody,
      },
    ],
    update: [
      {
        body: () => ({ name: 'Renamed' }),
        allowed: actor => actor.name === 'self' || staffA(actor),
      },
      { label: 'role', body: () => ({ role: 'TENANT_ADMIN' }), allowed: isGlobal },
      { label: 'tenant', body: world => ({ tenant: world.tenant.B }), allowed: isGlobal },
      // Other rules trust the tenant and the role of the account, so no spelling may change them.
      { label: 'role+', body: () => ({ 'role+': 'TENANT_ADMIN' }), allowed: isGlobal },
      { label: 'tenant+', body: world => ({ 'tenant+': world.tenant.B }), allowed: isGlobal },
    ],
    remove: [{ allowed: actor => actor.name === 'self' || staffA(actor) }],
  },

  tenants: {
    // Cooperative A itself: it cannot be deleted while users point at it.
    target: world => world.tenant.A,
    reset: () => ({ active: true, slogan: '', normalizedName: 'iso-a' }),
    read: [{ allowed: anyone }],
    create: [{ body: tenantRecord, allowed: isGlobal }],
    update: [
      { body: () => ({ slogan: 'Changed' }), allowed: staffA },
      {
        label: 'active',
        before: { active: false },
        body: () => ({ active: true }),
        allowed: isGlobal,
      },
      // The storefront finds a cooperative by its slug: taking another's is a platform act.
      { label: 'slug', body: () => ({ normalizedName: 'iso-b' }), allowed: isGlobal },
    ],
    remove: [{ allowed: isGlobal }],
  },

  languages: {
    record: world => ({ code: world.unique('l').slice(-10), name: 'Test' }),
    read: [{ allowed: anyone }],
    create: [{ body: world => ({ code: world.unique('l').slice(-10) }), allowed: nobody }],
    update: [{ body: () => ({ name: 'Changed' }), allowed: nobody }],
    remove: [{ allowed: nobody }],
  },

  category_groups: {
    record: () => ({ name: { ca: 'Grup' } }),
    read: [{ allowed: anyone }],
    create: [{ body: () => ({ name: { ca: 'Grup' } }), allowed: isGlobal }],
    update: [{ body: () => ({ name: { ca: 'Canviat' } }), allowed: isGlobal }],
    remove: [{ allowed: isGlobal }],
  },

  product_categories: {
    record: world => category(world, 'A'),
    read: [{ allowed: actor => actor.tenant === 'A' || isGlobal(actor) }],
    create: [
      { label: 'in A', body: world => category(world, 'A'), allowed: staffA },
      { label: 'in B', body: world => category(world, 'B'), allowed: staffB },
    ],
    update: [
      { body: () => ({ icon: 'changed' }), allowed: staffA },
      { label: 'tenant', body: world => ({ tenant: world.tenant.B }), allowed: isGlobal },
    ],
    remove: [{ allowed: staffA }],
  },

  product_categories_stats: {
    // A view over the public catalogue: read only.
    target: world => world.statsRow,
    read: [{ allowed: anyone }],
  },

  products: {
    record: world => product(world, 'A'),
    read: [{ allowed: anyone }],
    create: [
      { label: 'in A', body: world => product(world, 'A'), allowed: staffA },
      { label: 'in B', body: world => product(world, 'B'), allowed: staffB },
    ],
    update: [
      { body: () => ({ provider: 'changed' }), allowed: staffA },
      { label: 'tenant', body: world => ({ tenant: world.tenant.B }), allowed: isGlobal },
    ],
    remove: [{ allowed: staffA }],
  },

  tags: {
    record: world => tag(world, 'A'),
    read: [{ allowed: anyone }],
    create: [
      { label: 'in A', body: world => tag(world, 'A'), allowed: staffA },
      { label: 'in B', body: world => tag(world, 'B'), allowed: staffB },
    ],
    update: [
      { body: () => ({ color: 'changed' }), allowed: staffA },
      { label: 'client', body: world => ({ client: world.tenant.B }), allowed: isGlobal },
    ],
    remove: [{ allowed: staffA }],
  },

  tenant_addresses: {
    record: world => pickupPoint(world, 'A'),
    read: [{ allowed: anyone }],
    create: [
      { label: 'in A', body: world => pickupPoint(world, 'A'), allowed: staffA },
      { label: 'in B', body: world => pickupPoint(world, 'B'), allowed: staffB },
    ],
    update: [
      { body: () => ({ province: 'changed' }), allowed: staffA },
      { label: 'tenant', body: world => ({ tenant: world.tenant.B }), allowed: isGlobal },
    ],
    remove: [{ allowed: staffA }],
  },

  user_addresses: {
    record: userAddress,
    read: [{ allowed: ownerOrStaffA }],
    create: [{ body: userAddress, allowed: isOwner }],
    update: [
      { body: () => ({ name: 'Changed' }), allowed: ownerOrStaffA },
      { label: 'user', body: world => ({ user: world.user.peerA }), allowed: isGlobal },
    ],
    remove: [{ allowed: ownerOrStaffA }],
  },

  user_fiscal_profiles: {
    record: fiscalProfile,
    read: [{ allowed: ownerOrStaffA }],
    create: [{ body: fiscalProfile, allowed: isOwner }],
    update: [
      { body: () => ({ fiscalName: 'Changed' }), allowed: ownerOrStaffA },
      { label: 'user', body: world => ({ user: world.user.peerA }), allowed: isGlobal },
    ],
    remove: [{ allowed: ownerOrStaffA }],
  },

  carts: {
    record: world => cart(world, 'A'),
    read: [{ allowed: ownerOrStaffA }],
    create: [
      { label: 'in A', body: world => cart(world, 'A'), allowed: isOwner },
      { label: 'another tenant', body: world => cart(world, 'B'), allowed: nobody },
    ],
    update: [
      { body: () => ({ notes: 'changed' }), allowed: ownerOrStaffA },
      { label: 'user', body: world => ({ user: world.user.peerA }), allowed: isGlobal },
      { label: 'tenant', body: world => ({ tenant: world.tenant.B }), allowed: isGlobal },
      { label: 'user+', body: world => ({ 'user+': world.user.peerA }), allowed: isGlobal },
      { label: 'tenant+', body: world => ({ 'tenant+': world.tenant.B }), allowed: isGlobal },
    ],
    remove: [{ allowed: ownerOrStaffA }],
  },

  orders: {
    record: world => order(world, 'A'),
    read: [{ allowed: ownerOrStaffA }],
    create: [
      { label: 'in A', body: world => order(world, 'A'), allowed: isOwner },
      { label: 'another tenant', body: world => order(world, 'B'), allowed: nobody },
      {
        label: 'paid',
        body: world => order(world, 'A', { status: 'PAID', paymentStatus: 'PAID' }),
        allowed: nobody,
      },
      // One field at a time, so that each clause of the rule has a case that needs it (SEC-09).
      {
        label: 'confirmed',
        body: world => order(world, 'A', { status: 'CONFIRMED' }),
        allowed: nobody,
      },
      {
        label: 'payment only',
        body: world => order(world, 'A', { paymentStatus: 'PAID' }),
        allowed: nobody,
      },
      {
        label: 'tenant+',
        body: world => order(world, 'A', { 'tenant+': world.tenant.B }),
        allowed: nobody,
      },
      {
        label: 'status+',
        body: world => order(world, 'A', { 'status+': 'PAID' }),
        allowed: nobody,
      },
      {
        label: 'paymentStatus+',
        body: world => order(world, 'A', { 'paymentStatus+': 'PAID' }),
        allowed: nobody,
      },
      // With a plain `status` in the body, `+status` changes nothing: only alone could it say PAID.
      {
        label: '+status',
        body: world => order(world, 'A', { status: undefined, '+status': 'PAID' }),
        allowed: nobody,
      },
      {
        label: '+paymentStatus',
        body: world => order(world, 'A', { paymentStatus: undefined, '+paymentStatus': 'PAID' }),
        allowed: nobody,
      },
      {
        label: 'status list',
        body: world => order(world, 'A', { status: ['PENDING', 'PAID'] }),
        allowed: nobody,
      },
      {
        label: 'paymentStatus list',
        body: world => order(world, 'A', { paymentStatus: ['UNPAID', 'PAID'] }),
        allowed: nobody,
      },
    ],
    update: [
      // A member never edits an order, not even a pending one (SEC-09).
      { body: () => ({ notes: 'changed' }), allowed: staffA },
      {
        label: 'status',
        body: () => ({ status: 'CONFIRMED', paymentStatus: 'PAID' }),
        allowed: staffA,
      },
      { label: 'user', body: world => ({ user: world.user.peerA }), allowed: isGlobal },
      { label: 'tenant', body: world => ({ tenant: world.tenant.B }), allowed: isGlobal },
    ],
    remove: [
      { label: 'pending', allowed: ownerOrStaffA },
      { label: 'confirmed', before: { status: 'CONFIRMED' }, allowed: staffA },
    ],
  },

  order_cycles: {
    record: world => orderCycle(world, 'A', 'DRAFT'),
    read: [
      { label: 'draft', allowed: staffA },
      // The storefront shows the running cycle to guests.
      { label: 'open', before: { status: 'OPEN' }, allowed: anyone },
    ],
    create: [
      { label: 'in A', body: world => orderCycle(world, 'A', 'DRAFT'), allowed: staffA },
      { label: 'in B', body: world => orderCycle(world, 'B', 'DRAFT'), allowed: staffB },
    ],
    update: [
      // The rule reads the tenant from the body, so an honest edit sends it.
      { body: world => ({ name: 'Changed', tenant: world.tenant.A }), allowed: staffA },
      { label: 'tenant', body: world => ({ tenant: world.tenant.B }), allowed: isGlobal },
    ],
    // As it works today: the rule asks for the tenant in the body, which a DELETE has not.
    remove: [{ allowed: isGlobal }],
  },

  tenant_requests: {
    record: contact,
    read: [{ allowed: isAdminA }],
    create: [
      // The public contact form.
      { label: 'contact', body: world => contact(world), allowed: anyone },
      {
        label: 'deletion of memberA',
        body: world => contact(world, { type: 'ACCOUNT_DELETION', email: world.email.memberA }),
        allowed: isOwner,
      },
      {
        label: 'already processed',
        body: world => contact(world, { status: 'PROCESSED' }),
        allowed: nobody,
      },
    ],
    update: [
      {
        body: (world, actor) => ({ status: 'PROCESSED', processedBy: world.user[actor.name] }),
        allowed: isAdminA,
      },
      { label: 'tenant', body: world => ({ tenant: world.tenant.B }), allowed: nobody },
      { label: 'user', body: world => ({ user: world.user.peerA }), allowed: nobody },
    ],
    remove: [{ allowed: nobody }],
  },

  member_allowlist: {
    record: world => invitation(world, 'A'),
    read: [{ allowed: isAdminA }],
    create: [
      { label: 'in A', body: world => invitation(world, 'A'), allowed: isAdminA },
      { label: 'in B', body: world => invitation(world, 'B'), allowed: isAdminB },
    ],
    update: [
      { body: () => ({ notes: 'changed' }), allowed: isAdminA },
      { label: 'tenant', body: world => ({ tenant: world.tenant.B }), allowed: nobody },
      { label: 'user', body: world => ({ user: world.user.peerA }), allowed: nobody },
    ],
    remove: [{ allowed: isAdminA }],
  },
};

/**
 * Access that is open today and should not be, by the task that closes it. A case listed here
 * that turns out to be refused fails the suite: remove it with the fix, so that it stays closed.
 */
const KNOWN = {};

/**
 * Field validations that stop any record from existing, lifted in the throwaway copy of the
 * schema so that the rules of the collection can still be checked.
 */
const WORKAROUNDS = [
  {
    // BUG-011: the zip pattern is wrapped in literal slashes and matches nothing.
    task: 'BUG-011',
    collection: 'tenant_addresses',
    field: 'zip',
    isNeeded: field => field.pattern.startsWith('/'),
    apply: field => ({ ...field, pattern: field.pattern.slice(1, -1) }),
  },
];

module.exports = { ACTORS, COLLECTIONS, KNOWN, WORKAROUNDS };
