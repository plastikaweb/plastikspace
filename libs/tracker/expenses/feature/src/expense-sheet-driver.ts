import { PlatformLocation } from '@angular/common';
import { computed, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MATERIAL_ANIMATIONS } from '@angular/material/core';
import { provideTranslateService } from '@ngx-translate/core';
import { trackerSessionStore } from '@plastik/tracker/auth/data-access';
import { TrackerExpense, TrackerExpensesQuery, TrackerTag } from '@plastik/tracker/entities';
import { TrackerExpenseInput, trackerExpensesStore } from '@plastik/tracker/expenses/data-access';
import {
  TrackerObtainedTag,
  TrackerTagChanges,
  TrackerTagLook,
  TrackerTagRemoval,
  TrackerTagsLoadStatus,
  trackerTagsStore,
  TrackerTagUpdate,
} from '@plastik/tracker/tags/data-access';
import { TrackerPlatformLocation } from '@plastik/tracker/util/platform-location';

import { TrackerExpenseEditorService } from './tracker-expense-editor.service';

/** The day of the tests. */
export const TODAY = '2026-12-28';

const ENTER = 13;

/** What PocketBase gives to every record. */
const SYSTEM_FIELDS = {
  created: new Date('2026-01-01'),
  updated: new Date('2026-01-01'),
  owner: 'user1',
};

/**
 * A tag with invented values.
 * @param {string} name Its name, which is also its id.
 * @param {Partial<TrackerTag>} changes What it has different.
 * @returns {TrackerTag} The tag.
 */
export function createTag(name: string, changes: Partial<TrackerTag> = {}): TrackerTag {
  return {
    ...SYSTEM_FIELDS,
    id: name,
    collectionId: 'tags',
    collectionName: 'tags',
    name,
    color: '',
    icon: '',
    archived: false,
    ...changes,
  };
}

/**
 * An expense with invented values and nothing optional.
 * @param {string} id Its id.
 * @param {Partial<TrackerExpense>} changes What it has different.
 * @returns {TrackerExpense} The expense.
 */
export function createExpense(id: string, changes: Partial<TrackerExpense> = {}): TrackerExpense {
  return {
    ...SYSTEM_FIELDS,
    id,
    collectionId: 'expenses',
    collectionName: 'expenses',
    date: TODAY,
    amountCents: 1000,
    tags: ['menjar'],
    vatLines: null,
    name: '',
    merchant: '',
    paymentMethod: '',
    note: '',
    importBatch: '',
    deletedAt: '',
    ...changes,
  };
}

/**
 * Stands in for the store of the tags. It keeps them in memory and finds them by their name, as the
 * real one does.
 * @param {TrackerTag[]} initial The tags it starts with.
 * @param {TrackerTagsLoadStatus} initialStatus Whether it has read them.
 * @returns {object} The store.
 */
export function createSheetTagsStore(
  initial: TrackerTag[],
  initialStatus: TrackerTagsLoadStatus = 'loaded'
) {
  const tags = signal(initialStatus === 'loaded' ? initial : []);
  const status = signal<TrackerTagsLoadStatus>(initialStatus);
  const change = (id: string, changes: TrackerTagChanges): void =>
    tags.update(all => all.map(tag => (tag.id === id ? { ...tag, ...changes } : tag)));

  return {
    tags,
    status,
    isRead: computed(() => status() === 'loaded' || tags().length > 0),
    uses: signal<Record<string, number> | null>(null),
    load: vi.fn(async (): Promise<void> => {
      const isFirst = tags().length === 0;

      status.set('loading');
      // Long enough for the sheet to paint that they are being read.
      await new Promise(resolve => setTimeout(resolve));

      if (isFirst) {
        tags.set(initial);
      }

      status.set('loaded');
    }),
    obtain: vi.fn(
      async (name: string, look: TrackerTagLook): Promise<TrackerObtainedTag | null> => {
        const found = tags().find(tag => tag.name === name);

        if (found?.archived) {
          change(found.id, { archived: false });

          return { tag: { ...found, archived: false }, origin: 'restored' };
        }

        if (found) {
          return { tag: found, origin: 'existing' };
        }

        const tag = createTag(name, { ...look, id: `id-${name}` });

        tags.update(all => [...all, tag]);

        return { tag, origin: 'created' };
      }
    ),
    update: vi.fn(async (id: string, changes: TrackerTagChanges): Promise<TrackerTagUpdate> => {
      change(id, changes);

      return 'saved';
    }),
    remove: vi.fn(async (id: string): Promise<TrackerTagRemoval> => {
      tags.update(all => all.filter(tag => tag.id !== id));

      return 'removed';
    }),
  };
}

/**
 * Stands in for the store of the expenses. It says yes to everything until a test tells it otherwise.
 * @returns {object} The store.
 */
export function createSheetExpensesStore() {
  let count = 0;

  return {
    today: signal(TODAY),
    query: signal<TrackerExpensesQuery | null>(null),
    create: vi.fn(async (fields: TrackerExpenseInput): Promise<TrackerExpense | null> =>
      createExpense(`new${++count}`, fields)
    ),
    update: vi.fn(
      async (id: string, changes: Partial<TrackerExpenseInput>): Promise<TrackerExpense | null> =>
        createExpense(id, changes)
    ),
    remove: vi.fn(async (_id: string): Promise<boolean> => true),
  };
}

