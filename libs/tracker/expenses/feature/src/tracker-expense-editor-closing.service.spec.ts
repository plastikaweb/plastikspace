import { TrackerExpense } from '@plastik/tracker/entities';

import { createExpense, ExpenseSheetDriver, prepareSheet } from './expense-sheet-driver';

const AMOUNT = 'fields.amount.label';
const SAVE = 'expenses.sheet.save';
const CLOSE = 'common.close';
const GO_ON = 'expenses.notice.goOn';

describe('closing the sheet of an expense', () => {
  let screen: ExpenseSheetDriver;

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 11, 28, 12) });
    screen = prepareSheet();
  });

  afterEach(async () => {
    screen.editor.close();
    await screen.settle();
    vi.useRealTimers();
  });

  const open = async (): Promise<void> => {
    void screen.editor.add();
    await screen.settle();
  };
  const fill = async (amount = '12,50'): Promise<void> => {
    await screen.type(AMOUNT, amount);
    await screen.addTag('menjar');
  };
  const pressEscape = async (): Promise<KeyboardEvent> => {
    const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });

    document.body.dispatchEvent(event);
    await screen.settle();

    return event;
  };
  const pressBack = async (): Promise<void> => {
    window.history.back();
    await new Promise(resolve => setTimeout(resolve, 30));
    await screen.settle();
  };
  const holdSave = (saved: TrackerExpense | null = createExpense('late')) => {
    let answer: (expense: TrackerExpense | null) => void = () => undefined;

    screen.expenses.create.mockReturnValueOnce(new Promise(resolve => (answer = resolve)));

    return async (): Promise<void> => {
      answer(saved);
      await screen.settle();
    };
  };

  it('closes with Escape, and offers back what was written', async () => {
    await open();
    await fill();

    const event = await pressEscape();

    expect(event.defaultPrevented).toBe(true);
    expect(screen.sheet()).toBeNull();
    expect(screen.hasText('expenses.notice.addDiscarded')).toBe(true);
  });

  it('does not close with Escape while it saves', async () => {
    const endSave = holdSave();

    await open();
    await fill();
    await screen.click(SAVE);
    await pressEscape();

    expect(screen.sheet()).not.toBeNull();

    await endSave();

    expect(screen.sheet()).toBeNull();
  });

  it('offers to undo what was being saved when the back button closed it', async () => {
    const endSave = holdSave();

    await open();
    await fill();
    await screen.click(SAVE);
    await pressBack();

    expect(screen.sheet()).toBeNull();
    expect(screen.hasText('expenses.notice')).toBe(false);

    await endSave();

    expect(screen.hasText('expenses.notice.added')).toBe(true);
    expect(screen.hasText('expenses.notice.addDiscarded')).toBe(false);
  });

  it('offers back what could not be saved when the back button closed it', async () => {
    const endSave = holdSave(null);

    await open();
    await fill();
    await screen.click(SAVE);
    await pressBack();
    await endSave();

    expect(screen.hasText('expenses.notice.addDiscarded')).toBe(true);
  });

  it('takes the notice of the last one away when another is opened', async () => {
    await open();
    await fill();
    await screen.click(SAVE);

    expect(screen.hasText('expenses.notice.added')).toBe(true);

    await open();

    expect(screen.sheet()).not.toBeNull();
    expect(screen.hasText('expenses.notice')).toBe(false);
  });

  it('goes on with an edit as an edit, and not as a new expense', async () => {
    void screen.editor.edit(createExpense('dinner', { amountCents: 1240, tags: ['menjar'] }));
    await screen.settle();
    await screen.type(AMOUNT, '13');
    await screen.click(CLOSE);

    expect(screen.hasText('expenses.notice.editDiscarded')).toBe(true);

    await screen.click(GO_ON);

    expect(screen.hasText('expenses.sheet.editTitle')).toBe(true);

    await screen.click(SAVE);

    expect(screen.expenses.update).toHaveBeenCalledExactlyOnceWith('dinner', { amountCents: 1300 });
    expect(screen.expenses.create).not.toHaveBeenCalled();
  });

  it('gives the focus back to what opened the first one, after going on', async () => {
    const opener = document.createElement('button');

    document.body.append(opener);
    opener.focus();
    await open();
    await fill();
    await screen.click(CLOSE);

    expect(document.activeElement).toBe(opener);

    screen.button(GO_ON).focus();
    await screen.click(GO_ON);
    await screen.click(CLOSE);

    expect(document.activeElement).toBe(opener);

    opener.remove();
  });
});
