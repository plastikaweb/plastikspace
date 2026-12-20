// The records the PocketBase fixture serves: one tenant open every day, one category, two
// products, a member, an administrator, and the requests that wait for them or are resolved. Field
// names follow the eco PocketBase schema; a field the screens do not read is left out.

type PocketBaseRecord = Record<string, unknown> & { id: string };

const STAMP = '2026-11-01 10:00:00.000Z';

const base = (collectionName: string, id: string): PocketBaseRecord => ({
  id,
  collectionId: `pbc_${collectionName}`,
  collectionName,
  created: STAMP,
  updated: STAMP,
});

/**
 * A date `days` from now, as PocketBase writes it.
 * The requests use it: their clock and their age count from the day the suite runs.
 * @param { number } days - Days from now; negative for the past.
 * @returns { string } The date.
 */
const daysFromNow = (days: number): string =>
  new Date(Date.now() + days * 86_400_000).toISOString().replace('T', ' ');

const localized = (ca: string, es: string, en: string) => ({ ca, es, en });

const everyDay = (range: string) => ({
  monday: [range],
  tuesday: [range],
  wednesday: [range],
  thursday: [range],
  friday: [range],
  saturday: [range],
  sunday: [range],
});

/** The tenant: El Llevat, open all week, with pickup and delivery, no order window. */
export const TENANT: PocketBaseRecord = {
  ...base('tenants', 'tenantllevat001'),
  name: 'El Llevat',
  shortName: 'El Llevat',
  email: 'hola@example.test',
  phone: '600000000',
  address: 'Carrer Major 1',
  city: 'Barcelona',
  zip: '08001',
  province: 'Barcelona',
  normalizedName: 'el-llevat',
  languages: ['ca', 'es', 'en'],
  logo: '',
  active: true,
  closed: false,
  closedReason: null,
  slogan: 'Consum de proximitat',
  description: localized(
    'Cooperativa de consum.',
    'Cooperativa de consumo.',
    'Consumer cooperative.'
  ),
  timezone: 'Europe/Madrid',
  fiscalDataEnabled: false,
  logisticsConfig: {
    orderWindow: { enabled: false },
    options: [
      { type: 'pickup', enabled: true, cost: 0, slots: everyDay('10:00-20:00') },
      { type: 'delivery', enabled: true, cost: 3, slots: everyDay('17:00-20:00') },
    ],
  },
};

/** The one category, «Fruita i verdura». */
export const CATEGORY: PocketBaseRecord = {
  ...base('product_categories', 'catfruita00001'),
  normalizedName: 'fruita-i-verdura',
  name: localized('Fruita i verdura', 'Fruta y verdura', 'Fruit and vegetables'),
  description: localized(
    'Fruita i verdura de temporada.',
    'Fruta y verdura de temporada.',
    'Seasonal fruit and vegetables.'
  ),
  color: '#4caf50',
  icon: 'nutrition',
  tenant: TENANT.id,
  group: 'groupfresc0001',
};

const CATEGORY_STATS: PocketBaseRecord = {
  ...base('product_categories_stats', CATEGORY.id),
  category: CATEGORY.id,
  name: CATEGORY['name'],
  normalizedName: CATEGORY['normalizedName'],
  color: CATEGORY['color'],
  groupName: localized('Fresc', 'Fresco', 'Fresh'),
  icon: CATEGORY['icon'],
  tenant: TENANT.id,
  totalProducts: 2,
};

const product = (
  id: string,
  normalizedName: string,
  name: ReturnType<typeof localized>,
  price: number
): PocketBaseRecord => ({
  ...base('products', id),
  name,
  normalizedName,
  inStock: true,
  stock: 50,
  origin: 'Lleida',
  provider: 'Hort de la Plana',
  price,
  iva: 4,
  priceWithIva: Math.round(price * 1.04 * 100) / 100,
  images: ['photo.png'],
  unitType: 'weight',
  unitBase: 1,
  category: CATEGORY.id,
  rating: 0,
  reviewsCount: 0,
  tenant: TENANT.id,
  minQuantity: 0.5,
  maxQuantity: 10,
  features: [],
  tags: [],
  description: localized('Pera dolça i sucosa.', 'Pera dulce y jugosa.', 'Sweet, juicy pear.'),
  expand: { category: CATEGORY },
});

/** The two products; the first one is the product page the suite opens. */
export const PRODUCTS: PocketBaseRecord[] = [
  product(
    'prodperes00001',
    'peres-conferencia',
    localized('Peres conferència', 'Peras conferencia', 'Conference pears'),
    2.5
  ),
  product(
    'prodpomes00001',
    'pomes-golden',
    localized('Pomes golden', 'Manzanas golden', 'Golden apples'),
    2.1
  ),
];

