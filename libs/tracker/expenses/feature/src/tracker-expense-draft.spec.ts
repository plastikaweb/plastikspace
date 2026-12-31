import { TrackerExpense, TrackerTag } from '@plastik/tracker/entities';

import {
  changesOf,
  draftOf,
  fieldsOf,
  hasDetails,
  hasUnsavedWork,
  isReadyModel,
  newDraft,
  tagValuesOf,
  TrackerExpenseReadyModel,
  titleOf,
  withPendingTags,
} from './tracker-expense-draft';
import { createExpense, createTag } from './expense-sheet-driver';

const TODAY = new Date(2026, 11, 28);
const FOOD = createTag('menjar');
const FOOD_VALUE = { id: 'menjar', name: 'menjar', color: '', icon: '' };

const expense = (changes: Partial<TrackerExpense> = {}): TrackerExpense =>
  createExpense('dinner', {
    amountCents: 1240,
    date: '2026-11-03',
    tags: ['menjar'],
    name: 'Sopar',
    importBatch: 'batch1',
    ...changes,
  });

describe('the draft of an expense', () => {
  it('starts a new one empty, on the given date', () => {
    const draft = newDraft(TODAY);

    expect(draft.model).toEqual({
      amountCents: null,
      date: TODAY,
      tags: [],
      name: '',
      merchant: '',
      vatLines: null,
      paymentMethod: '',
      note: '',
    });
    expect(hasUnsavedWork(draft)).toBe(false);
    expect(hasDetails(draft)).toBe(false);
  });

  it('edits an expense from the first instant of its own day, here', () => {
    const { kind, model, pendingTagIds } = draftOf(expense());

    expect(kind).toBe('edit');
    // Read as text it would be the midnight of Greenwich, so only a computer in UTC could not tell.
    expect(model.date).toEqual(new Date(2026, 10, 3));
    expect(pendingTagIds).toEqual(['menjar']);
  });

  it('copies an expense with the date given and no import', () => {
    const draft = draftOf(expense(), TODAY);
    const model = { ...draft.model, tags: [FOOD_VALUE] } as TrackerExpenseReadyModel;

    expect(draft.kind).toBe('copy');
    expect(fieldsOf(model, ['menjar'])).toEqual({
      amountCents: 1240,
      date: '2026-12-28',
      tags: ['menjar'],
      vatLines: null,
      name: 'Sopar',
      merchant: '',
      paymentMethod: '',
      note: '',
    });
  });

  it('opens a refund as one', () => {
    const draft = draftOf(expense({ amountCents: -500, name: '' }));

    expect(draft.isRefund).toBe(true);
    expect(hasDetails(draft)).toBe(true);
  });

  it('turns the ids into tags, the archived ones too, and never leaves one out in silence', () => {
    const tags: TrackerTag[] = [FOOD, createTag('gimnas', { archived: true })];

    expect(tagValuesOf(['gimnas', 'menjar'], tags)?.map(({ id }) => id)).toEqual([
      'gimnas',
      'menjar',
    ]);
    expect(tagValuesOf(['menjar', 'unknown'], tags)).toBeNull();
  });

  it('does not take for a change the tags that arrive late', () => {
    const draft = withPendingTags(draftOf(expense()), [FOOD_VALUE]);

    expect(draft.pendingTagIds).toEqual([]);
    expect(hasUnsavedWork(draft)).toBe(false);
  });

  it('has work to lose when something was written, and not for a date alone', () => {
    const draft = newDraft(TODAY);

    expect(hasUnsavedWork({ ...draft, model: { ...draft.model, name: 'Pa' } })).toBe(true);
    expect(hasUnsavedWork({ ...draft, model: { ...draft.model, name: '  ' } })).toBe(false);
    expect(
      hasUnsavedWork({ ...draft, model: { ...draft.model, date: new Date(2026, 11, 1) } })
    ).toBe(false);
  });

  it('is ready with an amount other than zero and a date', () => {
    const { model } = draftOf(expense());

    expect(isReadyModel(model)).toBe(true);
    expect(isReadyModel({ ...model, amountCents: 0 })).toBe(false);
    expect(isReadyModel({ ...model, date: null })).toBe(false);
  });

  it('writes the texts trimmed, no payment as empty and no VAT as null', () => {
    const model: TrackerExpenseReadyModel = {
      amountCents: 100,
      date: TODAY,
      tags: [],
      name: ' Pa ',
      merchant: ' Forn ',
      vatLines: [],
      paymentMethod: null,
      note: ' ',
    };

    expect(fieldsOf(model, ['menjar'])).toMatchObject({
      name: 'Pa',
      merchant: 'Forn',
      vatLines: null,
      paymentMethod: '',
      note: '',
    });
  });

  it('changes only what differs, and remembers what was there', () => {
    const source = expense({ vatLines: [] });
    const model = { ...draftOf(source).model, name: 'Dinar', amountCents: 900 };

    expect(changesOf(source, fieldsOf(model as TrackerExpenseReadyModel, ['menjar']))).toEqual({
      changes: { name: 'Dinar', amountCents: 900 },
      previous: { name: 'Sopar', amountCents: 1240 },
    });
  });

  it('compares the VAT by what it says, and not by the order of its fields', () => {
    const source = expense({ vatLines: [{ vatCents: 215, baseCents: 1025, rate: 2100 }] });
    const model = draftOf(source).model as TrackerExpenseReadyModel;
    const other = [{ rate: 1000, baseCents: 1127, vatCents: 113 }];

    expect(model.vatLines).toEqual(source.vatLines);
    expect(changesOf(source, fieldsOf(model, ['menjar']))).toEqual({ changes: {}, previous: {} });
    expect(changesOf(source, fieldsOf({ ...model, vatLines: other }, ['menjar']))).toEqual({
      changes: { vatLines: other },
      previous: { vatLines: source.vatLines },
    });
  });

  it('names an expense by its concept or, without one, by its tags', () => {
    const { model } = withPendingTags(draftOf(expense()), [FOOD_VALUE]);

    expect(titleOf(model)).toBe('Sopar');
    expect(titleOf({ ...model, name: ' ' })).toBe('menjar');
  });
});
