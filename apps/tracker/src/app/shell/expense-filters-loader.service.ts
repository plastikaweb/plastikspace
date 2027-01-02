import { inject, Injectable, Injector } from '@angular/core';
import type { TrackerExpenseFilterService } from '@plastik/tracker/expenses/feature';

import { injectLazyPiece } from './lazy-piece';

/**
 * Loads the filters of the expenses apart. Their file is the one of the sheet of an expense, which the
 * shell loads in idle time.
 */
@Injectable({ providedIn: 'root' })
export class ExpenseFiltersLoaderService {
  readonly #injector = inject(Injector);
  readonly #filters = injectLazyPiece(async () => {
    const { TrackerExpenseFilterService } = await import('@plastik/tracker/expenses/feature');

    return () => this.#injector.get(TrackerExpenseFilterService);
  });

  /**
   * Whether somebody asked for the filters and their file is still on its way.
   */
  readonly isOpening = this.#filters.isOpening;

  /**
   * Uses the filters, before returning when they are already loaded.
   * @param {(filters: TrackerExpenseFilterService) => void} use What to do with them.
   * @returns {Promise<void>} Resolves when they have been used, or with the notice that they could not be loaded.
   */
  use(use: (filters: TrackerExpenseFilterService) => void): Promise<void> {
    return this.#filters.use(use, 'expenses.filter.failed');
  }
}
