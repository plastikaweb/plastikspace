import { createExpense, ExpenseSheetDriver, prepareSheet, TODAY } from './expense-sheet-driver';

const AMOUNT = 'fields.amount.label';
const SAVE = 'expenses.sheet.save';
const AGAIN = 'expenses.sheet.saveAgain';
const CLOSE = 'common.close';
const UNDO = 'common.undo.action';
const GO_ON = 'expenses.notice.goOn';

describe('the sheet of an expense', () => {
  let screen: ExpenseSheetDriver;

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 11, 28, 12) });
    screen = prepareSheet();
  });

  afterEach(async () => {
    screen.editor.close();
    await screen.settle();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  const open = async (): Promise<void> => {
    void screen.editor.add();
    await screen.settle();
  };
  const fill = async (amount = '12,50', tag = 'menjar'): Promise<void> => {
    await screen.type(AMOUNT, amount);
    await screen.addTag(tag);
  };
  const goOffline = (): void => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    window.dispatchEvent(new Event('offline'));
  };

  describe('adding', () => {
    it('has the focus in the amount before the tap ends, so that a phone opens its keyboard', () => {
      void screen.editor.add();

      expect(document.activeElement).toBe(screen.field(AMOUNT));
    });

    it('opens one sheet however many times it is asked', async () => {
      await open();
      await open();

      expect(document.querySelectorAll('tracker-expense-sheet')).toHaveLength(1);
    });

    it('saves with an amount and a tag, on the day of today, and says so', async () => {
      await open();
      await fill();
      await screen.click(SAVE);

      expect(screen.expenses.create).toHaveBeenCalledExactlyOnceWith(
        expect.objectContaining({
          amountCents: 1250,
          date: TODAY,
          tags: ['menjar'],
          merchant: '',
          vatLines: null,
        })
      );
      expect(screen.sheet()).toBeNull();
      expect(screen.hasText('expenses.notice.added')).toBe(true);
    });

    it('says that an expense of a day to come does not count yet', async () => {
      await open();
      await fill();
      await screen.type('expenses.form.date', '30/12/2026');
      await screen.click(SAVE);

      expect(screen.expenses.create.mock.calls[0][0].date).toBe('2026-12-30');
      expect(screen.hasText('expenses.notice.planned')).toBe(true);
    });

    it('takes a tag that was written and not chosen, when there is one with that name', async () => {
      await open();
      await screen.type(AMOUNT, '3');
      await screen.type('fields.tags.label', 'casa');
      await screen.click(SAVE);

      expect(screen.expenses.create.mock.calls[0][0].tags).toEqual(['casa']);
    });

    it('saves a refund as a negative amount', async () => {
      await open();
      await fill();
      await screen.click('expenses.sheet.details');
      await screen.click('expenses.form.kind.refund');
      await screen.click(SAVE);

      expect(screen.expenses.create.mock.calls[0][0].amountCents).toBe(-1250);
    });

    it('undoes it from the notice, with the tag that was created for it', async () => {
      await open();
      await fill('5', 'cinema');
      await screen.click(SAVE);
      await screen.click(UNDO);

      expect(screen.expenses.remove).toHaveBeenCalledExactlyOnceWith('new1');
      expect(screen.tags.remove).toHaveBeenCalledExactlyOnceWith('id-cinema');
    });

    it('says that it could not undo it', async () => {
      screen.expenses.remove.mockResolvedValueOnce(false);
      await open();
      await fill();
      await screen.click(SAVE);
      await screen.click(UNDO);

      expect(screen.hasText('expenses.notice.undoFailed')).toBe(true);
    });
  });

  describe('with something missing', () => {
    it.each([SAVE, AGAIN])('shows it and goes to the amount, with «%s»', async button => {
      await open();
      screen.button(CLOSE).focus();
      await screen.click(button);

      expect(screen.errors()).toHaveLength(2);
      expect(document.activeElement).toBe(screen.field(AMOUNT));
      expect(screen.expenses.create).not.toHaveBeenCalled();
    });

    // The second one is what a year of two figures would become, and any before 1900.
    it.each(['31/02/2026', '31/12/1899'])('goes to the date when it is %s', async date => {
      await open();
      await fill();
      await screen.type('expenses.form.date', date);
      await screen.click(SAVE);

      expect(screen.errors()).toEqual(['expenses.form.error.dateInvalid']);
      expect(document.activeElement).toBe(screen.field('expenses.form.date'));
    });
  });

  describe('saving and adding another', () => {
    it('empties the form with no errors, keeps the date and goes back to the amount', async () => {
      await open();
      await fill();
      await screen.type('expenses.form.date', '03/12/2026');
      await screen.click('expenses.sheet.details');
      await screen.type('expenses.form.name', 'Sopar');
      await screen.click('expenses.form.kind.refund');

      const tagsField = screen.field('fields.tags.label');

      await screen.click(AGAIN);

      expect(screen.errors()).toEqual([]);
      expect(screen.field(AMOUNT).value).toBe('');
      expect(screen.field('expenses.form.name').value).toBe('');
      expect(screen.field('expenses.form.date').value).toBe('03/12/2026');
      expect(screen.chosenTags()).toEqual([]);
      expect(screen.hasText('expenses.sheet.lastSaved')).toBe(true);
      expect(document.activeElement).toBe(screen.field(AMOUNT));
      // The same field, though the tags are read again: a new one would lose what a quick hand has written.
      expect(screen.field('fields.tags.label')).toBe(tagsField);

      await fill('4', 'casa');
      await screen.click(SAVE);

      expect(screen.expenses.create.mock.lastCall?.[0]).toMatchObject({
        amountCents: 400,
        date: '2026-12-03',
        tags: ['casa'],
        name: '',
      });
    });

    it('offers back the second one when it is closed half written, and not to undo the first', async () => {
      await open();
      await fill();
      await screen.click(AGAIN);
      await screen.type(AMOUNT, '9');
      await screen.click(CLOSE);

      expect(screen.hasText('expenses.notice.addDiscarded')).toBe(true);

      await screen.click(GO_ON);

      expect(screen.field(AMOUNT).value).toContain('9');
    });

    it('says that the one of a day to come does not count yet', async () => {
      await open();
      await fill();
      await screen.type('expenses.form.date', '30/12/2026');
      await screen.click(AGAIN);

      expect(screen.hasText('expenses.sheet.lastPlanned')).toBe(true);
    });

    it('leaves no notice when the empty sheet is closed', async () => {
      await open();
      await fill();
      await screen.click(AGAIN);
      await screen.click(CLOSE);

      expect(screen.sheet()).toBeNull();
      expect(screen.hasText('expenses.notice')).toBe(false);
    });
  });

  describe('when it cannot be saved', () => {
    it('keeps what was written and does not create its tag twice', async () => {
      screen.expenses.create.mockResolvedValueOnce(null);
      await open();
      await fill('5', 'cinema');
      await screen.click(SAVE);

      expect(screen.hasText('expenses.sheet.error.failed')).toBe(true);
      expect(screen.field(AMOUNT).value).toContain('5');

      await screen.click(SAVE);

      expect(screen.sheet()).toBeNull();
      expect(screen.tags.tags().filter(({ name }) => name === 'cinema')).toHaveLength(1);
    });

    it('deletes the tag it had created once the sheet is given up', async () => {
      screen.expenses.create.mockResolvedValueOnce(null);
      await open();
      await fill('5', 'cinema');
      await screen.click(SAVE);
      await screen.click(CLOSE);

      expect(screen.tags.remove).not.toHaveBeenCalled();

      screen.editor.close();
      await screen.settle();

      expect(screen.tags.remove).toHaveBeenCalledExactlyOnceWith('id-cinema');
    });

    it('says so and does not try without a connection, and saves when it is back', async () => {
      await open();
      await fill();
      goOffline();
      await screen.click(SAVE);

      expect(screen.hasText('expenses.sheet.offline')).toBe(true);
      expect(screen.hasText('expenses.sheet.error.offline')).toBe(true);
      expect(screen.expenses.create).not.toHaveBeenCalled();

      vi.restoreAllMocks();
      window.dispatchEvent(new Event('online'));
      await screen.settle();
      await screen.click(SAVE);

      expect(screen.expenses.create).toHaveBeenCalledOnce();
    });

    it('locks the fields while it saves, and gives the focus back when it fails', async () => {
      let answer: (expense: null) => void = () => undefined;

      screen.expenses.create.mockReturnValueOnce(new Promise(resolve => (answer = resolve)));
      await open();
      await fill();
      screen.field(AMOUNT).focus();
      await screen.click(SAVE);

      expect(screen.field(AMOUNT).closest('[inert]')).not.toBeNull();

      // A browser takes the focus out of what is inert, and jsdom does not.
      screen.field(AMOUNT).blur();
      answer(null);
      await screen.settle();

      expect(screen.field(AMOUNT).closest('[inert]')).toBeNull();
      expect(document.activeElement).toBe(screen.field(AMOUNT));
    });

    it('saves once when the button is pressed twice, and does not close meanwhile', async () => {
      let answer: (expense: ReturnType<typeof createExpense>) => void = () => undefined;

      screen.expenses.create.mockReturnValueOnce(new Promise(resolve => (answer = resolve)));
      await open();
      await fill();
      await screen.click(SAVE);
      await screen.click(SAVE);
      await screen.click(CLOSE);

      expect(screen.sheet()).not.toBeNull();
      expect(screen.expenses.create).toHaveBeenCalledOnce();

      answer(createExpense('late'));
      await screen.settle();

      expect(screen.sheet()).toBeNull();
      expect(screen.hasText('expenses.notice.added')).toBe(true);
    });
  });

  describe('closing it half written', () => {
    it('offers to go on, and opens it as it was', async () => {
      await open();
      await fill('7,20', 'cinema');
      await screen.click(CLOSE);

      expect(screen.hasText('expenses.notice.addDiscarded')).toBe(true);
      expect(screen.hasText('expenses.notice.goOnShortcut')).toBe(true);
      expect(screen.hasText('common.undo')).toBe(false);
      expect(screen.tags.obtain).not.toHaveBeenCalled();

      await screen.click(GO_ON);

      expect(screen.field(AMOUNT).value).toContain('7,20');
      expect(screen.chosenTags()[0]).toContain('cinema');
    });

    it('stays open when the touch falls outside, unless it has nothing written', async () => {
      const touchOutside = async (): Promise<void> => {
        document.querySelector<HTMLElement>('.cdk-overlay-backdrop')?.click();
        await screen.settle();
      };

      await open();
      await screen.type(AMOUNT, '7');
      await touchOutside();

      expect(screen.sheet()).not.toBeNull();

      await screen.type(AMOUNT, '');
      await touchOutside();

      expect(screen.sheet()).toBeNull();
      expect(screen.hasText('expenses.notice')).toBe(false);
    });

    it('goes away with its notice when the session ends', async () => {
      await open();
      await fill();
      screen.session.user.set(null);
      await screen.settle();

      expect(screen.sheet()).toBeNull();
      expect(screen.hasText('expenses.notice')).toBe(false);
    });
  });

  describe('editing', () => {
    const dinner = createExpense('dinner', {
      amountCents: 1240,
      date: '2026-11-03',
      name: 'Sopar',
      tags: ['menjar'],
    });

    it('opens with what the expense has, its details in view', async () => {
      void screen.editor.edit(dinner);
      await screen.settle();

      expect(screen.field(AMOUNT).value).toContain('12,40');
      expect(screen.field('expenses.form.date').value).toBe('03/11/2026');
      expect(screen.chosenTags()[0]).toContain('menjar');
      expect(screen.button('expenses.sheet.details').getAttribute('aria-expanded')).toBe('true');
      expect(() => screen.button(AGAIN)).toThrow();
    });

    it('writes the change and undoes it', async () => {
      void screen.editor.edit(dinner);
      await screen.settle();
      await screen.type(AMOUNT, '13');
      await screen.click(SAVE);

      expect(screen.expenses.update).toHaveBeenCalledExactlyOnceWith('dinner', {
        amountCents: 1300,
      });
      expect(screen.hasText('expenses.notice.edited')).toBe(true);

      await screen.click(UNDO);

      expect(screen.expenses.update).toHaveBeenLastCalledWith('dinner', { amountCents: 1240 });
    });

    it('says nothing when nothing changed', async () => {
      void screen.editor.edit(dinner);
      await screen.settle();
      await screen.click(SAVE);

      expect(screen.sheet()).toBeNull();
      expect(screen.expenses.update).not.toHaveBeenCalled();
      expect(screen.hasText('expenses.notice')).toBe(false);
    });
  });

  it('copies an expense to the day of today, out of the import of the original', async () => {
    void screen.editor.duplicate(
      createExpense('gym', {
        date: '2026-10-01',
        name: 'Quota',
        importBatch: 'batch1',
        paymentMethod: 'card',
      })
    );
    await screen.settle();

    expect(screen.hasText('expenses.sheet.copyOf')).toBe(true);

    await screen.click(SAVE);

    expect(screen.expenses.create).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        date: TODAY,
        name: 'Quota',
        paymentMethod: 'card',
        importBatch: '',
        deletedAt: '',
      })
    );
  });
});
