import { TestBed } from '@angular/core/testing';
import { TrackerExpense } from '@plastik/tracker/entities';
import { TrackerTagValue } from '@plastik/tracker/form-fields/ui';

import { createExpense, createTag, ExpenseStores, provideStores } from './expense-sheet-driver';
import {
  draftOf,
  newDraft,
  tagValuesOf,
  TrackerExpenseDraft,
  TrackerExpenseReadyModel,
  withPendingTags,
} from './tracker-expense-draft';
import { TrackerExpenseWriterService, TrackerSavedExpense } from './tracker-expense-writer.service';

const DAY = new Date(2026, 11, 28);
const CINEMA: TrackerTagValue = { name: 'cinema', color: 'blue', icon: 'movie' };
const FOOD: TrackerTagValue = { id: 'menjar', name: 'menjar', color: '', icon: '' };

const modelOf = (
  draft: TrackerExpenseDraft,
  changes: Partial<TrackerExpenseReadyModel> = {}
): TrackerExpenseReadyModel => ({ ...draft.model, amountCents: 1250, date: DAY, ...changes });

describe('TrackerExpenseWriterService', () => {
  let stores: ExpenseStores;
  let writer: TrackerExpenseWriterService;

  beforeEach(() => {
    stores = provideStores([
      createTag('menjar'),
      createTag('vell', { archived: true }),
      createTag('buida'),
    ]);
    writer = TestBed.inject(TrackerExpenseWriterService);
  });

  const editOf = (source: TrackerExpense): TrackerExpenseDraft =>
    withPendingTags(draftOf(source), tagValuesOf(source.tags, stores.tags.tags()) ?? []);
  const saved = async (
    draft: TrackerExpenseDraft,
    model: TrackerExpenseReadyModel
  ): Promise<TrackerSavedExpense> => {
    const outcome = await writer.save(draft, model);

    if (!outcome.saved) throw new Error('It was not saved');

    return outcome.saved;
  };

  it('saves an expense with only an amount, a date and a tag', async () => {
    const draft = newDraft(DAY);

    await writer.save(draft, modelOf(draft, { tags: [FOOD] }));

    expect(stores.expenses.create).toHaveBeenCalledExactlyOnceWith({
      amountCents: 1250,
      date: '2026-12-28',
      tags: ['menjar'],
      vatLines: null,
      name: '',
      merchant: '',
      paymentMethod: '',
      note: '',
      importBatch: '',
      deletedAt: '',
    });
    expect(stores.tags.obtain).not.toHaveBeenCalled();
    expect(stores.tags.load).toHaveBeenCalled();
  });

  it('writes a new tag before the expense that has it', async () => {
    const draft = newDraft(DAY);
    const { written } = await saved(draft, modelOf(draft, { tags: [FOOD, CINEMA] }));

    expect(stores.tags.obtain).toHaveBeenCalledExactlyOnceWith('cinema', {
      color: 'blue',
      icon: 'movie',
    });
    expect(stores.expenses.create.mock.calls[0][0].tags).toEqual(['menjar', 'id-cinema']);
    expect(written.map(({ tag }) => tag.id)).toEqual(['id-cinema']);
  });

  describe('when the expense fails after its tag was created', () => {
    let draft: TrackerExpenseDraft;

    beforeEach(async () => {
      stores.expenses.create.mockResolvedValueOnce(null);

      const outcome = await writer.save(
        newDraft(DAY),
        modelOf(newDraft(DAY), { tags: [FOOD, CINEMA] })
      );

      expect(outcome.saved).toBeNull();
      draft = { ...newDraft(DAY), written: outcome.saved ? [] : outcome.written };
    });

    it('uses the same tag on the next try, and undoing takes it away', async () => {
      const expense = await saved(draft, modelOf(draft, { tags: [FOOD, CINEMA] }));

      expect(stores.tags.tags().filter(({ name }) => name === 'cinema')).toHaveLength(1);
      expect(stores.expenses.create.mock.lastCall?.[0].tags).toEqual(['menjar', 'id-cinema']);

      await writer.undo(expense);

      expect(stores.tags.remove).toHaveBeenCalledExactlyOnceWith('id-cinema');
    });

    it('deletes the tag when it was taken off before the next try', async () => {
      const { written } = await saved(draft, modelOf(draft, { tags: [FOOD] }));

      expect(stores.tags.remove).toHaveBeenCalledExactlyOnceWith('id-cinema');
      expect(written).toEqual([]);
    });
  });

  it('writes no expense when a tag could not be written', async () => {
    stores.tags.obtain.mockResolvedValueOnce(null);

    const outcome = await writer.save(newDraft(DAY), modelOf(newDraft(DAY), { tags: [CINEMA] }));

    expect(outcome).toEqual({ saved: null, written: [] });
    expect(stores.expenses.create).not.toHaveBeenCalled();
  });

  it('writes no expense when somebody else signed in meanwhile', async () => {
    stores.tags.obtain.mockImplementationOnce(async name => {
      stores.session.user.set({ id: 'user2' });

      return { tag: createTag(name), origin: 'created' };
    });

    const outcome = await writer.save(newDraft(DAY), modelOf(newDraft(DAY), { tags: [CINEMA] }));

    expect(outcome.saved).toBeNull();
    expect(stores.expenses.create).not.toHaveBeenCalled();
  });

  describe('editing', () => {
    it('sends only what changed, and leaves an archived tag archived', async () => {
      const draft = editOf(createExpense('dinner', { amountCents: 900, tags: ['vell'] }));

      await writer.save(draft, modelOf(draft));

      expect(stores.expenses.update).toHaveBeenCalledExactlyOnceWith('dinner', {
        amountCents: 1250,
      });
      expect(stores.tags.obtain).not.toHaveBeenCalled();
      expect(stores.tags.tags().find(({ id }) => id === 'vell')?.archived).toBe(true);
    });

    it('sends nothing when nothing changed', async () => {
      const draft = editOf(createExpense('dinner', { amountCents: 1250 }));

      expect((await saved(draft, modelOf(draft))).previous).toEqual({});
      expect(stores.expenses.update).not.toHaveBeenCalled();
    });

    it('undoes by writing back what the changed fields had', async () => {
      const draft = editOf(createExpense('dinner', { amountCents: 900, name: 'Sopar' }));
      const expense = await saved(draft, modelOf(draft, { name: 'Dinar' }));

      expect(await writer.undo(expense)).toBe(true);
      expect(stores.expenses.update).toHaveBeenLastCalledWith('dinner', {
        amountCents: 900,
        name: 'Sopar',
      });
      expect(stores.expenses.remove).not.toHaveBeenCalled();
    });
  });

  describe('undoing a new expense', () => {
    it('deletes it with the tag created for it, and leaves the tags that were there', async () => {
      const draft = newDraft(DAY);
      const existing: TrackerTagValue = { name: 'buida', color: '', icon: '' };
      const expense = await saved(draft, modelOf(draft, { tags: [existing, CINEMA] }));

      expect(await writer.undo(expense)).toBe(true);
      expect(stores.expenses.remove).toHaveBeenCalledExactlyOnceWith(expense.id);
      expect(stores.tags.tags().map(({ id }) => id)).toEqual(['menjar', 'vell', 'buida']);
    });

    it('archives again a tag that it had brought back', async () => {
      const draft = newDraft(DAY);
      const old: TrackerTagValue = { name: 'vell', color: '', icon: '' };
      const expense = await saved(draft, modelOf(draft, { tags: [old] }));

      expect(stores.tags.tags().find(({ id }) => id === 'vell')?.archived).toBe(false);

      await writer.undo(expense);

      expect(stores.tags.tags().find(({ id }) => id === 'vell')?.archived).toBe(true);
      expect(stores.tags.remove).not.toHaveBeenCalled();
    });

    it('keeps the tag when the expense could not be deleted', async () => {
      const draft = newDraft(DAY);
      const expense = await saved(draft, modelOf(draft, { tags: [CINEMA] }));

      stores.expenses.remove.mockResolvedValueOnce(false);

      expect(await writer.undo(expense)).toBe(false);
      expect(stores.tags.remove).not.toHaveBeenCalled();
    });
  });
});
