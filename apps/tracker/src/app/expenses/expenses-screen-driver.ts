import { APP_BASE_HREF, PlatformLocation, registerLocaleData } from '@angular/common';
import localeCa from '@angular/common/locales/ca';
import { computed, LOCALE_ID, runInInjectionContext, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MATERIAL_ANIMATIONS } from '@angular/material/core';
import {
  provideRouter,
  Router,
  withComponentInputBinding,
  withRouterConfig,
} from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import {
  provideTranslateCompiler,
  provideTranslateService,
  TranslateService,
} from '@ngx-translate/core';
import { trackerSessionStore } from '@plastik/tracker/auth/data-access';
import { TRACKER_PATHS, TRACKER_URLS, TrackerExpense, TrackerTag } from '@plastik/tracker/entities';
import {
  TrackerBinEmptying,
  TrackerExpenseInput,
  TrackerExpensesLoadStatus,
  TrackerExpensesQuery,
  trackerExpensesStore,
} from '@plastik/tracker/expenses/data-access';
import { TrackerTagsLoadStatus, trackerTagsStore } from '@plastik/tracker/tags/data-access';
import { isPlannedExpense, totalExpenseCents } from '@plastik/tracker/util';
import { TrackerPlatformLocation } from '@plastik/tracker/util/platform-location';
import { TranslateFormatJsCompiler } from 'ngx-translate-formatjs-compiler';
import { Subject } from 'rxjs';

import ca from '../../../public/i18n/ca.json';
import { TrackerBinComponent } from '../bin/tracker-bin.component';
import { focusMainOnNavigation } from '../focus-main-on-navigation';
import { ExpenseEditorLoaderService } from '../shell/expense-editor-loader.service';
import { TrackerExpensesComponent } from './tracker-expenses.component';

registerLocaleData(localeCa);

/** The day of the tests, a Monday. */
export const TODAY = '2026-12-28';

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
 * An expense with invented values and nothing optional but its concept, which is its id.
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
    name: id,
    merchant: '',
    paymentMethod: '',
    note: '',
    importBatch: '',
    deletedAt: '',
    ...changes,
  };
}

/**
 * Stands in for the store of the expenses. It keeps them in memory, the bin too, and shows the ones of
 * the query, as the real one does.
 * @param {TrackerExpense[]} initial Every expense of the user, the latest first.
 * @returns {object} The store.
 */
export function createExpensesStore(initial: TrackerExpense[]) {
  const all = signal(initial);
  const today = signal(TODAY);
  const query = signal<TrackerExpensesQuery | null>(null);
  const status = signal<TrackerExpensesLoadStatus>('idle');
  const isRead = signal(false);
  const expenses = computed(() => {
    const { from, to } = query() ?? {};

    return all().filter(
      ({ date, deletedAt }) => isRead() && !deletedAt && date >= (from ?? '') && date <= (to ?? '9')
    );
  });
  const answer = { next: 'loaded' as TrackerExpensesLoadStatus };
  const binStatus = signal<TrackerExpensesLoadStatus>('idle');
  const isBinRead = signal(false);
  const binnedExpenses = computed(() =>
    all().filter(({ deletedAt }) => isBinRead() && deletedAt !== '')
  );
  const finish = (): void => {
    status.set(answer.next);
    isRead.update(was => was || answer.next === 'loaded');
  };

  return {
    all,
    /** How the next loads end. With `loading` they do not. */
    answer,
    today,
    query,
    status,
    isRead,
    expenses,
    hasNoExpenses: computed(() => isRead() && !all().some(({ deletedAt }) => !deletedAt)),
    spentExpenses: computed(() => expenses().filter(one => !isPlannedExpense(one, today()))),
    plannedExpenses: computed(() => expenses().filter(one => isPlannedExpense(one, today()))),
    totalCents: computed(() => totalExpenseCents(expenses(), today())),
    load: vi.fn(async (asked: TrackerExpensesQuery) => {
      isRead.set(false);
      query.set(asked);
      finish();
    }),
    reload: vi.fn(async () => finish()),
    binnedExpenses,
    binStatus,
    isBinRead,
    loadBin: vi.fn(async () => {
      binStatus.set(answer.next);
      isBinRead.update(was => was || answer.next === 'loaded');
    }),
    emptyBin: vi.fn(async (ids: readonly string[]): Promise<TrackerBinEmptying> => {
      all.update(list => list.filter(({ id }) => !ids.includes(id)));

      return { deleted: ids.length, failed: 0 };
    }),
    purgeExpired: vi.fn(async () => undefined),
    create: vi.fn(async (_fields: TrackerExpenseInput): Promise<TrackerExpense | null> => null),
    remove: vi.fn(async (_id: string): Promise<boolean> => true),
    update: vi.fn(
      async (id: string, changes: Partial<TrackerExpenseInput>): Promise<TrackerExpense | null> => {
        all.update(list => list.map(one => (one.id === id ? { ...one, ...changes } : one)));

        return all().find(one => one.id === id) ?? null;
      }
    ),
  };
}

