import { calendarDayOf } from '@plastik/shared/calendar-day';
import { TrackerExpenseInput } from '@plastik/tracker/expenses/data-access';
import {
  TrackerExpense,
  TrackerPaymentMethod,
  TrackerTag,
  TrackerVatLine,
} from '@plastik/tracker/entities';
import { TrackerTagValue } from '@plastik/tracker/form-fields/ui';
import { TrackerObtainedTag } from '@plastik/tracker/tags/data-access';

/** What the form of an expense holds. */
export interface TrackerExpenseModel {
  amountCents: number | null;
  date: Date | null;
  tags: readonly TrackerTagValue[];
  name: string;
  merchant: string;
  vatLines: readonly TrackerVatLine[] | null;
  paymentMethod: TrackerPaymentMethod | '' | null;
  note: string;
}

/** A form that can be saved. */
export type TrackerExpenseReadyModel = TrackerExpenseModel & {
  amountCents: number;
  date: Date;
};

/** What the form writes. The import and the bin are not its business. */
export type TrackerExpenseFields = Omit<TrackerExpenseInput, 'importBatch' | 'deletedAt'>;

/** An expense being written: everything that has to survive a failed save, or a sheet that closes. */
export interface TrackerExpenseDraft {
  readonly kind: 'add' | 'edit' | 'copy';
  /** The expense that is edited or copied. */
  readonly source?: TrackerExpense;
  /** The tags of the source that are not in the form yet, because the tags have not been read. */
  readonly pendingTagIds: readonly string[];
  /** What the form opened with, to know whether something was changed. */
  readonly start: TrackerExpenseModel;
  readonly model: TrackerExpenseModel;
  readonly isRefund: boolean;
  /** The tags written for this expense by a save that then failed. */
  readonly written: readonly TrackerObtainedTag[];
}

/**
 * The first instant of a day, here. `new Date('2026-12-25')` would be the day before in America.
 * @param {string} day The day, as `YYYY-MM-DD`.
 * @returns {Date} The date that the calendar shows.
 */
function dateOf(day: string): Date {
  const [year, month, dayOfMonth] = day.split('-').map(Number);

  return new Date(year, month - 1, dayOfMonth);
}

/**
 * An empty form.
 * @param {Date | null} date Its date.
 * @returns {TrackerExpenseModel} The model.
 */
function emptyModel(date: Date | null): TrackerExpenseModel {
  return {
    amountCents: null,
    date,
    tags: [],
    name: '',
    merchant: '',
    vatLines: null,
    paymentMethod: '',
    note: '',
  };
}

/**
 * What a form holds, as text that can be compared.
 * @param {TrackerExpenseModel} model The model.
 * @returns {string} The same text for two forms that say the same.
 */
function fingerprint(model: TrackerExpenseModel): string {
  return JSON.stringify([
    model.amountCents,
    model.date && calendarDayOf(model.date),
    model.tags.map(tag => tag.id ?? tag.name),
    model.name.trim(),
    model.merchant.trim(),
    vatOf(model.vatLines),
    model.paymentMethod ?? '',
    model.note.trim(),
  ]);
}

/**
 * The VAT as it is stored: null, and not an empty list, when it is not known.
 * @param {ReadonlyArray<TrackerVatLine> | null} lines The lines.
 * @returns {TrackerVatLine[] | null} New lines, with their fields always in the same order.
 */
function vatOf(lines: readonly TrackerVatLine[] | null): TrackerVatLine[] | null {
  return lines?.length
    ? lines.map(({ rate, baseCents, vatCents }) => ({ rate, baseCents, vatCents }))
    : null;
}

/**
 * The draft of a new expense.
 * @param {Date} date Its date.
 * @returns {TrackerExpenseDraft} The draft, with everything else empty.
 */
export function newDraft(date: Date): TrackerExpenseDraft {
  return {
    kind: 'add',
    pendingTagIds: [],
    start: emptyModel(date),
    model: emptyModel(date),
    isRefund: false,
    written: [],
  };
}

/**
 * The draft that edits an expense, or that copies it. A copy has the date of today and not the import
 * of the original: undoing that import must not take the copy with it.
 * @param {TrackerExpense} source The expense.
 * @param {Date} [copyDate] The date of the copy. Without it, the expense itself is edited.
 * @returns {TrackerExpenseDraft} The draft, with its tags still to be put.
 */
export function draftOf(source: TrackerExpense, copyDate?: Date): TrackerExpenseDraft {
  const model: TrackerExpenseModel = {
    amountCents: source.amountCents,
    date: copyDate ?? dateOf(source.date),
    tags: [],
    name: source.name,
    merchant: source.merchant,
    vatLines: vatOf(source.vatLines),
    paymentMethod: source.paymentMethod,
    note: source.note,
  };

  return {
    kind: copyDate ? 'copy' : 'edit',
    source,
    pendingTagIds: source.tags,
    start: model,
    model: { ...model },
    isRefund: source.amountCents < 0,
    written: [],
  };
}