const user = (id: string, fields: Record<string, unknown>): PocketBaseRecord => ({
  ...base('users', id),
  collectionId: '_pb_users_auth_',
  emailVisibility: false,
  verified: true,
  avatar: '',
  tenant: TENANT.id,
  language: 'ca',
  membershipStatus: 'ACTIVE',
  ...fields,
});

/** A member of El Llevat with one saved address. */
export const MEMBER = user('usermember0001', {
  email: 'soci@example.test',
  name: 'Marta Soler',
  normalizedName: 'marta-soler',
  role: 'PARTNER',
  phone: '600000002',
});

/** An administrator of El Llevat, the role eco-admin lets in. */
export const ADMIN = user('useradmin00001', {
  email: 'admin@example.test',
  name: 'Admin Llevat',
  normalizedName: 'admin-llevat',
  role: 'TENANT_ADMIN',
  phone: '600000001',
});

/** The code of the email, the only one the second step of a login accepts. */
export const LOGIN_CODE = '12345678';

/** What the link of the recovery email carries as `?token=`, the only one a reset accepts. */
export const RESET_LINK = 'linkfixture0001';

/** The member's saved address, which the shipping step offers instead of asking again. */
export const MEMBER_ADDRESS: PocketBaseRecord = {
  ...base('user_addresses', 'addrmember0001'),
  user: MEMBER.id,
  name: 'Casa',
  address: 'Carrer de la Pau 12',
  city: 'Barcelona',
  zip: '08002',
  phone: '600000002',
  default: true,
  active: true,
};

/** Where members pick their orders up. */
const PICKUP_POINT: PocketBaseRecord = {
  ...base('tenant_addresses', 'addrtenant0001'),
  tenant: TENANT.id,
  name: 'El Llevat',
  address: 'Carrer Major 1',
  city: 'Barcelona',
  zip: '08001',
  province: 'Barcelona',
  phone: '600000000',
  default: true,
  active: true,
  slots: everyDay('10:00-20:00'),
  instructions: localized('Entrada pel pati.', 'Entrada por el patio.', 'Enter through the yard.'),
};

/** The address on the allowlist that has not been used yet. */
export const INVITED_EMAIL = 'nova.socia@example.test';

/**
 * The member allowlist of El Llevat, one address in each state (eco-admin AMBR-04): pending, used
 * by the member's account (which the list expands), and revoked.
 */
const ALLOWLIST: PocketBaseRecord[] = [
  {
    ...base('member_allowlist', 'allowpending001'),
    tenant: TENANT.id,
    email: INVITED_EMAIL,
    name: '',
    notes: 'Convidada a l’assemblea de novembre',
    usedAt: '',
    user: '',
    revoked: false,
    revokedAt: '',
  },
  {
    ...base('member_allowlist', 'allowconsumed01'),
    tenant: TENANT.id,
    email: MEMBER['email'],
    name: '',
    notes: '',
    usedAt: STAMP,
    user: MEMBER.id,
    revoked: false,
    revokedAt: '',
    expand: { user: MEMBER },
  },
  {
    ...base('member_allowlist', 'allowrevoked001'),
    tenant: TENANT.id,
    email: 'antic.soci@example.test',
    name: '',
    notes: '',
    usedAt: '',
    user: '',
    revoked: true,
    revokedAt: STAMP,
  },
];

/**
 * A request of the tenant: pending and unanswered unless `fields` says otherwise.
 * @param { string } id - The record id.
 * @param { Record<string, unknown> } fields - What differs from a new request.
 * @returns { PocketBaseRecord } The request.
 */
const tenantRequest = (id: string, fields: Record<string, unknown>): PocketBaseRecord => ({
  ...base('tenant_requests', id),
  tenant: TENANT.id,
  status: 'PENDING',
  message: '',
  language: 'ca',
  user: '',
  processedBy: '',
  processedAt: '',
  reply: '',
  repliedAt: '',
  plannedExecutionAt: '',
  resolutionNote: '',
  ...fields,
});

/**
 * A request the administrator resolved, expanded as the resolved list asks for it.
 * @param { string } id - The record id.
 * @param { Record<string, unknown> } fields - What differs from a processed request.
 * @returns { PocketBaseRecord } The request.
 */
const resolvedRequest = (id: string, fields: Record<string, unknown>): PocketBaseRecord =>
  tenantRequest(id, {
    status: 'PROCESSED',
    created: daysFromNow(-30),
    processedBy: ADMIN.id,
    processedAt: daysFromNow(-28),
    expand: { processedBy: ADMIN },
    ...fields,
  });

