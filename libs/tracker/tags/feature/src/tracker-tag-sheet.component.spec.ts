import { TrackerTagRemoval, TrackerTagUpdate } from '@plastik/tracker/tags/data-access';
import { axe } from 'vitest-axe';

import {
  createTag,
  createTagsScreenStore,
  openTagsScreen,
  TagsStoreStub,
} from './tags-screen-driver';

const TAGS = [
  createTag('aigua', { color: 'cel', icon: 'water_drop' }),
  createTag('telèfon'),
  createTag('bici', { archived: true }),
];

const nameField = (sheet: HTMLElement): HTMLInputElement =>
  sheet.querySelector('input') as HTMLInputElement;

const option = (sheet: HTMLElement, label: string): HTMLButtonElement =>
  sheet.querySelector(`[role=radio][aria-label="${label}"]`) as HTMLButtonElement;

describe('TrackerTagSheetComponent', () => {
  let store: TagsStoreStub;

  beforeEach(() => {
    store = createTagsScreenStore(TAGS, { aigua: 11 });
  });

  it('starts from what the tag has', async () => {
    const screen = await openTagsScreen(store);
    const sheet = await screen.open('aigua');

    expect(nameField(sheet).value).toBe('aigua');
    expect(nameField(sheet).required).toBe(true);
    expect(option(sheet, 'tags.color.cel').getAttribute('aria-checked')).toBe('true');
    expect(option(sheet, 'tags.icon.water_drop').getAttribute('aria-checked')).toBe('true');
    expect(sheet.querySelectorAll('[role=radiogroup][aria-labelledby]')).toHaveLength(2);
    expect(await axe(sheet)).toHaveNoViolations();
  });

  it('shows how the tag will look', async () => {
    const screen = await openTagsScreen(store);
    const sheet = await screen.open('aigua');

    await screen.type(nameField(sheet), 'Pluja');
    await screen.click(option(sheet, 'tags.color.blau'));
    await screen.click(option(sheet, 'tags.icon.none'));

    const chip = sheet.querySelector('tracker-tag-chip');

    expect(chip?.textContent?.trim()).toBe('pluja');
    expect(chip?.getAttribute('data-tag')).toBe('blau');
    expect(sheet.querySelector('tracker-tag-avatar')?.textContent?.trim()).toBe('P');
  });

  it('writes only what changed', async () => {
    const screen = await openTagsScreen(store);
    const sheet = await screen.open('aigua');

    await screen.click(option(sheet, 'tags.color.blau'));
    await screen.click(screen.button('tags.edit.save'));

    expect(store.update).toHaveBeenCalledExactlyOnceWith('aigua', { color: 'blau' });
    expect(screen.find('tracker-tag-sheet')).toBeNull();
  });

  it('keeps a color and an icon that it does not know', async () => {
    store = createTagsScreenStore([createTag('aigua', { color: 'fúcsia', icon: 'rocket' })]);

    const screen = await openTagsScreen(store);
    const sheet = await screen.open('aigua');

    await screen.type(nameField(sheet), 'pluja');
    await screen.click(screen.button('tags.edit.save'));

    expect(store.update).toHaveBeenCalledExactlyOnceWith('aigua', { name: 'pluja' });
  });

  it('changes the color of a tag whose name another one already had', async () => {
    store = createTagsScreenStore([createTag('aigua'), createTag('Aigua', { id: 'clash' })]);

    const screen = await openTagsScreen(store);
    const sheet = await screen.open('aigua');

    await screen.click(option(sheet, 'tags.color.blau'));
    await screen.click(screen.button('tags.edit.save'));

    expect(store.update).toHaveBeenCalledExactlyOnceWith('aigua', { color: 'blau' });
  });

  it('writes nothing when nothing changed', async () => {
    const screen = await openTagsScreen(store);
    const sheet = await screen.open('aigua');

    await screen.type(nameField(sheet), ' Aigua ');
    await screen.click(screen.button('tags.edit.save'));

    expect(store.update).not.toHaveBeenCalled();
    expect(screen.find('tracker-tag-sheet')).toBeNull();
    expect(screen.find('plastik-undo-snack-bar')).toBeNull();
  });

  it('saves with Enter from the name, but not while a letter is being composed', async () => {
    const screen = await openTagsScreen(store);
    const field = nameField(await screen.open('aigua'));

    await screen.type(field, 'pluja');
    field.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, isComposing: true })
    );
    await screen.settle();
    expect(store.update).not.toHaveBeenCalled();

    field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await screen.settle();
    expect(store.update).toHaveBeenCalledExactlyOnceWith('aigua', { name: 'pluja' });
  });

  it.each([
    ['no name', '', 'tags.edit.error.noName'],
    ['only spaces', '   ', 'tags.edit.error.noName'],
    ['the name of another tag', 'TELEFON', 'tags.edit.error.taken'],
    ['the name of an archived one', 'Bici', 'tags.edit.error.taken'],
  ])('refuses %s, and says why only on saving', async (_case, text, error) => {
    const screen = await openTagsScreen(store);
    const sheet = await screen.open('aigua');

    await screen.type(nameField(sheet), text);
    expect(sheet.querySelector('mat-error')).toBeNull();

    await screen.click(screen.button('tags.edit.save'));

    expect(sheet.querySelector('mat-error')?.textContent?.trim()).toBe(error);
    expect(document.activeElement).toBe(nameField(sheet));
    expect(store.update).not.toHaveBeenCalled();
  });

  it.each([
    ['TELEFON', 'telèfon, archived: false'],
    ['Bici', 'bici, archived: true'],
  ])('says which tag has the name %s', async (text, error) => {
    const screen = await openTagsScreen(store, {
      'tags.edit.error.taken': '{{name}}, archived: {{archived}}',
    });
    const sheet = await screen.open('aigua');

    await screen.type(nameField(sheet), text);
    await screen.click(screen.button('tags.edit.save'));

    expect(sheet.querySelector('mat-error')?.textContent?.trim()).toBe(error);
  });

  it('says so when the server finds the name taken by a tag of another device', async () => {
    store.update.mockImplementation(async () => {
      store.tags.update(all => [...all, createTag('pluja')]);

      return 'taken';
    });

    const screen = await openTagsScreen(store);
    const sheet = await screen.open('aigua');

    await screen.type(nameField(sheet), 'pluja');
    await screen.click(screen.button('tags.edit.save'));

    expect(sheet.querySelector('mat-error')?.textContent?.trim()).toBe('tags.edit.error.taken');
  });

  it('keeps what was typed when it cannot save, for another try', async () => {
    store.update.mockResolvedValueOnce('failed');

    const screen = await openTagsScreen(store);
    const sheet = await screen.open('aigua');

    await screen.type(nameField(sheet), 'pluja');
    await screen.click(screen.button('tags.edit.save'));

    expect(sheet.querySelector('[role=alert]')?.textContent).toContain('tags.edit.error.failed');
    expect(nameField(sheet).value).toBe('pluja');

    await screen.click(screen.button('tags.edit.save'));

    expect(store.update).toHaveBeenCalledTimes(2);
    expect(screen.find('tracker-tag-sheet')).toBeNull();
  });

  it('does not close nor write twice while it saves', async () => {
    let answer: (result: TrackerTagUpdate) => void = () => undefined;

    store.update.mockReturnValue(new Promise(resolve => (answer = resolve)));

    const screen = await openTagsScreen(store);
    const sheet = await screen.open('aigua');

    await screen.type(nameField(sheet), 'pluja');
    await screen.click(screen.button('tags.edit.save'));
    expect(sheet.querySelector('[role=status]')?.textContent).toContain('tags.edit.saving');

    nameField(sheet).dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await screen.click(screen.button('common.close'));
    await screen.click(screen.button('tags.edit.archive'));
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await screen.settle();

    expect(store.update).toHaveBeenCalledOnce();
    expect(screen.find('tracker-tag-sheet')).not.toBeNull();

    answer('saved');
    await screen.settle();
    expect(screen.find('tracker-tag-sheet')).toBeNull();
  });

  it('closes from outside only when nothing would be lost', async () => {
    const screen = await openTagsScreen(store);
    const sheet = await screen.open('aigua');
    const backdrop = screen.find('.cdk-overlay-backdrop') as HTMLElement;

    await screen.type(nameField(sheet), 'pluja');
    await screen.click(backdrop);
    expect(screen.find('tracker-tag-sheet')).not.toBeNull();

    await screen.type(nameField(sheet), 'aigua');
    await screen.click(backdrop);
    expect(screen.find('tracker-tag-sheet')).toBeNull();
  });

  it('closes with Escape without writing', async () => {
    const screen = await openTagsScreen(store);
    const sheet = await screen.open('aigua');

    await screen.type(nameField(sheet), 'pluja');
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await screen.settle();

    expect(screen.find('tracker-tag-sheet')).toBeNull();
    expect(store.update).not.toHaveBeenCalled();
  });

  describe('the second button', () => {
    it('archives a tag with expenses, without asking and without what was typed', async () => {
      const screen = await openTagsScreen(store);
      const sheet = await screen.open('aigua');

      await screen.type(nameField(sheet), 'pluja');
      await screen.click(screen.button('tags.edit.archive'));

      expect(store.hasExpenses).not.toHaveBeenCalled();
      expect(store.update).toHaveBeenCalledExactlyOnceWith('aigua', { archived: true });
    });

    it('brings back an archived one', async () => {
      const screen = await openTagsScreen(store);

      await screen.open('bici');
      await screen.click(screen.button('tags.edit.restore'));

      expect(store.update).toHaveBeenCalledExactlyOnceWith('bici', { archived: false });
    });

    it('stays out of sight until it is known whether a tag with no count has expenses', async () => {
      let answer: (hasExpenses: boolean) => void = () => undefined;

      store.hasExpenses.mockReturnValue(new Promise(resolve => (answer = resolve)));

      const screen = await openTagsScreen(store);

      await screen.open('telèfon');
      expect(screen.button('tags.edit.archive').classList).toContain('invisible');

      answer(false);
      await screen.settle();

      expect(screen.button('tags.edit.remove').classList).not.toContain('invisible');
      expect(screen.text('tracker-tag-sheet')).toContain('tags.edit.noExpenses');
    });

    it.each([
      ['has expenses that are not counted', true],
      ['may have some', null],
    ])('archives a tag that %s', async (_case, hasExpenses) => {
      store.hasExpenses.mockResolvedValue(hasExpenses);

      const screen = await openTagsScreen(store);

      await screen.open('telèfon');

      expect(screen.button('tags.edit.archive').classList).not.toContain('invisible');
      expect(screen.hasButton('tags.edit.remove')).toBe(false);
    });

    it('says that it deletes while it does', async () => {
      store.remove.mockReturnValue(new Promise(() => undefined));

      const screen = await openTagsScreen(store);
      const sheet = await screen.open('telèfon');

      await screen.click(screen.button('tags.edit.remove'));

      expect(sheet.querySelector('[role=status]')?.textContent?.trim()).toBe('tags.edit.removing');
    });

    it.each<[TrackerTagRemoval, string, string]>([
      ['in-use', 'tags.edit.archive', 'tags.edit.error.inUse'],
      ['failed', 'tags.edit.remove', 'tags.edit.error.removeFailed'],
    ])('stays open when the deletion ends in %s', async (removal, button, error) => {
      store.remove.mockResolvedValue(removal);

      const screen = await openTagsScreen(store);
      const sheet = await screen.open('telèfon');

      await screen.click(screen.button('tags.edit.remove'));

      expect(screen.hasButton(button)).toBe(true);
      expect(sheet.querySelector('[role=alert]')?.textContent).toContain(error);
    });
  });
});
