import { inject, Injectable } from '@angular/core';
import { POCKETBASE_INSTANCE, PocketBaseCrudService } from '@plastik/core/api-pocketbase';
import { TrackerExpense } from '@plastik/tracker/entities';
import { map, Observable } from 'rxjs';

import { NOT_IN_BIN, trackerExpensesFilter, TrackerExpensesQuery } from './tracker-expenses-filter';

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
   * @param {TrackerExpensesQuery} query The ranges.
   * @returns {Observable<TrackerExpense[]>} The expenses, each one once.
   */
  getExpenses(query: TrackerExpensesQuery): Observable<TrackerExpense[]> {
    const filter = trackerExpensesFilter(query, (expression, params) =>
      this.#pocketBase.filter(expression, params)
    );

    // The SDK reads in pages: an expense added between two of them moves one to the next page, where it
    // comes again.
    return this.getFullList({ filter, sort: '-date,-created,-id' }).pipe(
      map(expenses => [...new Map(expenses.map(expense => [expense.id, expense])).values()])
    );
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
}
