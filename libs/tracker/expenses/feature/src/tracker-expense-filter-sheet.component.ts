import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { MatButton, MatIconButton } from '@angular/material/button';
import {
  MatDialogActions,
  MatDialogContent,
  MatDialogRef,
  MatDialogTitle,
} from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { TranslatePipe } from '@ngx-translate/core';
import {
  trackerExpensesStore,
  TrackerExpensesService,
} from '@plastik/tracker/expenses/data-access';
import { isSameFilter, periodDays, TrackerExpensesFilter } from '@plastik/tracker/util';
import {
  catchError,
  distinctUntilChanged,
  Observable,
  of,
  startWith,
  switchMap,
  timer,
} from 'rxjs';

import { TrackerExpenseFilterFormComponent } from './tracker-expense-filter-form.component';

/** How long the form has to be still before its expenses are counted. */
const COUNT_DELAY_MS = 300;

/**
 * The filters on a phone or a tablet: a sheet over the list, which changes only when it is applied. Its
 * button says how many expenses there would be.
 */
@Component({
  selector: 'tracker-expense-filter-sheet',
  imports: [
    MatButton,
    MatDialogActions,
    MatDialogContent,
    MatDialogTitle,
    MatIcon,
    MatIconButton,
    TrackerExpenseFilterFormComponent,
    TranslatePipe,
  ],
  templateUrl: './tracker-expense-filter-sheet.component.html',
  host: { class: 'flex min-h-0 flex-col' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrackerExpenseFilterSheetComponent {
  /** The filter of the list. */
  readonly filter = input.required<TrackerExpensesFilter>();

  readonly #dialogRef =
    inject<MatDialogRef<TrackerExpenseFilterSheetComponent, TrackerExpensesFilter>>(MatDialogRef);
  readonly #expenses = inject(TrackerExpensesService);
  readonly #today = inject(trackerExpensesStore).today;

  protected readonly filterForm = viewChild(TrackerExpenseFilterFormComponent);
  private readonly title = viewChild.required<unknown, ElementRef<HTMLElement>>('title', {
    read: ElementRef,
  });

  readonly #draft = computed(() => this.filterForm()?.draft() ?? null, {
    equal: (one, other) => one === other || (!!one && !!other && isSameFilter(one, other)),
  });
  /** How many expenses the filter shows. Null while it is not known, and never the one of another filter. */
  protected readonly count = toSignal(
    toObservable(this.#draft).pipe(
      distinctUntilChanged(),
      switchMap(draft => (draft ? this.#count(draft) : of(null)))
    ),
    { initialValue: null }
  );

  /** Takes the focus to the first date. */
  focusDates(): void {
    this.filterForm()?.focusDates();
  }

  protected clear(): void {
    this.filterForm()?.clear();
    // Its button goes, and would take the focus with it.
    this.title().nativeElement.focus();
  }

  protected close(): void {
    this.#dialogRef.close();
  }

  protected apply(filter: TrackerExpensesFilter): void {
    this.#dialogRef.close(filter);
  }

  #count({ period, ...query }: TrackerExpensesFilter): Observable<number | null> {
    return timer(COUNT_DELAY_MS).pipe(
      switchMap(() =>
        this.#expenses.countExpenses(
          { ...query, ...periodDays(period, this.#today()) },
          'expenses_count_sheet'
        )
      ),
      // Without the number, the button still applies the filter.
      catchError(() => of(null)),
      startWith<number | null>(null)
    );
  }
}
