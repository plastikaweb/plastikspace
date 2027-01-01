import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { BasePocketBaseEntityNameless } from '@plastik/core/entities';

import { TRACKER_PAYMENT_METHODS, TrackerExpense } from './tracker-expense';
import { TrackerMonthTagTotal, TrackerMonthTotal } from './tracker-month-total';
import { TRACKER_URLS } from './tracker-routes';
import { TrackerTag } from './tracker-tag';

const SCHEMA = 'apps/tracker-pocketbase/pocketbase/pb_schema.json';

/** The fields every PocketBase record gets from its base type. */
const BASE_FIELDS = ['id', 'created', 'updated'];

/** One entry per field a type adds to the base: the compiler asks for all of them and no other. */
type OwnFields<T> = Record<Exclude<keyof T, keyof BasePocketBaseEntityNameless>, true>;

const EXPENSE: OwnFields<TrackerExpense> = {
  owner: true,
  date: true,
  amountCents: true,
  tags: true,
  vatLines: true,
  name: true,
  merchant: true,
  paymentMethod: true,
  note: true,
  importBatch: true,
  deletedAt: true,
};

const TAG: OwnFields<TrackerTag> = {
  owner: true,
  name: true,
  color: true,
  icon: true,
  archived: true,
};

const MONTH_TOTAL: OwnFields<TrackerMonthTotal> = {
  owner: true,
  month: true,
  totalCents: true,
  count: true,
};

const MONTH_TAG_TOTAL: OwnFields<TrackerMonthTagTotal> = { ...MONTH_TOTAL, tag: true };

interface SchemaField {
  readonly name: string;
  readonly values?: string[];
}

interface SchemaCollection {
  readonly name: string;
  readonly fields: SchemaField[];
  readonly resetPasswordTemplate?: { readonly body: string };
}

/**
 * Reads a collection from the schema of the tracker's PocketBase.
 * @param {string} collectionName The name of the collection.
 * @returns {SchemaCollection | undefined} The collection, when the schema has it.
 */
function schemaCollection(collectionName: string): SchemaCollection | undefined {
  let dir = process.cwd();

  while (!existsSync(join(dir, SCHEMA)) && dirname(dir) !== dir) dir = dirname(dir);

  const collections = JSON.parse(readFileSync(join(dir, SCHEMA), 'utf8')) as SchemaCollection[];

  return collections.find(({ name }) => name === collectionName);
}

const schemaFields = (collectionName: string) => schemaCollection(collectionName)?.fields ?? [];

describe('the types against the schema of the tracker', () => {
  it.each([
    ['expenses', EXPENSE],
    ['tags', TAG],
    ['monthly_totals', MONTH_TOTAL],
    ['monthly_tag_totals', MONTH_TAG_TOTAL],
  ])('has the fields of «%s»', (collectionName, ownFields) => {
    const names = schemaFields(collectionName)
      .map(field => field.name)
      .filter(name => !BASE_FIELDS.includes(name));

    expect(Object.keys(ownFields).sort()).toEqual(names.sort());
  });

  it('has the payment methods of the collection', () => {
    const paymentMethod = schemaFields('expenses').find(({ name }) => name === 'paymentMethod');

    expect(paymentMethod?.values).toEqual([...TRACKER_PAYMENT_METHODS]);
  });

  it('links the email of a new password to its screen', () => {
    const body = schemaCollection('users')?.resetPasswordTemplate?.body;
    const links = body?.match(/(?<=href=")[^"]+/g);

    expect(links).toEqual([`{APP_URL}${TRACKER_URLS.resetPassword}?token={TOKEN}`]);
  });
});
