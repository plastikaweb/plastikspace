import { APP_BASE_HREF, PlatformLocation } from '@angular/common';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MATERIAL_ANIMATIONS } from '@angular/material/core';
import { provideRouter, Router, withRouterConfig } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { TrackerTag } from '@plastik/tracker/entities';
import {
  TrackerTagChanges,
  TrackerTagLook,
  TrackerTagRemoval,
  trackerTagsStore,
  TrackerTagsLoadStatus,
  TrackerTagUpdate,
} from '@plastik/tracker/tags/data-access';
import { TrackerPlatformLocation } from '@plastik/tracker/util/platform-location';

import { trackerTagsFeatureRoutes } from './tracker-tags-feature.routes';

/**
 * A tag with invented values.
 * @param {string} name Its name, which is also its id.
 * @param {Partial<TrackerTag>} changes What it has different.
 * @returns {TrackerTag} The tag.
 */
export function createTag(name: string, changes: Partial<TrackerTag> = {}): TrackerTag {
  return {
    id: name,
    collectionId: 'tags',
    collectionName: 'tags',
    created: new Date('2026-01-01'),
    updated: new Date('2026-01-01'),
    owner: 'user1',
    name,
    color: '',
    icon: '',
    archived: false,
    ...changes,
  };
}

/**
 * Stands in for the store. It keeps its tags in memory, and its methods can be told to answer
 * otherwise.
 * @param {TrackerTag[]} initial The tags it starts with.
 * @param {Record<string, number> | null} counts How many expenses each one has, by id. Null when they
 * are not known.
 * @returns {object} The store.
 */
export function createTagsScreenStore(
  initial: TrackerTag[],
  counts: Record<string, number> | null = {}
) {
  const tags = signal(initial);

  return {
    tags,
    uses: signal<Record<string, number> | null>(counts),
    status: signal<TrackerTagsLoadStatus>('loaded'),
    activeTags: () => tags().filter(({ archived }) => !archived),
    archivedTags: () => tags().filter(({ archived }) => archived),
    load: vi.fn(async () => undefined),
    hasExpenses: vi.fn(async (_id: string): Promise<boolean | null> => false),
    create: vi.fn(async (name: string, look: TrackerTagLook): Promise<TrackerTag | null> => {
      const created = createTag(name, { ...look, id: `${name}-again` });

      tags.update(all => [...all, created]);

      return created;
    }),
    update: vi.fn(async (id: string, changes: TrackerTagChanges): Promise<TrackerTagUpdate> => {
      tags.update(all => all.map(tag => (tag.id === id ? { ...tag, ...changes } : tag)));

      return 'saved';
    }),
    remove: vi.fn(async (id: string): Promise<TrackerTagRemoval> => {
      tags.update(all => all.filter(tag => tag.id !== id));

      return 'removed';
    }),
  };
}

export type TagsStoreStub = ReturnType<typeof createTagsScreenStore>;

/**
 * What the specs of this library ask the screen, its sheet and its notices. No code of the application
 * imports this file.
 */
export interface TagsScreenDriver {
  /** The names of the rows, in order. */
  rows(): string[];
  row(id: string): HTMLButtonElement;
  find<T extends HTMLElement = HTMLElement>(selector: string): T | null;
  /** A button by its text or its label, in the screen or over it. */
  button(name: string): HTMLButtonElement;
  hasButton(name: string): boolean;
  text(selector: string): string;
  click(target: HTMLElement): Promise<void>;
  type(field: HTMLInputElement, text: string): Promise<void>;
  open(id: string): Promise<HTMLElement>;
  settle(): Promise<void>;
  /** Goes to another screen. */
  leave(): Promise<void>;
}

/**
 * Opens the screen with its real routes, so the providers they give are under test too.
 * @param {TagsStoreStub} store What stands in for the store.
 * @param {Record<string, string>} texts The texts that a test reads, by key. The others are their keys.
 * @returns {Promise<TagsScreenDriver>} The screen, painted.
 */
export async function openTagsScreen(
  store: TagsStoreStub,
  texts: Record<string, string> = {}
): Promise<TagsScreenDriver> {
  TestBed.configureTestingModule({
    providers: [
      provideRouter(
        [
          { path: 'other', children: [] },
          { path: '', children: trackerTagsFeatureRoutes },
        ],
        withRouterConfig({ onSameUrlNavigation: 'reload' })
      ),
      // As in the application. The one of the tests does not hear the buttons of the browser.
      { provide: APP_BASE_HREF, useValue: '/' },
      { provide: PlatformLocation, useExisting: TrackerPlatformLocation },
      provideTranslateService(),
      { provide: trackerTagsStore, useValue: store },
      { provide: MATERIAL_ANIMATIONS, useValue: { animationsDisabled: true } },
    ],
  });

  const translate = TestBed.inject(TranslateService);

  translate.setTranslation('ca', texts);
  translate.use('ca');

  const harness = await RouterTestingHarness.create('/');
  // The shell of the application gives it. Around the root and not on it: Angular finds the root by its
  // id to take it away after each test.
  const main = document.createElement('main');

  document.getElementById('mainContent')?.remove();
  main.id = 'mainContent';
  main.tabIndex = -1;
  main.append(harness.fixture.nativeElement as HTMLElement);
  document.body.append(main);

  const findButton = (name: string): HTMLButtonElement | undefined =>
    [...document.querySelectorAll('button')].find(
      button => button.getAttribute('aria-label') === name || button.textContent?.trim() === name
    );

  const driver: TagsScreenDriver = {
    rows: () =>
      [...main.querySelectorAll<HTMLElement>('[data-tag-id]')].map(
        row => row.dataset['tagId'] ?? ''
      ),
    row(id) {
      const row = main.querySelector<HTMLButtonElement>(`[data-tag-id="${id}"]`);

      if (!row) throw new Error(`No row for ${id}`);

      return row;
    },
    find: <T extends HTMLElement = HTMLElement>(selector: string) =>
      document.querySelector<T>(selector),
    button(name) {
      const button = findButton(name);

      if (!button) throw new Error(`No button ${name}`);

      return button;
    },
    hasButton: name => !!findButton(name),
    text: selector => document.querySelector(selector)?.textContent?.trim() ?? '',
    async click(target) {
      target.click();
      await driver.settle();
    },
    async type(field, text) {
      field.value = text;
      field.dispatchEvent(new Event('input'));
      await driver.settle();
    },
    async open(id) {
      await driver.click(driver.row(id));

      const sheet = document.querySelector<HTMLElement>('tracker-tag-sheet');

      if (!sheet) throw new Error('The sheet did not open');

      return sheet;
    },
    async leave() {
      await TestBed.inject(Router).navigateByUrl('/other');
      await driver.settle();
    },
    async settle() {
      // The first turns let what was asked end, and the last ones what that started, such as a closing.
      // Not `whenStable()`: it would wait for an answer that a test keeps out.
      for (let turn = 0; turn < 3; turn++) {
        await new Promise(resolve => setTimeout(resolve));
        harness.detectChanges();
        TestBed.tick();
      }
    },
  };

  await driver.settle();

  return driver;
}
