import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { MatButton } from '@angular/material/button';
import { TranslatePipe } from '@ngx-translate/core';
import { TrackerExpensesService } from '@plastik/tracker/expenses/data-access';
import { TrackerStateBlockComponent } from '@plastik/tracker/ui';
import { filterQuery, TrackerExpensesFilter } from '@plastik/tracker/util';
import { of } from 'rxjs';

/** Its own, so that it does not cancel the count of the sheet of the filters. */
const REQUEST_KEY = 'expenses_count_elsewhere';

/**
 * What the list shows when no expense of its period passes its filters. When there are some on other
 * dates, it offers them.
 */
@Component({
  selector: 'tracker-no-results',
  imports: [MatButton, TrackerStateBlockComponent, TranslatePipe],
  template: `
    @if (!elsewhere.isLoading()) {
      @if (count(); as count) {
        <tracker-state-block
          icon="search_off"
          [body]="'expenses.filter.none.elsewhere' | translate: { count }"
          [heading]="'expenses.filter.none.title' | translate"
          [headingLevel]="3">
          <button matButton="filled" type="button" (click)="allAsked.emit()">
            {{ 'expenses.filter.none.showElsewhere' | translate: { count } }}
          </button>
          <button matButton type="button" (click)="cleared.emit()">
            {{ 'expenses.filter.none.clear' | translate }}
          </button>
        </tracker-state-block>
      } @else {
        <tracker-state-block
          icon="search_off"
          [body]="'expenses.filter.none.body' | translate"
          [heading]="'expenses.filter.none.title' | translate"
          [headingLevel]="3">
          <button matButton="outlined" type="button" (click)="cleared.emit()">
            {{ 'expenses.filter.none.clear' | translate }}
          </button>
        </tracker-state-block>
      }
    }

    <!-- It comes after the count, when the list has already said that it has none. -->
    <p class="sr-only" role="status">
      @if (count(); as count) {
        {{ 'expenses.filter.none.elsewhere' | translate: { count } }}
      }
    </p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrackerNoResultsComponent {
  readonly filter = input.required<TrackerExpensesFilter>();
  /** Asks for the same filters on any date. */
  readonly allAsked = output();
  /** Asks for the same period with no filter. */
  readonly cleared = output();

  readonly #expenses = inject(TrackerExpensesService);

  /** How many pass the same filters on any date. The list has none, so they are all on other dates. */
  protected readonly elsewhere = rxResource({
    params: () => this.filter(),
    stream: ({ params: { period, ...others } }) =>
      period.kind === 'all'
        ? of(0)
        : this.#expenses.countExpenses(
            // With no dates, today does not count.
            filterQuery({ ...others, period: { kind: 'all' } }, ''),
            REQUEST_KEY
          ),
  });
  /** When it cannot be counted, nothing is said of other dates. */
  protected readonly count = computed(() =>
    this.elsewhere.hasValue() ? this.elsewhere.value() : 0
  );
}
