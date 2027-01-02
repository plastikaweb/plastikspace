import { createExpense, createTag, ExpenseSheetDriver, prepareSheet } from './expense-sheet-driver';

const AMOUNT = 'fields.amount.label';
const SAVE = 'expenses.sheet.save';
const RETRY = 'expenses.sheet.tagsRetry';
const LOADING = 'expenses.sheet.tagsLoading';
const NOT_READY = 'expenses.sheet.error.tagsNotReady';

describe('the sheet of an expense before the tags are read', () => {
  let screen: ExpenseSheetDriver;

  afterEach(async () => {
    screen.editor.close();
    await screen.settle();
  });

  it('does not save an edit without its tags, and has them when they come', async () => {
    screen = prepareSheet([createTag('menjar'), createTag('casa')], 'loading');
    void screen.editor.edit(createExpense('dinner', { tags: ['casa'] }));
    await screen.settle();

    expect(screen.hasText(LOADING)).toBe(true);

    await screen.type(AMOUNT, '20');
    await screen.click(SAVE);

    expect(screen.hasText(NOT_READY)).toBe(true);
    expect(screen.expenses.update).not.toHaveBeenCalled();

    const alert = document.querySelector('tracker-expense-sheet [role="alert"] p');

    await screen.click(SAVE);

    // A new one: the same text in the same paragraph would not be read out again.
    expect(screen.hasText(NOT_READY)).toBe(true);
    expect(alert?.isConnected).toBe(false);

    void screen.tags.load();
    await screen.settle();

    expect(screen.chosenTags()[0]).toContain('casa');
    expect(screen.hasText(NOT_READY)).toBe(false);

    await screen.click(SAVE);

    expect(screen.expenses.update).toHaveBeenCalledExactlyOnceWith('dinner', { amountCents: 2000 });
  });

  it('waits for a tag of the expense that comes after the first ones', async () => {
    const [food, home] = [createTag('menjar'), createTag('casa')];

    screen = prepareSheet([food, home], 'loading');
    screen.tags.tags.set([food]);
    void screen.editor.edit(createExpense('dinner', { tags: ['casa'] }));
    await screen.settle();

    expect(screen.hasText(LOADING)).toBe(true);

    screen.tags.tags.set([food, home]);
    await screen.settle();

    expect(screen.hasText(LOADING)).toBe(false);
    expect(screen.chosenTags()[0]).toContain('casa');
  });

  it('offers to read them again when they could not be read', async () => {
    screen = prepareSheet([createTag('menjar')], 'error');
    screen.tags.load.mockResolvedValueOnce(undefined);
    void screen.editor.add();
    await screen.settle();

    expect(screen.hasText('expenses.sheet.tagsFailed')).toBe(true);

    await screen.click(RETRY);

    expect(screen.field('fields.tags.label')).toBeTruthy();
  });

  it('has the focus in the tags after reading them again, or in the button if it fails', async () => {
    screen = prepareSheet([createTag('menjar')], 'error');
    screen.tags.load.mockResolvedValueOnce(undefined).mockResolvedValueOnce(undefined);
    void screen.editor.add();
    await screen.settle();
    screen.button(RETRY).focus();
    await screen.click(RETRY);

    expect(document.activeElement).toBe(screen.button(RETRY));

    await screen.click(RETRY);

    expect(document.activeElement).toBe(screen.field('fields.tags.label'));
  });

  it('says that it is reading them again in a region that was already there', async () => {
    screen = prepareSheet([createTag('menjar')], 'error');
    screen.tags.load.mockResolvedValueOnce(undefined);
    void screen.editor.add();
    await screen.settle();

    const regions = [...document.querySelectorAll('tracker-expense-sheet [role="status"]')];

    screen.tags.load.mockReturnValueOnce(new Promise(() => undefined));
    await screen.click(RETRY);

    expect(regions.some(region => region.textContent?.includes(LOADING))).toBe(true);
  });

  it('reads them as soon as the service is there', () => {
    screen = prepareSheet([createTag('menjar')], 'idle');

    expect(screen.tags.load).toHaveBeenCalledOnce();
  });
});
