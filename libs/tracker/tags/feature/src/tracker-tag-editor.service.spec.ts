import { TrackerTagUpdate } from '@plastik/tracker/tags/data-access';

import {
  createTag,
  createTagsScreenStore,
  openTagsScreen,
  TagsStoreStub,
} from './tags-screen-driver';

const TAGS = [
  createTag('aigua', { color: 'cel', icon: 'water_drop' }),
  createTag('telèfon', { color: 'rosa' }),
];

const notice = '[matSnackBarLabel]';

describe('TrackerTagEditorService', () => {
  let store: TagsStoreStub;

  beforeEach(() => {
    store = createTagsScreenStore(TAGS, { aigua: 11 });
  });

  it('puts back only what was changed', async () => {
    const screen = await openTagsScreen(store);
    const sheet = await screen.open('aigua');

    await screen.type(sheet.querySelector('input') as HTMLInputElement, 'pluja');
    await screen.click(screen.button('tags.edit.save'));
    expect(screen.text(notice)).toContain('tags.notice.renamed');

    await screen.click(screen.button('common.undo.action'));

    expect(store.update).toHaveBeenLastCalledWith('aigua', { name: 'aigua' });
    expect(document.activeElement).toBe(screen.row('aigua'));
  });

  it.each([
    { action: 'archived', id: 'aigua', button: 'tags.edit.archive', isArchived: true },
    { action: 'restored', id: 'bici', button: 'tags.edit.restore', isArchived: false },
  ])('says that a tag is $action, and undoes it', async ({ action, id, button, isArchived }) => {
    store.tags.update(all => [...all, createTag('bici', { archived: true })]);

    const screen = await openTagsScreen(store);

    await screen.open(id);
    await screen.click(screen.button(button));
    expect(store.update).toHaveBeenLastCalledWith(id, { archived: isArchived });
    expect(screen.text(notice)).toContain(`tags.notice.${action}`);

    await screen.click(screen.button('common.undo.action'));
    expect(store.update).toHaveBeenLastCalledWith(id, { archived: !isArchived });
  });

  it('creates again a deleted tag with its look, and goes to its new row', async () => {
    const screen = await openTagsScreen(store);

    await screen.open('telèfon');
    await screen.click(screen.button('tags.edit.remove'));
    expect(screen.text(notice)).toContain('tags.notice.removed');

    await screen.click(screen.button('common.undo.action'));

    expect(store.create).toHaveBeenCalledExactlyOnceWith('telèfon', { color: 'rosa', icon: '' });
    expect(document.activeElement).toBe(screen.row('telèfon-again'));
  });

  it('says so when it cannot undo, and goes to the row', async () => {
    const screen = await openTagsScreen(store);

    await screen.open('aigua');
    await screen.click(screen.button('tags.edit.archive'));
    store.update.mockResolvedValueOnce('failed');

    const undo = screen.button('common.undo.action');

    undo.focus();
    await screen.click(undo);

    expect(screen.text('mat-snack-bar-container')).toContain('tags.notice.undoFailed');
    expect(document.activeElement).toBe(screen.row('aigua'));
  });

  it('says so when it cannot create a deleted tag again, and goes to the screen', async () => {
    const screen = await openTagsScreen(store);

    await screen.open('telèfon');
    await screen.click(screen.button('tags.edit.remove'));
    store.create.mockResolvedValueOnce(null);

    const undo = screen.button('common.undo.action');

    undo.focus();
    await screen.click(undo);

    expect(screen.text('mat-snack-bar-container')).toContain('tags.notice.undoFailed');
    expect(document.activeElement?.id).toBe('mainContent');
  });

  it('gives the notice the names and how many expenses the tag has', async () => {
    const screen = await openTagsScreen(store, {
      'tags.notice.renamed': '{{name}} > {{newName}} ({{count}})',
    });
    const sheet = await screen.open('aigua');

    await screen.type(sheet.querySelector('input') as HTMLInputElement, 'pluja');
    await screen.click(screen.button('tags.edit.save'));

    expect(screen.text(notice)).toContain('aigua > pluja (11)');
  });

  it('takes the notice away with the screen, so the next session cannot undo it', async () => {
    const screen = await openTagsScreen(store);

    await screen.open('telèfon');
    await screen.click(screen.button('tags.edit.remove'));
    expect(screen.find('plastik-undo-snack-bar')).not.toBeNull();

    await screen.leave();

    expect(screen.find('plastik-undo-snack-bar')).toBeNull();
    expect(store.create).not.toHaveBeenCalled();
  });

  it('says nothing when the screen is left while the sheet writes', async () => {
    let answer: (result: TrackerTagUpdate) => void = () => undefined;

    store.update.mockReturnValue(new Promise(resolve => (answer = resolve)));

    const screen = await openTagsScreen(store);

    await screen.open('aigua');
    await screen.click(screen.button('tags.edit.archive'));
    await screen.leave();
    answer('saved');
    await screen.settle();

    expect(screen.find('plastik-undo-snack-bar')).toBeNull();
  });

  it('takes the last notice away when another sheet opens', async () => {
    const screen = await openTagsScreen(store);

    await screen.open('aigua');
    await screen.click(screen.button('tags.edit.archive'));
    await screen.open('telèfon');

    expect(screen.find('plastik-undo-snack-bar')).toBeNull();
  });
});
