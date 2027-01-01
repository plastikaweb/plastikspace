import {
  TRACKER_TAG_COLORS,
  TRACKER_TAG_ICONS,
  type TrackerExpense,
  type TrackerMonthTagTotal,
  type TrackerTag,
} from '@plastik/tracker/entities';

/** A record as PocketBase sends it, with its dates in text. */
export type Sent<T> = Omit<T, 'created' | 'updated'> & { created: string; updated: string };

/** Who signs in. Invented, as every record here: the repo is public. */
export const USER = {
  id: 'userfixture0001',
  collectionId: 'users',
  collectionName: 'users',
  email: 'ana@exemple.cat',
};

/** The token of a link of the recovery email that still works. */
export const RESET_LINK = 'enllac-bo';

/** One for each color: the avatar and the chip of a tag paint with it. */
const NAMES = [
  'menjar',
  'llum',
  'aigua',
  'lloguer',
  'transport públic',
  'gimnàs',
  'regals',
  'llibres',
  'farmàcia',
  'cafè',
  'viatges',
  'roba',
];

const createTag = (index: number, changes: Partial<Sent<TrackerTag>>): Sent<TrackerTag> => ({
  id: `tagfixture${String(index).padStart(5, '0')}`,
  collectionId: 'tags',
  collectionName: 'tags',
  created: '2026-01-01 00:00:00.000Z',
  updated: '2026-01-01 00:00:00.000Z',
  owner: USER.id,
  name: '',
  color: '',
  icon: '',
  archived: false,
  ...changes,
});

const COLORED = TRACKER_TAG_COLORS.map((color, index) =>
  createTag(index, { name: NAMES[index], color, icon: TRACKER_TAG_ICONS[index] })
);

/** A tag that some expenses have. */
export const USED_TAG = COLORED[0];

/** A tag with no color, no icon and no expenses, with the longest name a tag can have. */
export const UNUSED_TAG = createTag(20, { name: 'subscripcions a revistes noves' });

export const ARCHIVED_TAG = createTag(21, { name: 'guarderia', color: 'cel', archived: true });

export const TAGS = [...COLORED, UNUSED_TAG, ARCHIVED_TAG];

/** How many expenses each tag had in a month: what `monthly_tag_totals` adds up. */
export const TAG_TOTALS: Pick<TrackerMonthTagTotal, 'tag' | 'count'>[] = [
  ...COLORED.map(({ id }, index) => ({ tag: id, count: index + 1 })),
  { tag: ARCHIVED_TAG.id, count: 3 },
];

/** The day of the tests with expenses: the ones after it are planned. */
export const TODAY = '2026-12-16';

const createExpense = (index: number, changes: Partial<Sent<TrackerExpense>>) =>
  ({
    id: `expfixture${String(index).padStart(5, '0')}`,
    collectionId: 'expenses',
    collectionName: 'expenses',
    created: '2026-12-01 00:00:00.000Z',
    updated: '2026-12-01 00:00:00.000Z',
    owner: USER.id,
    date: TODAY,
    amountCents: 1240,
    tags: [USED_TAG.id],
    vatLines: null,
    name: '',
    merchant: '',
    paymentMethod: '',
    note: '',
    importBatch: '',
    deletedAt: '',
    ...changes,
  }) satisfies Sent<TrackerExpense>;

/** An expense with all that one can have: two rates of VAT, and a part with none. */
export const FULL_EXPENSE = createExpense(0, {
  amountCents: 123456,
  tags: COLORED.slice(0, 5).map(({ id }) => id),
  vatLines: [
    { rate: 2100, baseCents: 50000, vatCents: 10500 },
    { rate: 1000, baseCents: 30000, vatCents: 3000 },
  ],
  name: 'Compra grossa de tot el mes per a casa',
  merchant: 'Mercat del barri',
  paymentMethod: 'direct_debit',
  note: 'Pagada a mitges.\nFalta guardar el tiquet.',
});

export const REFUND = createExpense(1, {
  date: '2026-12-15',
  amountCents: -3990,
  vatLines: [{ rate: 2100, baseCents: -3298, vatCents: -692 }],
  name: 'Sabates',
});

export const PLANNED_EXPENSE = createExpense(2, { date: '2026-12-28', name: 'Assegurança' });

/** A month with each kind of row, the latest first. */
export const EXPENSES = [
  PLANNED_EXPENSE,
  createExpense(3, { date: '2026-12-20', tags: [COLORED[3].id, COLORED[4].id] }),
  FULL_EXPENSE,
  // With no concept, its tags name it.
  createExpense(4, { tags: [UNUSED_TAG.id, ARCHIVED_TAG.id], merchant: 'Quiosc' }),
  REFUND,
  // The icon of each tag, on its color.
  ...COLORED.map(({ id, name }, index) =>
    createExpense(5 + index, { date: '2026-12-10', name: `Despesa de ${name}`, tags: [id] })
  ),
];

/** What is in the bin, the last one deleted first. The last one is on its last day. */
export const BINNED = [
  createExpense(20, { name: 'Entrades del teatre', deletedAt: TODAY }),
  // With no concept, its tags name it.
  createExpense(21, { tags: [UNUSED_TAG.id, ARCHIVED_TAG.id], deletedAt: '2026-12-11' }),
  createExpense(22, {
    date: '2026-11-14',
    amountCents: 123456,
    tags: COLORED.slice(0, 5).map(({ id }) => id),
    name: 'Reparació de la caldera i revisió de tots els radiadors',
    deletedAt: '2026-11-16',
  }),
];