/**
 * Stands in for the session.
 * @returns {object} The store, with somebody signed in.
 */
export function createSessionStore() {
  return { user: signal<{ id: string } | null>({ id: 'user1' }) };
}

/** What stands in for the stores in a test. */
export interface ExpenseStores {
  tags: ReturnType<typeof createSheetTagsStore>;
  expenses: ReturnType<typeof createSheetExpensesStore>;
  session: ReturnType<typeof createSessionStore>;
}

/**
 * Puts the stores of a test in place of the real ones.
 * @param {TrackerTag[]} tags The tags of the user.
 * @param {TrackerTagsLoadStatus} [status] Whether they are read.
 * @returns {ExpenseStores} The stores.
 */
export function provideStores(tags: TrackerTag[], status?: TrackerTagsLoadStatus): ExpenseStores {
  const stores: ExpenseStores = {
    tags: createSheetTagsStore(tags, status),
    expenses: createSheetExpensesStore(),
    session: createSessionStore(),
  };

  TestBed.configureTestingModule({
    providers: [
      provideTranslateService(),
      { provide: trackerTagsStore, useValue: stores.tags },
      { provide: trackerExpensesStore, useValue: stores.expenses },
      { provide: trackerSessionStore, useValue: stores.session },
      // As in the application. The one of the tests does not hear the buttons of the browser.
      { provide: PlatformLocation, useExisting: TrackerPlatformLocation },
      { provide: MATERIAL_ANIMATIONS, useValue: { animationsDisabled: true } },
    ],
  });

  return stores;
}

/** What the specs of this library ask the sheet and its notices. The application does not import it. */
export interface ExpenseSheetDriver extends ExpenseStores {
  editor: TrackerExpenseEditorService;
  /** The sheet that is open, or null. */
  sheet(): HTMLElement | null;
  /** A text box of the sheet, by the key of its label. */
  field(label: string): HTMLInputElement;
  /** A button by the key of its text or of its label, in the sheet or over it. */
  button(key: string): HTMLButtonElement;
  hasText(key: string): boolean;
  /** The errors that the fields show. */
  errors(): string[];
  /** The names of the tags that were chosen. */
  chosenTags(): string[];
  type(label: string, text: string): Promise<void>;
  /** Writes a tag and takes what the list has first, or a new one. */
  addTag(name: string): Promise<void>;
  click(key: string): Promise<void>;
  /** Lets go what a test held back, and paints. */
  settle(): Promise<void>;
}

/**
 * The text of an element, without its icons and with its spaces collapsed.
 * @param {Element} element The element.
 * @returns {string} The text.
 */
export function cleanText(element: Element): string {
  const copy = element.cloneNode(true) as Element;

  copy.querySelectorAll('mat-icon').forEach(icon => icon.remove());

  return copy.textContent?.replace(/\s+/g, ' ').trim() ?? '';
}

/**
 * Prepares the service that opens the sheet, over stores in memory. The texts are their keys.
 * @param {TrackerTag[]} tags The tags of the user.
 * @param {TrackerTagsLoadStatus} [status] Whether they are read when the service starts.
 * @returns {ExpenseSheetDriver} The sheet, still closed.
 */
export function prepareSheet(
  tags: TrackerTag[] = [createTag('menjar'), createTag('casa')],
  status?: TrackerTagsLoadStatus
): ExpenseSheetDriver {
  const stores = provideStores(tags, status);
  const all = <T extends HTMLElement>(selector: string): T[] => [
    ...document.querySelectorAll<T>(selector),
  ];

  const driver: ExpenseSheetDriver = {
    ...stores,
    editor: TestBed.inject(TrackerExpenseEditorService),
    sheet: () => document.querySelector<HTMLElement>('tracker-expense-sheet'),
    field(label) {
      const field = all('mat-form-field')
        .find(({ textContent }) => textContent?.includes(label))
        ?.querySelector<HTMLInputElement>('input, textarea');

      if (!field) throw new Error(`No field ${label}`);

      return field;
    },
    button(key) {
      const button = all<HTMLButtonElement>('button').find(
        element => (element.getAttribute('aria-label') ?? cleanText(element)) === key
      );

      if (!button) throw new Error(`No button ${key}`);

      return button;
    },
    hasText: key => !!document.body.textContent?.includes(key),
    errors: () => all('tracker-expense-sheet mat-error').map(cleanText),
    chosenTags: () => all('tracker-expense-sheet tracker-tag-chip').map(cleanText),
    async type(label, text) {
      const field = driver.field(label);

      field.focus();
      field.value = text;
      field.dispatchEvent(new Event('input', { bubbles: true }));
      await driver.settle();
    },
    async addTag(name) {
      await driver.type('fields.tags.label', name);

      const event = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });

      // Material reads the code of the key, and the constructor leaves it at 0.
      Object.defineProperty(event, 'keyCode', { value: ENTER });
      driver.field('fields.tags.label').dispatchEvent(event);
      await driver.settle();
    },
    async click(key) {
      driver.button(key).click();
      await driver.settle();
    },
    async settle() {
      // Not `whenStable()`: it would wait for an answer that a test keeps out.
      for (let turn = 0; turn < 4; turn++) {
        TestBed.tick();
        await new Promise(resolve => setTimeout(resolve));
      }
    },
  };

  return driver;
}
