import { formatDate } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  LOCALE_ID,
} from '@angular/core';
import { MatButton, MatIconButton } from '@angular/material/button';
import {
  MatDialogActions,
  MatDialogContent,
  MatDialogRef,
  MatDialogTitle,
} from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { TranslatePipe } from '@ngx-translate/core';
import { formatCents } from '@plastik/shared/cents';
import { formatVatRate, ignoreSecondClick, tagColor, tagIcon } from '@plastik/tracker/util';

import { expenseTitle, ListedExpense } from './expense-days';
import { TrackerDayNameComponent } from './tracker-day-name.component';
import { TrackerExpenseTileComponent } from './tracker-expense-tile.component';
import { TrackerHeroAmountComponent } from './tracker-hero-amount.component';

/** What somebody asked to do with the expense they were looking at. */
export type ExpenseDetailAction = 'edit' | 'duplicate' | 'delete';

/** All that an expense says, and what can be done with it. It closes with what was asked for. */
@Component({
  selector: 'tracker-expense-detail',
  imports: [
    MatButton,
    MatDialogActions,
    MatDialogContent,
    MatDialogTitle,
    MatIcon,
    MatIconButton,
    TrackerDayNameComponent,
    TrackerExpenseTileComponent,
    TrackerHeroAmountComponent,
    TranslatePipe,
  ],
  templateUrl: './tracker-expense-detail.component.html',
  host: { class: 'flex min-h-0 flex-1 flex-col' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrackerExpenseDetailComponent {
  readonly #dialogRef =
    inject<MatDialogRef<TrackerExpenseDetailComponent, ExpenseDetailAction>>(MatDialogRef);
  readonly #locale = inject(LOCALE_ID);

  readonly listed = input.required<ListedExpense>();
  /** Today, as `YYYY-MM-DD`. */
  readonly today = input.required<string>();

  protected readonly formatCents = formatCents;
  protected readonly formatRate = formatVatRate;
  protected readonly tagColor = tagColor;
  protected readonly tagIcon = tagIcon;

  protected readonly expense = computed(() => this.listed().expense);
  protected readonly title = computed(() => expenseTitle(this.listed()));
  protected readonly date = computed(() =>
    formatDate(this.expense().date, 'd LLL y', this.#locale)
  );
  protected readonly vatLines = computed(() => this.expense().vatLines ?? []);
  /** The part of the amount with no VAT known. */
  protected readonly restCents = computed(
    () =>
      this.expense().amountCents -
      this.vatLines().reduce((sum, { baseCents, vatCents }) => sum + baseCents + vatCents, 0)
  );

  /**
   * Closes the detail.
   * @param {MouseEvent} event The click. The second one of a double click would land on what is under.
   * @param {ExpenseDetailAction} action What was asked for, if anything.
   */
  protected close(event: MouseEvent, action?: ExpenseDetailAction): void {
    ignoreSecondClick(event);
    this.#dialogRef.close(action);
  }
}