/**
 * Stands in for the store of the tags.
 * @param {TrackerTag[]} initial The tags of the user.
 * @returns {object} The store.
 */
export function createTagsStore(initial: TrackerTag[]) {
  return {
    tags: signal(initial),
    status: signal<TrackerTagsLoadStatus>('loaded'),
    uses: signal<Record<string, number> | null>(null),
    load: vi.fn(async () => undefined),
  };
}

/**
 * Stands in for what loads the sheet of an expense.
 * @returns {object} The loader.
 */
export function createEditorLoader() {
  return {
    isOpening: signal(false),
    changed$: new Subject<string>(),
    add: vi.fn(async () => undefined),
    edit: vi.fn(async (_expense: TrackerExpense) => undefined),
    duplicate: vi.fn(async (_expense: TrackerExpense) => undefined),
  };
}

/** What the specs ask the screen, its detail and its notices. */
export interface ExpensesScreenDriver {
  expenses: ReturnType<typeof createExpensesStore>;
  tags: ReturnType<typeof createTagsStore>;
  loader: ReturnType<typeof createEditorLoader>;
  session: { user: ReturnType<typeof signal<{ id: string } | null>> };
  router: Router;
  main: HTMLElement;
  /** The ids of the rows, in order, the folded ones too. */
  rows(): string[];
  row(id: string): HTMLButtonElement;
  detail(): HTMLElement | null;
  /** A button by its text or its label, in the screen or over it. */
  button(name: string): HTMLButtonElement;
  hasText(text: string): boolean;
  click(target: HTMLElement | string): Promise<void>;
  /** Opens the detail of an expense and presses one of its buttons. */
  choose(id: string, name: string): Promise<void>;
  settle(): Promise<void>;
}

/** How a test starts. */
export interface ExpensesScreenOptions {
  expenses?: TrackerExpense[];
  tags?: TrackerTag[];
  url?: string;
  /** Uses the real loader, with the real sheet. */
  hasRealLoader?: boolean;
  /** Writes the texts of the application instead of their keys. */
  hasRealTexts?: boolean;
  /** Changes what stands in for the stores before the screen opens. */
  before?: (stores: Pick<ExpensesScreenDriver, 'expenses' | 'tags'>) => void;
}

/**
 * The text of an element without the names of its icons. Elements side by side are a space apart, as a
 * screen reader says them: here they are all cells, or items of a flex or a grid.
 * @param {Element} element The element.
 * @returns {string} The text, in one line.
 */
export function textOf(element: Element): string {
  const copy = element.cloneNode(true) as Element;

  copy.querySelectorAll('mat-icon').forEach(icon => icon.remove());
  copy.querySelectorAll('* + *').forEach(sibling => {
    const previous = sibling.previousElementSibling as Element;
    let between = previous.nextSibling;

    while (between?.nodeType === Node.COMMENT_NODE) {
      between = between.nextSibling;
    }

    if (between === sibling) {
      sibling.before(' ');
    }
  });

  return copy.textContent?.replace(/\s+/g, ' ').trim() ?? '';
}

