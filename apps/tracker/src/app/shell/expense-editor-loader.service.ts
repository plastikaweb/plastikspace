import { DOCUMENT } from '@angular/common';
import { inject, Injectable, Injector } from '@angular/core';
import { TrackerExpense } from '@plastik/tracker/entities';
import type { TrackerExpenseEditorService } from '@plastik/tracker/expenses/feature';
import { Subject } from 'rxjs';

import { injectLazyPiece } from './lazy-piece';
import { whenIdle } from './when-idle';

/**
 * Loads the sheet of an expense apart: its form fields weigh more than the screen it opens over.
 */
@Injectable({ providedIn: 'root' })
export class ExpenseEditorLoaderService {
  readonly #injector = inject(Injector);
  readonly #view = inject(DOCUMENT).defaultView;
  readonly #editor = injectLazyPiece(async () => {
    const { TrackerExpenseEditorService } = await import('@plastik/tracker/expenses/feature');

    return () => {
      const editor = this.#injector.get(TrackerExpenseEditorService);

      editor.changed$.subscribe(this.#changed$);

      return editor;
    };
  });

  /**
   * Whether somebody asked for the sheet and its file is still on its way.
   */
  readonly isOpening = this.#editor.isOpening;

  readonly #changed$ = new Subject<TrackerExpense['id']>();
  /**
   * The id of an expense that the sheet has saved, or whose change was undone.
   */
  readonly changed$ = this.#changed$.asObservable();

  /**
   * Loads the sheet once the browser has nothing else to do, so it is there at the first tap.
   */
  preload(): void {
    // Without a connection, or with it back later, the tap itself loads it.
    whenIdle(this.#view, () => void this.#editor.load().catch(() => undefined));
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

  #open(
    open: (editor: TrackerExpenseEditorService) => Promise<void>,
    failureKey: string
  ): Promise<void> {
    return this.#editor.use(editor => void open(editor), failureKey);
  }
}
