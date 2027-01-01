import { DOCUMENT } from '@angular/common';
import { inject, Injectable, Injector, signal } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TranslateService } from '@ngx-translate/core';
import { trackerSessionStore } from '@plastik/tracker/auth/data-access';
import { TrackerExpense } from '@plastik/tracker/entities';
import type { TrackerExpenseEditorService } from '@plastik/tracker/expenses/feature';
import { Subject } from 'rxjs';

/**
 * How long a browser without `requestIdleCallback`, which is Safari, waits before the preload.
 */
const PRELOAD_DELAY_MS = 1500;

/**
 * How long the notice of a failed load stays.
 */
const FAILURE_DURATION_MS = 8000;

/**
 * Loads the sheet of an expense apart: its form fields weigh more than the screen it opens over.
 */
@Injectable({ providedIn: 'root' })
export class ExpenseEditorLoaderService {
  readonly #injector = inject(Injector);
  readonly #snackBar = inject(MatSnackBar);
  readonly #translate = inject(TranslateService);
  readonly #session = inject(trackerSessionStore);
  readonly #view = inject(DOCUMENT).defaultView;

  readonly #isOpening = signal(false);
  /**
   * Whether somebody asked for the sheet and its file is still on its way.
   */
  readonly isOpening = this.#isOpening.asReadonly();

  readonly #changed$ = new Subject<TrackerExpense['id']>();
  /**
   * The id of an expense that the sheet has saved, or whose change was undone.
   */
  readonly changed$ = this.#changed$.asObservable();

  #editor?: TrackerExpenseEditorService;

  /**
   * Loads the sheet once the browser has nothing else to do, so it is there at the first tap.
   */
  preload(): void {
    // Without a connection, or with it back later, the tap itself loads it.
    const load = (): void => void this.#load().catch(() => undefined);

    if (this.#view?.requestIdleCallback) {
      this.#view.requestIdleCallback(load);
    } else {
      this.#view?.setTimeout(load, PRELOAD_DELAY_MS);
    }
  }

  /**
   * Opens the sheet of a new expense. When it is already loaded it opens before returning, which is what
   * makes a phone show its keyboard. When the session ends while it loads, it opens nothing.
   * @returns {Promise<void>} Resolves when the sheet is open, or the notice that it could not be loaded.
   */
  add(): Promise<void> {
    return this.#open(editor => editor.add(), 'expenses.add.failed');
  }

  /**
   * Opens the sheet of an expense.
   * @param {TrackerExpense} expense The expense.
   * @returns {Promise<void>} Resolves when the sheet is open, or the notice that it could not be loaded.
   */
  edit(expense: TrackerExpense): Promise<void> {
    return this.#open(editor => editor.edit(expense), 'expenses.detail.failed');
  }

  /**
   * Opens the sheet of a new expense that says what another one does.
   * @param {TrackerExpense} expense The expense to copy.
   * @returns {Promise<void>} Resolves when the sheet is open, or the notice that it could not be loaded.
   */
  duplicate(expense: TrackerExpense): Promise<void> {
    return this.#open(editor => editor.duplicate(expense), 'expenses.detail.failed');
  }

  /**
   * Opens a sheet, before returning when its file is already here.
   * @param {(editor: TrackerExpenseEditorService) => Promise<void>} open What opens it.
   * @param {string} failureKey What to say when its file does not arrive.
   */
  async #open(
    open: (editor: TrackerExpenseEditorService) => Promise<void>,
    failureKey: string
  ): Promise<void> {
    if (this.#editor) {
      void open(this.#editor);

      return;
    }

    if (this.#isOpening()) {
      return;
    }

    const userId = this.#session.user()?.id;

    this.#isOpening.set(true);

    try {
      const editor = await this.#load();

      if (this.#session.user()?.id === userId) {
        void open(editor);
      }
    } catch {
      this.#snackBar.open(this.#translate.instant(failureKey), undefined, {
        duration: FAILURE_DURATION_MS,
        politeness: 'assertive',
      });
    } finally {
      this.#isOpening.set(false);
    }
  }

  async #load(): Promise<TrackerExpenseEditorService> {
    const { TrackerExpenseEditorService } = await import('@plastik/tracker/expenses/feature');

    if (!this.#editor) {
      this.#editor = this.#injector.get(TrackerExpenseEditorService);
      this.#editor.changed$.subscribe(this.#changed$);
    }

    return this.#editor;
  }
}
