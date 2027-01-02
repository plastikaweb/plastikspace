import { TRACKER_URLS } from '@plastik/tracker/entities';
import { axe } from 'vitest-axe';

import { createExpense, TODAY } from '../testing/records';
import { ExpensesScreenDriver, openExpensesScreen } from './expenses-screen-driver';

const EDIT = 'expenses.detail.edit';
const DUPLICATE = 'expenses.detail.duplicate';
const DELETE = 'expenses.detail.delete';
const CLOSE = 'common.close';
const UNDO = 'common.undo.action';
const DELETED = 'expenses.notice.deleted';

const GIFT = createExpense('gift', { date: '2026-12-30' });
const LUNCH = createExpense('lunch', { date: '2026-12-28' });
const BREAD = createExpense('bread', { date: '2026-12-27' });
const RENT = createExpense('rent', { date: '2026-12-01' });

describe('what is done with an expense of the list', () => {
  let screen: ExpensesScreenDriver;

  const open = async (...expenses: ReturnType<typeof createExpense>[]): Promise<void> => {
    screen = await openExpensesScreen({ expenses });
  };
  const focused = (): string | undefined =>
    (document.activeElement as HTMLElement | null)?.dataset['expenseId'];
  // The browser moves on its own time, and taking an entry out is a second move.
  const rest = async (): Promise<void> => {
    await new Promise(resolve => setTimeout(resolve, 40));
    await screen.settle();
  };

  // One click of the mouse. The second one of a double click lands on whatever is there by then.
  const press = async (target: Element, count: 1 | 2, at: number): Promise<void> => {
    target.dispatchEvent(
      new MouseEvent('click', {
        bubbles: true,
        cancelable: true,
        detail: count,
        clientX: at,
        clientY: at,
      })
    );
    await screen.settle();
  };

  afterEach(async () => {
    // What a test left open would stay for the next one.
    screen.session.user.set(null);
    await rest();
  });

  describe('the detail', () => {
    it('opens once, with the focus in its title, and gives it back to the row', async () => {
      await open(LUNCH, BREAD);
      screen.row('bread').click();
      screen.row('bread').click();
      await screen.settle();

      expect(document.querySelectorAll('tracker-expense-detail')).toHaveLength(1);
      expect(document.activeElement).toBe(screen.detail()?.querySelector('h2'));
      expect(
        await axe(document.querySelector('mat-dialog-container') as Element)
      ).toHaveNoViolations();

      await screen.click(CLOSE);

      expect(screen.detail()).toBeNull();
      expect(focused()).toBe('bread');
    });

    it('stays open after a double click on the row', async () => {
      await open(LUNCH);
      await press(screen.row('lunch'), 1, 10);
      await press(document.querySelector('.cdk-overlay-backdrop') as Element, 2, 10);

      expect(screen.detail()).not.toBeNull();
    });

    it('stays closed after a double click on its button', async () => {
      await open(LUNCH);
      // Away from the clicks of the test before, which still counts the time of a double click.
      await press(screen.row('lunch'), 1, 200);
      await press(screen.button(CLOSE), 1, 100);

      expect(screen.detail()).toBeNull();

      await press(screen.row('lunch'), 2, 100);

      expect(screen.detail()).toBeNull();
    });

    it('takes away the notice of a deletion, which would change what it shows', async () => {
      await open(LUNCH, BREAD);
      await screen.choose('bread', DELETE);

      expect(screen.hasText(DELETED)).toBe(true);

      await screen.click(screen.row('lunch'));

      expect(screen.detail()).not.toBeNull();
      expect(screen.hasText(DELETED)).toBe(false);
    });

    it('closes with the back button, and the list stays', async () => {
      await open(LUNCH);
      await screen.click(screen.row('lunch'));
      window.history.back();
      await rest();

      expect(screen.detail()).toBeNull();
      expect(screen.rows()).toEqual(['lunch']);
      expect(focused()).toBe('lunch');
    });

    it('closes when the screen goes', async () => {
      await open(LUNCH);
      await screen.click(screen.row('lunch'));
      await screen.router.navigateByUrl(TRACKER_URLS.more);
      await rest();

      expect(screen.detail()).toBeNull();
      expect(screen.router.url).toBe(TRACKER_URLS.more);
    });

    it('edits the expense as it is now, and opens the sheet from its row', async () => {
      await open(LUNCH);
      await screen.click(screen.row('lunch'));
      await screen.expenses.update('lunch', { amountCents: 777 });

      let opener: string | undefined;

      screen.loader.edit.mockImplementation(async () => {
        opener = focused();

        return undefined;
      });
      await screen.click(EDIT);

      expect(screen.loader.edit).toHaveBeenCalledExactlyOnceWith(
        expect.objectContaining({ id: 'lunch', amountCents: 777 })
      );
      expect(opener).toBe('lunch');
    });

    it('copies the expense', async () => {
      await open(LUNCH);
      await screen.choose('lunch', DUPLICATE);

      expect(screen.loader.duplicate).toHaveBeenCalledExactlyOnceWith(LUNCH);
    });

    it('leaves its place to the sheet, which the back button closes', async () => {
      screen = await openExpensesScreen({ expenses: [LUNCH], hasRealLoader: true });
      await screen.choose('lunch', EDIT);
      await vi.waitFor(
        () => expect(document.querySelector('tracker-expense-sheet')).not.toBeNull(),
        { timeout: 20_000 }
      );
      await rest();
      window.history.back();
      await rest();

      expect(document.querySelector('tracker-expense-sheet')).toBeNull();
      expect(screen.router.url).toBe(TRACKER_URLS.expenses);
      expect(screen.rows()).toEqual(['lunch']);
      expect(focused()).toBe('lunch');
    }, 30_000);
  });

  describe('deleting', () => {
    it('takes it to the bin with no question, and brings it back', async () => {
      await open(LUNCH, BREAD, RENT);
      await screen.choose('bread', DELETE);

      expect(screen.expenses.update).toHaveBeenCalledExactlyOnceWith('bread', { deletedAt: TODAY });
      expect(screen.rows()).toEqual(['lunch', 'rent']);
      expect(focused()).toBe('rent');
      expect(screen.hasText(DELETED)).toBe(true);

      screen.button(UNDO).focus();
      await screen.click(UNDO);

      expect(screen.expenses.update).toHaveBeenLastCalledWith('bread', { deletedAt: '' });
      expect(screen.rows()).toEqual(['lunch', 'bread', 'rent']);
      expect(focused()).toBe('bread');
    });

    it('leaves the focus in the one before when it was the last one', async () => {
      await open(GIFT, LUNCH, BREAD);
      await screen.choose('bread', DELETE);

      expect(focused()).toBe('lunch');
    });

    it('leaves the focus in the button that adds one when none is left', async () => {
      await open(LUNCH);
      await screen.choose('lunch', DELETE);

      expect(document.activeElement).toBe(screen.button('expenses.add.label'));

      screen.button(UNDO).focus();
      await screen.click(UNDO);

      expect(focused()).toBe('lunch');
    });

    it('opens the planned ones to go back to one of them', async () => {
      await open(GIFT, LUNCH);

      const fold = (): HTMLElement =>
        screen.main.querySelector('[aria-controls="tracker-planned"]') as HTMLElement;

      await screen.click(fold());
      await screen.choose('gift', DELETE);

      expect(focused()).toBe('lunch');

      screen.button(UNDO).focus();
      await screen.click(UNDO);

      expect(focused()).toBe('gift');
      expect(fold().getAttribute('aria-expanded')).toBe('true');
    });

    it('says when it could not, and the expense stays', async () => {
      await open(LUNCH, BREAD);
      screen.expenses.update.mockResolvedValueOnce(null);
      await screen.choose('lunch', DELETE);

      expect(screen.hasText('expenses.notice.deleteFailed')).toBe(true);
      expect(screen.hasText(DELETED)).toBe(false);
      expect(screen.rows()).toEqual(['lunch', 'bread']);
      expect(focused()).toBe('lunch');
    });

    it('says when it could not bring it back', async () => {
      await open(LUNCH, BREAD);
      await screen.choose('lunch', DELETE);
      screen.expenses.update.mockResolvedValueOnce(null);
      screen.button(UNDO).focus();
      await screen.click(UNDO);

      expect(screen.hasText('expenses.notice.undoFailed')).toBe(true);
      expect(document.activeElement).toBe(screen.main);
    });

    it('can still bring it back from another screen', async () => {
      await open(LUNCH, BREAD);
      await screen.choose('lunch', DELETE);
      await screen.router.navigateByUrl(TRACKER_URLS.more);
      await rest();
      await screen.click(UNDO);

      expect(screen.expenses.update).toHaveBeenLastCalledWith('lunch', { deletedAt: '' });
    });
  });

  describe('when the session ends', () => {
    it('closes the detail', async () => {
      await open(LUNCH);
      await screen.click(screen.row('lunch'));
      screen.session.user.set(null);
      await rest();

      expect(screen.detail()).toBeNull();
    });

    it('takes away the notice, which names an expense', async () => {
      await open(LUNCH, BREAD);
      await screen.choose('lunch', DELETE);
      screen.session.user.set({ id: 'user2' });
      await rest();

      expect(screen.hasText(DELETED)).toBe(false);
    });

    it('says nothing of a deletion that ends after it', async () => {
      await open(LUNCH, BREAD);

      let answer: (expense: null) => void = () => undefined;

      screen.expenses.update.mockReturnValueOnce(new Promise(resolve => (answer = resolve)));
      await screen.choose('lunch', DELETE);
      screen.session.user.set({ id: 'user2' });
      await screen.settle();
      answer(null);
      await screen.settle();

      expect(screen.hasText('expenses.notice.deleteFailed')).toBe(false);
    });

    it('says nothing of an undo that ends after it', async () => {
      await open(LUNCH, BREAD);
      await screen.choose('lunch', DELETE);

      let answer: (expense: null) => void = () => undefined;

      screen.expenses.update.mockReturnValueOnce(new Promise(resolve => (answer = resolve)));
      await screen.click(UNDO);
      screen.session.user.set({ id: 'user2' });
      await screen.settle();
      answer(null);
      await screen.settle();

      expect(screen.expenses.update).toHaveBeenLastCalledWith('lunch', { deletedAt: '' });
      expect(screen.hasText('expenses.notice.undoFailed')).toBe(false);
    });
  });

  describe('after the sheet', () => {
    it('goes to the expense when its row was painted again in another day', async () => {
      await open(LUNCH, BREAD);
      (document.activeElement as HTMLElement).blur();
      screen.loader.changed$.next('bread');
      await screen.settle();

      expect(focused()).toBe('bread');
    });

    it('leaves the focus where somebody has put it', async () => {
      await open(LUNCH, BREAD);
      screen.row('lunch').focus();
      screen.loader.changed$.next('bread');
      await screen.settle();

      expect(focused()).toBe('lunch');
    });
  });
});
