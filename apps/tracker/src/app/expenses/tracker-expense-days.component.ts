import { formatDate, NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  LOCALE_ID,
  output,
} from '@angular/core';
import { formatCents } from '@plastik/shared/cents';

import { ExpenseDay, ListedExpense } from './expense-days';
import { TrackerDayNameComponent } from './tracker-day-name.component';
import { TrackerExpenseRowComponent } from './tracker-expense-row.component';

/** What was asked for, and the click that did it. */
export interface ExpenseOpening {
  readonly listed: ListedExpense;
  readonly event: MouseEvent;
}

/** Expenses by day: a heading and a card of rows for each one. */
@Component({
  selector: 'tracker-expense-days',
  imports: [NgTemplateOutlet, TrackerDayNameComponent, TrackerExpenseRowComponent],
  templateUrl: './tracker-expense-days.component.html',
  styles: `
    .amount {
      font-size: var(--amount-small-size);
      font-weight: var(--amount-small-weight);
      line-height: var(--amount-small-line-height);
    }
  `,
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrackerExpenseDaysComponent {
  readonly #locale = inject(LOCALE_ID);

  readonly days = input.required<readonly ExpenseDay[]>();
  /** Today, as `YYYY-MM-DD`. */
  readonly today = input.required<string>();
  /** The level of the heading of each day: 4 when the list has a heading of its own. */
  readonly headingLevel = input<3 | 4>(3);
  /** Whether a day of another year says which one. Not needed under the heading of its month. */
  readonly hasYear = input(false);
  /** Somebody asked for the detail of an expense. */
  readonly opened = output<ExpenseOpening>();

  protected readonly formatCents = formatCents;

  protected shortDate(date: string): string {
    const isOtherYear = date.slice(0, 4) !== this.today().slice(0, 4);

    return formatDate(date, this.hasYear() && isOtherYear ? 'd LLL y' : 'd LLL', this.#locale);
  }
}