/**
 * The requests of El Llevat (eco-admin AREQ-01): the pending ones of every type, four account
 * deletions among them (one per color of the RGPD clock and one answered, with a planned date),
 * and two resolved ones per tray.
 */
export const REQUESTS = {
  signup: tenantRequest('requestsignup01', {
    type: 'SIGNUP',
    name: 'Laia Vidal',
    email: 'laia.vidal@example.test',
    message: 'Voldria fer-me sòcia de la cooperativa.',
    created: daysFromNow(-3),
  }),
  termination: tenantRequest('requestexit0001', {
    type: 'MEMBERSHIP_TERMINATION',
    name: MEMBER['name'],
    email: MEMBER['email'],
    user: MEMBER.id,
    message: 'Em trasllado i dono de baixa el compte.',
    created: daysFromNow(-10),
  }),
  deletion: tenantRequest('requestdel00001', {
    type: 'ACCOUNT_DELETION',
    name: MEMBER['name'],
    email: MEMBER['email'],
    user: MEMBER.id,
    message: 'Demano que suprimiu les meves dades.',
    created: daysFromNow(-3),
  }),
  deletionDueSoon: tenantRequest('requestdel00002', {
    type: 'ACCOUNT_DELETION',
    name: 'Pau Ferrer',
    email: 'pau.ferrer@example.test',
    user: 'usermember0002',
    created: daysFromNow(-16),
  }),
  deletionOverdue: tenantRequest('requestdel00003', {
    type: 'ACCOUNT_DELETION',
    name: 'Montserrat Puigdomènech i Casademont',
    email: 'montserrat.puigdomenech.casademont@example.test',
    created: daysFromNow(-40),
  }),
  deletionAnswered: tenantRequest('requestdel00004', {
    type: 'ACCOUNT_DELETION',
    name: 'Jordi Bosch',
    email: 'jordi.bosch@example.test',
    user: 'usermember0003',
    message: 'Vull donar-me de baixa i esborrar el compte.',
    reply: 'Hem rebut la teva sol·licitud de supressió del compte i l’estem tramitant.',
    repliedAt: daysFromNow(-8),
    plannedExecutionAt: daysFromNow(20),
    created: daysFromNow(-10),
  }),
  message: tenantRequest('requestmsg00001', {
    type: 'CONTACT',
    name: 'Núria Camps',
    email: 'nuria.camps@example.test',
    message: 'Hola! Quin dia es pot passar a veure el local? Som dues persones.',
    created: daysFromNow(-2),
  }),
  messageInSpanish: tenantRequest('requestmsg00002', {
    type: 'CONTACT',
    name: 'Diego Ramos',
    email: 'diego.ramos@example.test',
    language: 'es',
    message: '¿Repartís fuera del barrio? Vivo al otro lado de la ciudad.',
    created: daysFromNow(-5),
  }),
  signupAccepted: resolvedRequest('requestdone0001', {
    type: 'SIGNUP',
    name: 'Carla Mir',
    email: 'carla.mir@example.test',
  }),
  terminationDismissed: resolvedRequest('requestdone0002', {
    type: 'MEMBERSHIP_TERMINATION',
    status: 'DISMISSED',
    name: 'Oriol Sala',
    email: 'oriol.sala@example.test',
    resolutionNote: 'Ha canviat d’idea.',
  }),
  messageAnswered: resolvedRequest('requestdone0003', {
    type: 'CONTACT',
    name: 'Anna Prat',
    email: 'anna.prat@example.test',
    message: 'Accepteu targeta?',
    reply: 'Sí, i també efectiu.',
    repliedAt: daysFromNow(-28),
  }),
  messageDismissed: resolvedRequest('requestdone0004', {
    type: 'CONTACT',
    status: 'DISMISSED',
    name: 'Publicitat',
    email: 'ofertes@example.test',
    message: 'Oferta exclusiva per a la vostra entitat.',
  }),
};

/** An order of the member still on its way, which a request of theirs counts. */
const ORDER_IN_FLIGHT: PocketBaseRecord = {
  ...base('orders', 'orderpending001'),
  tenant: TENANT.id,
  user: MEMBER.id,
  status: 'PENDING',
};

/** Collection name → the records a list call can return. */
export const RECORDS: Record<string, PocketBaseRecord[]> = {
  tenants: [TENANT],
  tenant_addresses: [PICKUP_POINT],
  product_categories: [CATEGORY],
  product_categories_stats: [CATEGORY_STATS],
  products: PRODUCTS,
  users: [MEMBER, ADMIN],
  user_addresses: [MEMBER_ADDRESS],
  member_allowlist: ALLOWLIST,
  tenant_requests: Object.values(REQUESTS),
  orders: [ORDER_IN_FLIGHT],
};

export type { PocketBaseRecord };
