import { TestBed } from '@angular/core/testing';
import { TrackerExpensesQuery } from '@plastik/tracker/entities';
import { TrackerExpensesService } from '@plastik/tracker/expenses/data-access';
import { onlyPeriod, TrackerExpensesFilter } from '@plastik/tracker/util';
import { Observable, of } from 'rxjs';

import { cleanText, createTag, ExpenseStores, provideStores } from '../expense-sheet-driver';
import { TrackerExpenseFilterService } from '../tracker-expense-filter.service';

/** The filter of the month of the tests, with nothing else. */
export const DECEMBER: TrackerExpensesFilter = onlyPeriod({ kind: 'month', month: '2026-12' });

/** What the specs of the filters ask them. The application does not import it. */
export interface FiltersDriver extends ExpenseStores {
  filters: TrackerExpenseFilterService;
  countExpenses: ReturnType<
    typeof vi.fn<(query: TrackerExpensesQuery, requestKey?: string) => Observable<number>>
  >;
  /** What took the focus before them. */
  opener: HTMLButtonElement;
  sheet(): HTMLElement | null;
  /** A text box by the key of its label. */
  field(label: string): HTMLInputElement;
  /** A button by the key of its text or of its label, null when there is none. */
  button(key: string): HTMLButtonElement | null;
  click(key: string): Promise<void>;
  /** The texts of the errors that show. */
  errors(): string[];
  /** Writes in a text box, without leaving it. */
  write(label: string, text: string): Promise<void>;
  /** Writes in a text box and leaves it. */
  type(label: string, text: string): Promise<void>;
  /** Writes a tag and takes the first one of the list. */
  addTag(label: string, name: string): Promise<void>;
  settle(): Promise<void>;
}

const ENTER = 13;

/**
 * Prepares the service of the filters, over stores in memory. The texts are their keys.
 * @returns {FiltersDriver} The filters, still closed.
 */
export function prepareFilters(): FiltersDriver {
  const stores = provideStores(['menjar', 'casa', 'llar'].map(name => createTag(name)));
  const countExpenses: FiltersDriver['countExpenses'] = vi.fn(() => of(7));

  TestBed.configureTestingModule({
    providers: [{ provide: TrackerExpensesService, useValue: { countExpenses } }],
  });

  const opener = document.body.appendChild(document.createElement('button'));
  const all = <T extends HTMLElement>(selector: string): T[] => [
    ...document.querySelectorAll<T>(selector),
  ];

  opener.textContent = 'opener';
  opener.focus();

  const driver: FiltersDriver = {
    ...stores,
    filters: TestBed.inject(TrackerExpenseFilterService),
    countExpenses,
    opener,
    sheet: () => document.querySelector<HTMLElement>('tracker-expense-filter-sheet'),
    field(label) {
      const field = all('mat-form-field')
        .find(element => element.querySelector('mat-label')?.textContent?.includes(label))
        ?.querySelector<HTMLInputElement>('input');

      if (!field) throw new Error(`No field ${label}`);

      return field;
    },
    button: key =>
      all<HTMLButtonElement>('button').find(
        element => (element.getAttribute('aria-label') ?? cleanText(element)) === key
      ) ?? null,
    async click(key) {
      const button = driver.button(key);

      if (!button) throw new Error(`No button ${key}`);

      button.click();
      await driver.settle();
    },
    errors: () => all('mat-error').map(cleanText),
    async write(label, text) {
      const field = driver.field(label);

      field.focus();
      field.value = text;
      field.dispatchEvent(new Event('input', { bubbles: true }));
      await driver.settle();
    },
    async type(label, text) {
      await driver.write(label, text);

      const field = driver.field(label);

      field.dispatchEvent(new Event('change', { bubbles: true }));
      field.blur();
      await driver.settle();
    },
    async addTag(label, name) {
      await driver.write(label, name);

      const event = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });

      // Material reads the code of the key, and the constructor leaves it at 0.
      Object.defineProperty(event, 'keyCode', { value: ENTER });
      driver.field(label).dispatchEvent(event);
      await driver.settle();
    },
    async settle() {
      for (let turn = 0; turn < 4; turn++) {
        TestBed.tick();
        await new Promise(resolve => setTimeout(resolve));
      }
    },
  };

  return driver;
}
