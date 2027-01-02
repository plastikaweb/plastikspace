import { signal } from '@angular/core';
import { TrackerTag } from '@plastik/tracker/entities';
import { axe } from 'vitest-axe';

import { cleanText } from './testing/clean-text';
import { FormDriver, openForm } from './testing/form-driver';
import { TRACKER_FILTER_TAGS_TYPE } from './provide-tracker-form-fields';

const ENTER = 13;
const ESCAPE = 27;
const ARROW_UP = 38;

const createTag = (name: string, isArchived = false): TrackerTag => ({
  id: `id-${name}`,
  owner: 'me',
  name,
  color: 'cel',
  icon: '',
  archived: isArchived,
});

const TAGS = [
  createTag('menjar'),
  createTag('restaurants'),
  createTag('llar'),
  createTag('bici', true),
];

describe('TrackerFilterTagsTypeComponent', () => {
  const tags = signal<readonly TrackerTag[]>(TAGS);
  const areTagsRead = signal(true);
  const taken = signal<readonly string[]>([]);

  const open = (value: readonly string[] = []): Promise<FormDriver> =>
    openForm(
      [
        {
          key: 'tags',
          type: TRACKER_FILTER_TAGS_TYPE,
          props: {
            label: 'With',
            emptyText: 'Every expense',
            tags,
            areTagsRead,
            uses: signal({ 'id-menjar': 9 }),
            taken,
          },
        },
      ],
      { tags: value }
    );

  const search = (screen: FormDriver): HTMLInputElement => screen.inputs()[0];
  const options = (): HTMLElement[] => [...document.querySelectorAll<HTMLElement>('mat-option')];
  const optionTexts = (): string[] => options().map(cleanText);
  const chips = (screen: FormDriver): string[] =>
    [...screen.root.querySelectorAll('tracker-tag-chip')].map(cleanText);

  beforeEach(() => {
    tags.set(TAGS);
    areTagsRead.set(true);
    taken.set([]);
  });

  it('has no accessibility errors, with a tag chosen and the list open', async () => {
    const screen = await open(['id-llar']);

    await screen.click(search(screen));

    expect(options()).not.toHaveLength(0);
    expect(
      await axe(document.body, { rules: { region: { enabled: false } } })
    ).toHaveNoViolations();
  });

  describe('the list', () => {
    it('has every tag that is not archived with no need to type, and no first one taken', async () => {
      const screen = await open();

      await screen.click(search(screen));

      expect(optionTexts()).toEqual(['menjar 9 uses', 'restaurants 0 uses', 'llar 0 uses']);
      expect(document.querySelector('.mat-mdc-option-active')).toBeNull();
    });

    it('leaves out the tags that it has and the ones of the other field', async () => {
      taken.set(['id-menjar']);
      const screen = await open(['id-llar']);

      await screen.click(search(screen));

      expect(optionTexts()).toEqual(['restaurants 0 uses']);
    });

    it('searches, and offers an archived tag by its name and nothing to create', async () => {
      const screen = await open();

      await screen.type(search(screen), 'rest');
      expect(optionTexts()).toEqual(['restaurants 0 uses']);

      await screen.type(search(screen), 'bici');
      expect(optionTexts()).toEqual(['bici fields.tags.archived']);

      await screen.type(search(screen), 'gats');
      expect(optionTexts()).toEqual(['not found']);
      expect(options()[0].getAttribute('aria-disabled')).toBe('true');
    });

    it('says that the tags are still being read', async () => {
      tags.set([]);
      areTagsRead.set(false);
      const screen = await open();

      await screen.click(search(screen));

      expect(optionTexts()).toEqual(['reading']);
    });

    it('offers no more tags than an address can have', async () => {
      taken.set(Array.from({ length: 99 }, (_, index) => `taken-${index}`));
      const screen = await open(['id-llar']);

      await screen.click(search(screen));

      expect(optionTexts()).toEqual(['full']);
    });
  });

  describe('choosing', () => {
    it('takes the tag that is picked, and gets ready for another', async () => {
      const screen = await open();

      await screen.type(search(screen), 'men');
      await screen.click(options()[0]);

      expect(screen.control('tags').value).toEqual(['id-menjar']);
      expect(chips(screen)).toEqual(['menjar']);
      expect(search(screen).value).toBe('');
      expect(screen.text('[role=status]')).toBe('added menjar');
    });

    it('takes the first one with Enter, and does not submit the form', async () => {
      const screen = await open();

      await screen.type(search(screen), 'rest');
      const event = await screen.press(search(screen), 'Enter', ENTER);

      expect(event.defaultPrevented).toBe(true);
      expect(screen.control('tags').value).toEqual(['id-restaurants']);
    });

    it('keeps a text that is no tag on Enter, so that it can be corrected', async () => {
      const screen = await open();

      await screen.type(search(screen), 'gats');
      const event = await screen.press(search(screen), 'Enter', ENTER);

      expect(event.defaultPrevented).toBe(true);
      expect(search(screen).value).toBe('gats');
      expect(screen.control('tags').value).toEqual([]);
    });

    it('submits the form on Enter with nothing typed, without taking a tag', async () => {
      const screen = await open();

      await screen.click(search(screen));
      const event = await screen.press(search(screen), 'Enter', ENTER);

      expect(event.defaultPrevented).toBe(false);
      expect(screen.control('tags').value).toEqual([]);
    });

    it.each([
      ['takes a whole name left in the search', 'Menjar', ['id-menjar']],
      ['drops a half typed one', 'menj', []],
      ['drops a text that is no tag', 'gats', []],
    ])('%s when the list closes', async (_case, text, expected) => {
      const screen = await open();

      await screen.type(search(screen), text);
      // Alt and the up arrow close the list, as a press anywhere else does.
      await screen.press(search(screen), 'ArrowUp', ARROW_UP, { altKey: true });

      expect(screen.control('tags').value).toEqual(expected);
      expect(search(screen).value).toBe('');
    });

    it('clears the search on Escape, and closes nothing else', async () => {
      const screen = await open();
      const closed = vi.fn();

      screen.root.addEventListener('keydown', closed);
      await screen.type(search(screen), 'menjar');
      await screen.press(search(screen), 'Escape', ESCAPE);

      expect(closed).not.toHaveBeenCalled();
      expect(screen.control('tags').value).toEqual([]);
      expect(search(screen).value).toBe('');

      await screen.press(search(screen), 'Escape', ESCAPE);

      expect(closed).toHaveBeenCalledOnce();
    });
  });

  describe('removing', () => {
    it.each([
      ['the middle one', 'menjar', 'remove restaurants'],
      ['the last one', 'llar', 'remove restaurants'],
    ])('%s leaves the focus on the chip beside it', async (_case, name, focused) => {
      const screen = await open(['id-menjar', 'id-restaurants', 'id-llar']);

      await screen.click(screen.button(`remove ${name}`));

      expect(chips(screen)).not.toContain(name);
      expect(document.activeElement?.getAttribute('aria-label')).toBe(focused);
      expect(screen.text('[role=status]')).toBe(`removed ${name}`);
    });

    it('the only one leaves it in the search, without opening the list', async () => {
      const screen = await open(['id-menjar']);

      await screen.click(screen.button('remove menjar'));

      expect(document.activeElement).toBe(search(screen));
      expect(options()).toEqual([]);

      await screen.click(search(screen));

      expect(options()).not.toEqual([]);
    });

    it.each([
      ['the last one', 'id-llar', 'removed llar'],
      ['one that was deleted', 'id-gone', 'removed deleted tag'],
    ])('takes %s away with Backspace, and says so', async (_case, id, said) => {
      const screen = await open(['id-menjar', id]);

      await screen.press(search(screen), 'Backspace');

      expect(screen.control('tags').value).toEqual(['id-menjar']);
      expect(screen.text('[role=status]')).toBe(said);
    });
  });

  it('keeps an id with no tag, and calls it deleted once the tags are read', async () => {
    tags.set([]);
    areTagsRead.set(false);
    const screen = await open(['id-gone']);

    expect(chips(screen)).toEqual(['tag']);

    tags.set(TAGS);
    areTagsRead.set(true);
    await screen.settled();

    expect(chips(screen)).toEqual(['deleted tag']);

    await screen.click(screen.button('remove deleted tag'));

    expect(screen.control('tags').value).toEqual([]);
  });

  it('shows what the form is filled with later', async () => {
    const screen = await open(['id-menjar']);

    screen.control('tags').setValue(['id-llar']);
    await screen.settled();

    expect(chips(screen)).toEqual(['llar']);
  });
});
