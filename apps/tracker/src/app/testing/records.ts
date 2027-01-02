import { TrackerExpense, TrackerTag } from '@plastik/tracker/entities';

/** The day of the tests, a Monday. */
export const TODAY = '2026-12-28';

/** What PocketBase gives to every record. */
const SYSTEM_FIELDS = {
  created: new Date('2026-01-01'),
  updated: new Date('2026-01-01'),
  owner: 'user1',
};

/**
 * A tag with invented values.
 * @param {string} name Its name, which is also its id.
 * @param {Partial<TrackerTag>} changes What it has different.
 * @returns {TrackerTag} The tag.
 */
export function createTag(name: string, changes: Partial<TrackerTag> = {}): TrackerTag {
  return {
    ...SYSTEM_FIELDS,
    id: name,
    collectionId: 'tags',
    collectionName: 'tags',
    name,
    color: '',
    icon: '',
    archived: false,
    ...changes,
  };
}

/**
 * An expense with invented values and nothing optional but its concept, which is its id.
 * @param {string} id Its id.
 * @param {Partial<TrackerExpense>} changes What it has different.
 * @returns {TrackerExpense} The expense.
 */
export function createExpense(id: string, changes: Partial<TrackerExpense> = {}): TrackerExpense {
  return {
    ...SYSTEM_FIELDS,
    id,
    collectionId: 'expenses',
    collectionName: 'expenses',
    date: TODAY,
    amountCents: 1000,
    tags: ['menjar'],
    vatLines: null,
    name: id,
    merchant: '',
    paymentMethod: '',
    note: '',
    importBatch: '',
    deletedAt: '',
    ...changes,
  };
}
