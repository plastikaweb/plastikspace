import { inject, Injectable } from '@angular/core';
import { POCKETBASE_INSTANCE, PocketBaseCrudService } from '@plastik/core/api-pocketbase';
import { TrackerMonthTagTotal, TrackerTag } from '@plastik/tracker/entities';
import { catchError, from, map, Observable } from 'rxjs';

/** The records of `tags`. The API rules keep each user to their own. */
@Injectable({ providedIn: 'root' })
export class TrackerTagsService extends PocketBaseCrudService<TrackerTag> {
  readonly #pocketBase = inject(POCKETBASE_INSTANCE);

  protected override collectionName(): string {
    return 'tags';
  }

  /**
   * Counts the expenses of each tag. The view behind it leaves out the bin and the planned expenses, so
   * a tag that is not here may still have some: ask `hasExpenses`.
   * @returns {Observable<Record<string, number>>} How many expenses each tag has, by its id.
   */
  getUses(): Observable<Record<string, number>> {
    const rows = this.#pocketBase
      .collection('monthly_tag_totals')
      .getFullList<Pick<TrackerMonthTagTotal, 'tag' | 'count'>>({
        fields: 'tag,count',
        requestKey: 'tags_uses',
      });

    return from(rows).pipe(
      map(months =>
        months.reduce<Record<string, number>>((uses, { tag, count }) => {
          uses[tag] = (uses[tag] ?? 0) + count;

          return uses;
        }, {})
      ),
      catchError(error => this.handleError(error))
    );
  }

  /**
   * Whether a tag has any expense, the planned ones and the ones in the bin too.
   * @param {string} id The id of the tag.
   * @returns {Observable<boolean>} True for a tag that cannot be deleted.
   */
  hasExpenses(id: string): Observable<boolean> {
    const page = this.#pocketBase.collection('expenses').getList(1, 1, {
      filter: this.#pocketBase.filter('tags ~ {:id}', { id }),
      fields: 'id',
      skipTotal: true,
      // Two may ask for the same tag at once, and neither cancels the other.
      requestKey: null,
    });

    return from(page).pipe(
      map(({ items }) => items.length > 0),
      catchError(error => this.handleError(error))
    );
  }
}