/**
 * Turns the ids of some tags into the value of the field.
 * @param {readonly string[]} ids The ids.
 * @param {readonly TrackerTag[]} tags Every tag, the archived ones too.
 * @returns {TrackerTagValue[] | null} Null when one of them is not there: saving without it would take
 * it off the expense with nobody asking for it.
 */
export function tagValuesOf(
  ids: readonly string[],
  tags: readonly TrackerTag[]
): TrackerTagValue[] | null {
  const found = ids.flatMap(id => tags.find(tag => tag.id === id) ?? []);

  return found.length === ids.length
    ? found.map(({ id, name, color, icon }) => ({ id, name, color, icon }))
    : null;
}

/**
 * Puts in a draft the tags that it was waiting for.
 * @param {TrackerExpenseDraft} draft The draft.
 * @param {readonly TrackerTagValue[]} tags Its tags.
 * @returns {TrackerExpenseDraft} The draft. The tags do not count as a change.
 */
export function withPendingTags(
  draft: TrackerExpenseDraft,
  tags: readonly TrackerTagValue[]
): TrackerExpenseDraft {
  return {
    ...draft,
    pendingTagIds: [],
    start: { ...draft.start, tags },
    model: { ...draft.model, tags },
  };
}

/**
 * Whether closing would lose something somebody wrote. A form with only another date or another way of
 * paying has nothing worth getting back.
 * @param {TrackerExpenseDraft} draft The draft, with what the form holds now.
 * @returns {boolean} True when it has.
 */
export function hasUnsavedWork({ start, model }: TrackerExpenseDraft): boolean {
  const hasContent =
    !!model.amountCents ||
    model.tags.length > 0 ||
    [model.name, model.merchant, model.note].some(text => !!text.trim());

  return hasContent && fingerprint(model) !== fingerprint(start);
}

/**
 * Whether a form has something in «Més detalls».
 * @param {TrackerExpenseDraft} draft The draft.
 * @returns {boolean} True when they have to be in view.
 */
export function hasDetails({ model, isRefund }: TrackerExpenseDraft): boolean {
  return (
    isRefund ||
    !!model.vatLines?.length ||
    [model.name, model.merchant, model.paymentMethod, model.note].some(Boolean)
  );
}

/**
 * Whether a form has what an expense cannot be without. Its tags are looked at apart.
 * @param {TrackerExpenseModel} model The model.
 * @returns {boolean} True when it has an amount and a date.
 */
export function isReadyModel(model: TrackerExpenseModel): model is TrackerExpenseReadyModel {
  return !!model.amountCents && model.date !== null;
}

/**
 * What a form writes.
 * @param {TrackerExpenseReadyModel} model The model.
 * @param {string[]} tags The ids of its tags.
 * @returns {TrackerExpenseFields} The fields of the record.
 */
export function fieldsOf(model: TrackerExpenseReadyModel, tags: string[]): TrackerExpenseFields {
  return {
    amountCents: model.amountCents,
    date: calendarDayOf(model.date),
    tags,
    vatLines: vatOf(model.vatLines),
    name: model.name.trim(),
    merchant: model.merchant.trim(),
    paymentMethod: model.paymentMethod ?? '',
    note: model.note.trim(),
  };
}

/**
 * What a form changes in an expense, and what was there.
 * @param {TrackerExpense} source The expense.
 * @param {TrackerExpenseFields} fields What the form writes.
 * @returns {{ changes: Partial<TrackerExpenseFields>, previous: Partial<TrackerExpenseFields> }} Both
 * with the same fields: only the ones that differ, as the others may have changed in another device.
 */
export function changesOf(
  source: TrackerExpense,
  fields: TrackerExpenseFields
): { changes: Partial<TrackerExpenseFields>; previous: Partial<TrackerExpenseFields> } {
  const before: TrackerExpenseFields = {
    amountCents: source.amountCents,
    date: source.date,
    tags: source.tags,
    vatLines: vatOf(source.vatLines),
    name: source.name,
    merchant: source.merchant,
    paymentMethod: source.paymentMethod,
    note: source.note,
  };
  const changed = (Object.keys(fields) as (keyof TrackerExpenseFields)[]).filter(
    field => JSON.stringify(fields[field]) !== JSON.stringify(before[field])
  );
  const pick = (from: TrackerExpenseFields): Partial<TrackerExpenseFields> =>
    Object.fromEntries(changed.map(field => [field, from[field]]));

  return { changes: pick(fields), previous: pick(before) };
}

/**
 * How a notice names an expense: its concept or, without one, its tags.
 * @param {TrackerExpenseModel} model The model.
 * @returns {string} The name.
 */
export function titleOf(model: TrackerExpenseModel): string {
  return model.name.trim() || model.tags.map(({ name }) => name).join(', ');
}