/**
 * Opens the screen with a router, over stores in memory, with the bin next to it. The texts are their keys.
 * @param {ExpensesScreenOptions} options How it starts.
 * @returns {Promise<ExpensesScreenDriver>} The screen, painted.
 */
export async function openExpensesScreen({
  expenses = [],
  tags = [createTag('menjar'), createTag('casa')],
  url = TRACKER_URLS.expenses,
  hasRealLoader = false,
  hasRealTexts = false,
  before,
}: ExpensesScreenOptions = {}): Promise<ExpensesScreenDriver> {
  const stores = { expenses: createExpensesStore(expenses), tags: createTagsStore(tags) };
  const loader = createEditorLoader();
  const session = { user: signal<{ id: string } | null>({ id: 'user1' }) };

  before?.(stores);
  TestBed.configureTestingModule({
    providers: [
      provideRouter(
        [
          { path: TRACKER_PATHS.expenses, component: TrackerExpensesComponent },
          { path: TRACKER_PATHS.bin, component: TrackerBinComponent },
          { path: TRACKER_PATHS.more, children: [] },
        ],
        withComponentInputBinding(),
        withRouterConfig({ onSameUrlNavigation: 'reload' })
      ),
      // As in the application. The one of the tests does not hear the buttons of the browser.
      { provide: APP_BASE_HREF, useValue: '/' },
      { provide: PlatformLocation, useExisting: TrackerPlatformLocation },
      { provide: LOCALE_ID, useValue: 'ca' },
      provideTranslateService(
        hasRealTexts ? { compiler: provideTranslateCompiler(TranslateFormatJsCompiler) } : {}
      ),
      { provide: trackerExpensesStore, useValue: stores.expenses },
      { provide: trackerTagsStore, useValue: stores.tags },
      { provide: trackerSessionStore, useValue: session },
      { provide: MATERIAL_ANIMATIONS, useValue: { animationsDisabled: true } },
      hasRealLoader ? [] : { provide: ExpenseEditorLoaderService, useValue: loader },
    ],
  });

  if (hasRealTexts) {
    const translate = TestBed.inject(TranslateService);

    translate.setTranslation('ca', ca);
    translate.use('ca');
  }

  const router = TestBed.inject(Router);
  const harness = await RouterTestingHarness.create();

  // From the component around the outlet, as in the application: its focus comes after the one of the screen.
  runInInjectionContext(harness.fixture.debugElement.injector, focusMainOnNavigation);
  await harness.navigateByUrl(url);

  // The shell of the application gives it. Around the root and not on it: Angular finds the root by its
  // id to take it away after each test.
  const main = document.createElement('main');

  document.getElementById('mainContent')?.remove();
  main.id = 'mainContent';
  main.tabIndex = -1;
  main.append(harness.fixture.nativeElement as HTMLElement);
  document.body.append(main);

  const driver: ExpensesScreenDriver = {
    ...stores,
    loader,
    session,
    router,
    main,
    rows: () =>
      [...main.querySelectorAll<HTMLElement>('[data-expense-id]')].map(
        row => row.dataset['expenseId'] ?? ''
      ),
    row(id) {
      const row = main.querySelector<HTMLButtonElement>(`[data-expense-id="${id}"]`);

      if (!row) throw new Error(`No row for ${id}`);

      return row;
    },
    detail: () => document.querySelector<HTMLElement>('tracker-expense-detail'),
    button(name) {
      const button = [...document.querySelectorAll('button')].find(
        element => (element.getAttribute('aria-label') ?? textOf(element)) === name
      );

      if (!button) throw new Error(`No button ${name}`);

      return button;
    },
    hasText: text => !!document.body.textContent?.includes(text),
    async click(target) {
      (typeof target === 'string' ? driver.button(target) : target).click();
      await driver.settle();
    },
    async choose(id, name) {
      await driver.click(driver.row(id));
      await driver.click(name);
    },
    async settle() {
      // Not `whenStable()`: it would wait for an answer that a test keeps out.
      for (let turn = 0; turn < 4; turn++) {
        await new Promise(resolve => setTimeout(resolve));
        harness.detectChanges();
        TestBed.tick();
      }
    },
  };

  await driver.settle();

  return driver;
}
