import { signal, WritableSignal } from '@angular/core';
import { TrackerTag } from '@plastik/tracker/entities';
import { axe } from 'vitest-axe';

import { cleanText } from './testing/clean-text';
import { createTag } from './testing/create-tag';
import { FormDriver, openForm } from './testing/form-driver';
import { settleTypedTag } from './half-typed-tag';
import { TRACKER_TAGS_TYPE } from './provide-tracker-form-fields';
import { TRACKER_STARTER_TAGS, TrackerTagValue } from './tracker-tag-value';

const ENTER = 13;
const ESCAPE = 27;
const ARROW_UP = 38;

const TAGS = [
  createTag('supermercat'),
  createTag('restaurant'),
  createTag('cafè'),
  createTag('bici', true),
];
const USES = { 'id-supermercat': 9, 'id-restaurant': 4 };

describe('TrackerTagsTypeComponent', () => {
  let uses: WritableSignal<Readonly<Record<string, number>> | null>;

  const open = async (
    given: {
      tags?: readonly TrackerTag[];
      uses?: Readonly<Record<string, number>> | null;
      value?: readonly TrackerTagValue[];
    } = {}
  ): Promise<FormDriver> => {
    uses = signal(given.uses === undefined ? USES : given.uses);

    return openForm(
      [
        {
          key: 'tags',
          type: TRACKER_TAGS_TYPE,
          props: { tags: signal(given.tags ?? TAGS), uses, starters: TRACKER_STARTER_TAGS },
        },
      ],
      { tags: given.value }
    );
  };

  const search = (screen: FormDriver): HTMLInputElement => screen.inputs()[0];

  const names = (screen: FormDriver): string[] =>
    (screen.control('tags').value ?? []).map(({ name }: TrackerTagValue) => name);

  const options = (): HTMLElement[] => [...document.querySelectorAll<HTMLElement>('mat-option')];

  const proposals = (screen: FormDriver): HTMLButtonElement[] => [
    ...screen.root.querySelectorAll<HTMLButtonElement>('[role=group] button'),
  ];

  it('has no accessibility errors, with a tag chosen and the list open', async () => {
    const screen = await open({ value: [TAGS[2]] });

    await screen.type(search(screen), 'su');

    expect(options()).not.toHaveLength(0);
    expect(
      await axe(document.body, { rules: { region: { enabled: false } } })
    ).toHaveNoViolations();
  });

  describe('when it is searched', () => {
    it('adds the option that is picked, and gets ready for another', async () => {
      const screen = await open();

      await screen.type(search(screen), 'su');
      expect(options().map(cleanText)).toEqual(['supermercat 9 uses', 'create su']);

      await screen.click(options()[0]);

      expect(screen.control('tags').value).toEqual([
        { id: 'id-supermercat', name: 'supermercat', color: 'cel', icon: '' },
      ]);
      expect(search(screen).value).toBe('');
      expect(document.activeElement).toBe(search(screen));
      expect(screen.text('[role=status]')).toBe('added supermercat');
    });

    it('picks with Enter and does not submit, unless there is no text', async () => {
      const screen = await open();

      await screen.type(search(screen), 'rest');

      expect((await screen.press(search(screen), 'Enter', ENTER)).defaultPrevented).toBe(true);
      expect(names(screen)).toEqual(['restaurant']);
      expect((await screen.press(search(screen), 'Enter', ENTER)).defaultPrevented).toBe(false);
    });

    it('picks with Enter too when the list has been closed', async () => {
      const screen = await open();

      await screen.type(search(screen), 'rest');
      await screen.press(search(screen), 'ArrowUp', ARROW_UP, { altKey: true });
      expect(options()).toHaveLength(0);

      expect((await screen.press(search(screen), 'Enter', ENTER)).defaultPrevented).toBe(true);
      expect(names(screen)).toEqual(['restaurant']);
      expect(search(screen).value).toBe('');
    });

    it('takes the one with that name, or the first one, before each comma', async () => {
      const screen = await open();

      await screen.type(search(screen), 'Cafè, super, re');

      expect(names(screen)).toEqual(['cafè', 'supermercat']);
      expect(search(screen).value).toBe('re');
    });

    it('takes the last one out with Backspace, only when it is empty', async () => {
      const screen = await open({ value: [TAGS[0], TAGS[1]] });

      await screen.type(search(screen), 'a');
      await screen.press(search(screen), 'Backspace');
      expect(names(screen)).toEqual(['supermercat', 'restaurant']);

      await screen.type(search(screen), '');
      await screen.press(search(screen), 'Backspace');
      expect(names(screen)).toEqual(['supermercat']);
      expect(screen.text('[role=status]')).toBe('removed restaurant');
    });

    it('keeps the tags when Backspace is held down until the text is gone', async () => {
      const screen = await open({ value: [TAGS[0], TAGS[1]] });

      await screen.press(search(screen), 'Backspace', 0, { repeat: true });

      expect(names(screen)).toEqual(['supermercat', 'restaurant']);
    });

    it('clears the text with Escape, and only the next one reaches the dialog', async () => {
      const screen = await open();
      const onEscape = vi.fn();

      screen.root.addEventListener('keydown', onEscape);
      await screen.type(search(screen), 'su');
      onEscape.mockClear();

      await screen.press(search(screen), 'Escape', ESCAPE);
      expect(search(screen).value).toBe('');
      expect(onEscape).not.toHaveBeenCalled();

      await screen.press(search(screen), 'Escape', ESCAPE);
      expect(onEscape).toHaveBeenCalledOnce();
    });

    it('says that there is one with almost that name', async () => {
      const screen = await open();

      await screen.type(search(screen), 'supermercats');

      expect(screen.text('[role=status]')).toBe('have supermercat');
      expect(cleanText(options()[0])).toBe('supermercat 9 uses');
    });
  });

  describe('when a tag is not there', () => {
    it('gives a new one without an id, for whoever saves to create it', async () => {
      const screen = await open();

      await screen.type(search(screen), 'Gimnàs,');

      expect(screen.control('tags').value).toEqual([{ name: 'gimnàs', color: '', icon: '' }]);
    });

    it('gives it the look of the starter with that name', async () => {
      const screen = await open();

      await screen.type(search(screen), 'Llar,');

      expect(screen.control('tags').value).toEqual([{ name: 'llar', color: 'blau', icon: 'home' }]);
    });

    it('offers an archived one back, also without its id', async () => {
      const screen = await open();

      await screen.type(search(screen), 'bici');
      expect(options().map(cleanText)).toEqual(['restore bici fields.tags.archived']);

      await screen.click(options()[0]);
      expect(screen.control('tags').value).toEqual([{ name: 'bici', color: 'cel', icon: '' }]);
    });
  });

  describe('under the field', () => {
    it('proposes the most used ones that are not chosen', async () => {
      const screen = await open();

      expect(proposals(screen).map(cleanText)).toEqual(['supermercat', 'restaurant']);

      await screen.click(proposals(screen)[0]);
      expect(names(screen)).toEqual(['supermercat']);
      expect(proposals(screen).map(cleanText)).toEqual(['restaurant']);
      expect(document.activeElement).toBe(proposals(screen)[0]);

      // The last one leaves no other: the starters do not come back.
      await screen.click(proposals(screen)[0]);
      expect(proposals(screen)).toHaveLength(0);
      expect(document.activeElement).toBe(search(screen));
    });

    it('does not propose an archived one, however much it was used', async () => {
      const screen = await open({ uses: { ...USES, 'id-bici': 20 } });

      expect(proposals(screen).map(cleanText)).toEqual(['supermercat', 'restaurant']);
    });

    it('proposes six at most', async () => {
      const tags = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'].map(name => createTag(name));
      const screen = await open({
        tags,
        uses: Object.fromEntries(tags.map(({ id }) => [id, 1])),
      });

      expect(proposals(screen).map(cleanText)).toEqual(['a', 'b', 'c', 'd', 'e', 'f']);
    });

    it('proposes the starters while no tag has expenses', async () => {
      const screen = await open({ tags: [], uses: {} });

      expect(proposals(screen).map(cleanText)).toEqual(TRACKER_STARTER_TAGS.map(tag => tag.name));

      await screen.click(proposals(screen)[0]);
      expect(screen.control('tags').value).toEqual([TRACKER_STARTER_TAGS[0]]);
    });

    it('proposes the tag there is instead of its starter, unless it is archived', async () => {
      const screen = await open({ tags: [createTag('Menjar'), createTag('roba', true)], uses: {} });

      expect(proposals(screen).map(cleanText)).not.toContain('roba');

      await screen.click(proposals(screen)[0]);
      expect(screen.control('tags').value).toMatchObject([{ id: 'id-Menjar' }]);
    });

    it('proposes nothing while the uses are not known', async () => {
      const screen = await open({ tags: [], uses: null });

      expect(proposals(screen)).toHaveLength(0);

      uses.set({});
      await screen.settled();
      expect(proposals(screen)).toHaveLength(6);
    });
  });

  it('leaves the form with changes to save when a tag goes in or out', async () => {
    const screen = await open({ value: [TAGS[2]] });

    expect(screen.form.pristine).toBe(true);
    await screen.click(proposals(screen)[0]);
    expect(screen.form.dirty).toBe(true);

    screen.form.markAsPristine();
    await screen.click(screen.button('remove cafè'));
    expect(screen.form.dirty).toBe(true);
  });

  it('keeps the focus near the tag that is taken out', async () => {
    const screen = await open({ value: [TAGS[0], TAGS[1]] });

    await screen.click(screen.button('remove supermercat'));
    expect(names(screen)).toEqual(['restaurant']);
    expect(document.activeElement).toBe(screen.button('remove restaurant'));

    await screen.click(screen.button('remove restaurant'));
    expect(document.activeElement).toBe(search(screen));
  });

  it('does not go through the search when a tag is taken out: a phone would open its keyboard', async () => {
    const screen = await open({ value: [TAGS[0], TAGS[1]] });
    const focused = vi.fn();

    search(screen).addEventListener('focus', focused);
    await screen.click(screen.button('remove supermercat'));

    expect(focused).not.toHaveBeenCalled();
  });

  it('says that it has to be filled in only while there is no tag', async () => {
    const screen = await open({ value: [TAGS[0]] });

    expect(search(screen).getAttribute('aria-required')).toBe('false');

    await screen.click(screen.button('remove supermercat'));
    expect(search(screen).getAttribute('aria-required')).toBe('true');
  });

  describe('when the form is saved', () => {
    const save = async (screen: FormDriver): Promise<void> => {
      settleTypedTag(screen.control('tags'));
      await screen.submit();
    };

    it('asks for one', async () => {
      const screen = await open();

      search(screen).focus();
      search(screen).blur();
      await screen.settled();
      expect(screen.errors()).toEqual([]);

      await save(screen);
      expect(screen.errors()).toEqual(['no tags']);
    });

    it('takes a text that is the name of a tag', async () => {
      const screen = await open();

      await screen.type(search(screen), 'Cafè ');
      search(screen).blur();
      expect(names(screen)).toEqual([]);

      await save(screen);
      expect(names(screen)).toEqual(['cafè']);
      expect(screen.form.valid).toBe(true);
    });

    it.each(['gimnàs', 'bici'])('does not create or restore «%s» by itself', async text => {
      const screen = await open({ value: [TAGS[0]] });

      await screen.type(search(screen), text);
      await save(screen);

      expect(names(screen)).toEqual(['supermercat']);
      expect(screen.form.valid).toBe(false);
      expect(screen.errors()).toEqual([`half ${text}`]);

      await screen.type(search(screen), '');
      expect(screen.form.valid).toBe(true);
      expect(screen.errors()).toEqual([]);
    });

    it('forgets a text that is already chosen', async () => {
      const screen = await open({ value: [TAGS[0]] });

      await screen.type(search(screen), 'supermercat');
      await save(screen);

      expect(search(screen).value).toBe('');
      expect(names(screen)).toEqual(['supermercat']);
      expect(screen.form.valid).toBe(true);
    });
  });

  it('forgets the text when the form is emptied', async () => {
    const screen = await open({ value: [TAGS[0]] });

    await screen.type(search(screen), 'gimnàs');
    settleTypedTag(screen.control('tags'));
    screen.options.resetModel?.({});
    await screen.settled();

    expect(search(screen).value).toBe('');
    expect(screen.root.querySelectorAll('tracker-tag-chip')).toHaveLength(2);
    expect(screen.errors()).toEqual([]);

    settleTypedTag(screen.control('tags'));
    await screen.submit();
    expect(screen.errors()).toEqual(['no tags']);
  });
});
