import { axe } from 'vitest-axe';

import {
  createTag,
  createTagsScreenStore,
  openTagsScreen,
  TagsScreenDriver,
  TagsStoreStub,
} from './tags-screen-driver';

const TAGS = [
  createTag('aigua', { color: 'cel', icon: 'water_drop' }),
  createTag('telèfon'),
  createTag('bici', { archived: true }),
];

const search = (screen: TagsScreenDriver, text: string): Promise<void> =>
  screen.type(screen.find<HTMLInputElement>('input[type=search]') as HTMLInputElement, text);

describe('TrackerTagsFeatureComponent', () => {
  let store: TagsStoreStub;

  beforeEach(() => {
    store = createTagsScreenStore(TAGS, { aigua: 11 });
  });

  it('reads the tags and lists the archived ones apart', async () => {
    const screen = await openTagsScreen(store);

    expect(store.load).toHaveBeenCalledOnce();
    expect(screen.rows()).toEqual(['aigua', 'telèfon', 'bici']);
    expect(screen.find('section[aria-labelledby] [data-tag-id=bici]')).not.toBeNull();
    expect(screen.find('section[aria-labelledby] [data-tag-id=aigua]')).toBeNull();
    expect(await axe(document.body)).toHaveNoViolations();
  });

  it('says how many expenses each tag has, and nothing when that is not known', async () => {
    const screen = await openTagsScreen(store, { 'tags.uses': '{{count}} expenses' });

    expect(screen.row('aigua').textContent).toContain('11 expenses');
    expect(screen.row('telèfon').textContent).toContain('0 expenses');

    store.uses.set(null);
    await screen.settle();

    expect(screen.row('aigua').textContent).not.toContain('expenses');
    expect(screen.row('telèfon').textContent).not.toContain('expenses');
  });

  it('shows the icon of a tag, or its first letter when it has none that is known', async () => {
    store.tags.set([...TAGS, createTag('xarxa', { icon: 'not_an_icon', color: 'not-a-color' })]);

    const screen = await openTagsScreen(store);

    expect(screen.row('aigua').querySelector('mat-icon')?.textContent?.trim()).toBe('water_drop');
    expect(screen.row('aigua').querySelector('[data-tag]')?.getAttribute('data-tag')).toBe('cel');
    expect(screen.row('xarxa').querySelector('mat-icon')).toBeNull();
    expect(screen.row('xarxa').querySelector('tracker-tag-avatar')?.textContent?.trim()).toBe('X');
    expect(screen.row('xarxa').querySelector('[data-tag]')?.getAttribute('data-tag')).toBe('');
  });

  it.each(['idle', 'loading'] as const)(
    'shows the skeleton while %s with no tags',
    async status => {
      store.tags.set([]);
      store.status.set(status);

      const screen = await openTagsScreen(store);

      expect(screen.find('[aria-hidden=true].motion-safe\\:animate-pulse')).not.toBeNull();
      expect(screen.text('[role=status]')).toBe('tags.loading');
      expect(screen.find('input[type=search]')).toBeNull();
    }
  );

  it('keeps the list while it is read again', async () => {
    store.status.set('loading');

    const screen = await openTagsScreen(store);

    expect(screen.rows()).toHaveLength(3);
    expect(screen.text('[role=status]')).toBe('');
  });

  it('says that there are none yet', async () => {
    store.tags.set([]);

    const screen = await openTagsScreen(store);

    expect(screen.text('h2')).toBe('tags.empty.title');
    expect(screen.text('[role=status]')).toBe('tags.empty.title');
    expect(screen.find('input[type=search]')).toBeNull();
    expect(await axe(document.body)).toHaveNoViolations();
  });

  it('offers another try when they cannot be read', async () => {
    store.tags.set([]);
    store.status.set('loading');

    const screen = await openTagsScreen(store);
    const alert = screen.find('[role=alert]');

    expect(alert?.textContent?.trim()).toBe('');

    store.status.set('error');
    await screen.settle();

    expect(alert?.querySelector('h2')?.textContent?.trim()).toBe('tags.error.title');
    expect(await axe(document.body)).toHaveNoViolations();

    await screen.click(screen.button('error.load.retry'));

    expect(store.load).toHaveBeenCalledTimes(2);
    expect(document.activeElement?.id).toBe('mainContent');
  });

  it('keeps the list with a notice when reading again fails', async () => {
    store.status.set('error');

    const screen = await openTagsScreen(store);

    expect(screen.rows()).toHaveLength(3);
    expect(screen.text('[role=alert] [data-status=warning]')).toContain('tags.error.stale');

    await screen.click(screen.button('error.load.retry'));

    expect(store.load).toHaveBeenCalledTimes(2);
  });

  it('says how it goes to whoever asks to read them again', async () => {
    store.status.set('error');

    const screen = await openTagsScreen(store);

    await screen.click(screen.button('error.load.retry'));
    store.status.set('loading');
    await screen.settle();
    expect(screen.text('[role=status]')).toBe('tags.loading');

    store.status.set('loaded');
    await screen.settle();
    expect(screen.text('[role=status]')).toBe('tags.reloaded');

    await search(screen, 'bi');
    expect(screen.text('[role=status]')).toBe('tags.search.found');
  });

  it('searches with no regard for case or accents, in the archived ones too', async () => {
    const screen = await openTagsScreen(store, { 'tags.search.found': '{{count}} found' });

    await search(screen, 'TELE');
    expect(screen.rows()).toEqual(['telèfon']);
    expect(screen.text('[role=status]')).toBe('1 found');

    await search(screen, 'bi');
    expect(screen.rows()).toEqual(['bici']);
  });

  it('shows them all again from a search that finds none', async () => {
    const screen = await openTagsScreen(store);

    await search(screen, 'zzz');
    expect(screen.rows()).toEqual([]);

    await screen.click(screen.button('tags.search.none.showAll'));

    const field = screen.find<HTMLInputElement>('input[type=search]');

    expect(screen.rows()).toHaveLength(3);
    expect(field?.value).toBe('');
    expect(document.activeElement).toBe(field);
  });

  it('goes back to the row when the sheet closes', async () => {
    const screen = await openTagsScreen(store);

    await screen.open('aigua');
    await screen.click(screen.button('common.close'));

    expect(screen.find('tracker-tag-sheet')).toBeNull();
    expect(document.activeElement).toBe(screen.row('aigua'));
  });

  it('keeps the search when the sheet closes and the row is still in it', async () => {
    const screen = await openTagsScreen(store);

    await search(screen, 'aigua');
    await screen.open('aigua');
    await screen.click(screen.button('common.close'));

    expect(screen.rows()).toEqual(['aigua']);
    expect(screen.find<HTMLInputElement>('input[type=search]')?.value).toBe('aigua');
  });

  it('empties the search when the new name would hide the row', async () => {
    const screen = await openTagsScreen(store);

    await search(screen, 'aigua');

    const sheet = await screen.open('aigua');

    await screen.type(sheet.querySelector('input') as HTMLInputElement, 'pluja');
    await screen.click(screen.button('tags.edit.save'));

    expect(screen.rows()).toHaveLength(3);
    expect(document.activeElement).toBe(screen.row('aigua'));
  });

  it('leaves the focus alone when the sheet closes because the screen was left', async () => {
    const screen = await openTagsScreen(store);

    await screen.open('aigua');
    await screen.leave();

    expect(screen.find('tracker-tag-sheet')).toBeNull();
    expect(screen.rows()).toEqual([]);
    expect(document.activeElement?.id).not.toBe('mainContent');
  });

  it('goes to the screen when the tag is gone', async () => {
    const screen = await openTagsScreen(store);

    await screen.open('telèfon');
    await screen.click(screen.button('tags.edit.remove'));

    expect(screen.rows()).toEqual(['aigua', 'bici']);
    expect(document.activeElement?.id).toBe('mainContent');
  });
});
