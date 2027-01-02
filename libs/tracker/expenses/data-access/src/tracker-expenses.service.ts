import { inject, Injectable } from '@angular/core';
import { POCKETBASE_INSTANCE, PocketBaseCrudService } from '@plastik/core/api-pocketbase';
import { TrackerExpense, TrackerExpensesQuery } from '@plastik/tracker/entities';
import { map, Observable } from 'rxjs';

import { expiredInBinFilter, IN_BIN } from './tracker-expenses-bin';
import { NOT_IN_BIN, trackerExpensesFilter } from './tracker-expenses-filter';

/** The records of `expenses`. The API rules keep each user to their own. */
@Injectable({ providedIn: 'root' })
export class TrackerExpensesService extends PocketBaseCrudService<TrackerExpense> {
  readonly #pocketBase = inject(POCKETBASE_INSTANCE);

  protected override collectionName(): string {
    return 'expenses';
  }

  /**
   * Reads every expense of a query, the latest first. It asks for them all because PocketBase adds up
   * nothing over a filter, and the total of one page is not the total.
   *
   * A second call cancels the one in flight.
   * @param {TrackerExpensesQuery} query The ranges and the tags.
   * @returns {Observable<TrackerExpense[]>} The expenses, each one once.
   */
  getExpenses(query: TrackerExpensesQuery): Observable<TrackerExpense[]> {
    return this.getFullList({
      filter: this.#filterOf(query),
      sort: '-date,-created,-id',
    }).pipe(map(withoutRepeated));
  }

  /**
   * Counts the expenses of a query without reading them, the planned ones too, as the list shows them.
   *
   * A second call with the same key cancels the one in flight, and none cancels a read of the list.
   * @param {TrackerExpensesQuery} query The ranges and the tags.
   * @param {string} [requestKey] One of its own for each place that counts.
   * @returns {Observable<number>} How many there are.
   */
  countExpenses(query: TrackerExpensesQuery, requestKey = 'expenses_count'): Observable<number> {
    return this.getList({
      filter: this.#filterOf(query),
      perPage: 1,
      requestKey,
    }).pipe(map(({ totalItems }) => totalItems));
  }

  /**
   * Whether there is any expense out of the bin, whatever its date.
   * @returns {Observable<boolean>} True with one at least.
   */
  hasAnyExpense(): Observable<boolean> {
    return this.getList({
      filter: NOT_IN_BIN,
      perPage: 1,
      skipTotal: true,
      requestKey: 'expenses_any',
    }).pipe(map(({ items }) => items.length > 0));
  }

  /**
   * Reads the whole bin, the last expense deleted first.
   * @param {string} requestKey What tells this read from the others. A second one with the same key
   * cancels the one in flight.
   * @returns {Observable<TrackerExpense[]>} The expenses, the ones whose time is over too.
   */
  getBin(requestKey: string): Observable<TrackerExpense[]> {
    return this.getFullList({
      filter: IN_BIN,
      sort: '-deletedAt,-updated,-id',
      requestKey,
    }).pipe(map(withoutRepeated));
  }

  /**
   * Reads what has been in the bin for too long.
   * @param {string} today Today, as `YYYY-MM-DD`.
   * @returns {Observable<TrackerExpense[]>} The expenses.
   */
  getExpiredInBin(today: string): Observable<TrackerExpense[]> {
    return this.getFullList({
      filter: expiredInBinFilter(today, (expression, params) =>
        this.#pocketBase.filter(expression, params)
      ),
      requestKey: 'expenses_bin_expired',
    });
  }

  #filterOf(query: TrackerExpensesQuery): string {
    return trackerExpensesFilter(query, (expression, params) =>
      this.#pocketBase.filter(expression, params)
    );
  }
}

/**
 * Leaves each expense once. The SDK reads in pages: an expense added between two of them moves one to
 * the next page, where it comes again.
 * @param {TrackerExpense[]} expenses What the SDK read.
 * @returns {TrackerExpense[]} The same ones, in the same order.
 */
function withoutRepeated(expenses: TrackerExpense[]): TrackerExpense[] {
  return [...new Map(expenses.map(expense => [expense.id, expense])).values()];
}
