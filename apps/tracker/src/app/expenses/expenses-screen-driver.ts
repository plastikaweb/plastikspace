import { BreakpointObserver } from '@angular/cdk/layout';
import { APP_BASE_HREF, PlatformLocation, registerLocaleData } from '@angular/common';
import localeCa from '@angular/common/locales/ca';
import { LOCALE_ID, runInInjectionContext, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MATERIAL_ANIMATIONS } from '@angular/material/core';
import { provideRouter, Router, withRouterConfig } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import {
  provideTranslateCompiler,
  provideTranslateService,
  TranslateService,
} from '@ngx-translate/core';
import { trackerSessionStore } from '@plastik/tracker/auth/data-access';
import {
  TRACKER_PATHS,
  TRACKER_URLS,
  TrackerExpense,
  TrackerExpensesQuery,
  TrackerTag,
} from '@plastik/tracker/entities';
import {
  TrackerExpensesService,
  trackerExpensesStore,
} from '@plastik/tracker/expenses/data-access';
import { trackerTagsStore } from '@plastik/tracker/tags/data-access';
import { TrackerPlatformLocation } from '@plastik/tracker/util/platform-location';
import { TranslateFormatJsCompiler } from 'ngx-translate-formatjs-compiler';
import { BehaviorSubject, Observable, of, Subject } from 'rxjs';

import ca from '../../../public/i18n/ca.json';
import { TrackerBinComponent } from '../bin/tracker-bin.component';
import { focusMainOnNavigation } from '../focus-main-on-navigation';
import { ExpenseEditorLoaderService } from '../shell/expense-editor-loader.service';
import { createTag } from '../testing/records';
import { createAppExpensesStore, createAppTagsStore } from '../testing/store-stand-ins';
import { textOf } from '../testing/text-of';
import { TrackerExpensesComponent } from './tracker-expenses.component';

registerLocaleData(localeCa);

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
  expenses: ReturnType<typeof createAppExpensesStore>;
  tags: ReturnType<typeof createAppTagsStore>;
  loader: ReturnType<typeof createEditorLoader>;
  session: { user: ReturnType<typeof signal<{ id: string } | null>> };
  /** Counts what passes a filter on other dates. It finds none. */
  countExpenses: ReturnType<
    typeof vi.fn<(query: TrackerExpensesQuery, requestKey?: string) => Observable<number>>
  >;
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
  /** Whether the filters fit next to the list. */
  setWide(isWide: boolean): Promise<void>;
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
  /** Opens it on a computer, where the filters go next to the list. */
  isWide?: boolean;
  /** Changes what stands in for the stores before the screen opens. */
  before?: (stores: Pick<ExpensesScreenDriver, 'expenses' | 'tags'>) => void;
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
  isWide = false,
  before,
}: ExpensesScreenOptions = {}): Promise<ExpensesScreenDriver> {
  const stores = { expenses: createAppExpensesStore(expenses), tags: createAppTagsStore(tags) };
  const loader = createEditorLoader();
  const session = { user: signal<{ id: string } | null>({ id: 'user1' }) };

  const width$ = new BehaviorSubject({ matches: isWide, breakpoints: {} });
  const countExpenses: ExpensesScreenDriver['countExpenses'] = vi.fn(() => of(0));

  before?.(stores);
  TestBed.configureTestingModule({
    providers: [
      provideRouter(
        [
          { path: TRACKER_PATHS.expenses, component: TrackerExpensesComponent },
          { path: TRACKER_PATHS.bin, component: TrackerBinComponent },
          { path: TRACKER_PATHS.more, children: [] },
        ],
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
      { provide: TrackerExpensesService, useValue: { countExpenses } },
      { provide: BreakpointObserver, useValue: { observe: () => width$ } },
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
    countExpenses,
    async setWide(matches) {
      width$.next({ matches, breakpoints: {} });
      await driver.settle();
    },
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
