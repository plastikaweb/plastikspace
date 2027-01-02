import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { TranslatePipe } from '@ngx-translate/core';
import { formatCents } from '@plastik/shared/cents';

import { ListedExpense } from './expense-days';
import { TrackerExpenseTileComponent } from './tracker-expense-tile.component';
import { TrackerTagLineComponent } from './tracker-tag-line.component';

/** How many tags name an expense that has no concept. */
const MAX_NAMING_TAGS = 3;

/** The concept that already says what the mark of a refund would. */
const REFUND_NAME = 'Devolució';

/**
 * An expense in a list: one button that opens its detail. It is called by its concept, with its tags
 * under it, or by its tags when it has none.
 */
@Component({
  selector: 'tracker-expense-row',
  imports: [DatePipe, MatIcon, TrackerExpenseTileComponent, TrackerTagLineComponent, TranslatePipe],
  templateUrl: './tracker-expense-row.component.html',
  styles: `
    .amount {
      font-size: var(--amount-medium-size);
      font-weight: var(--amount-medium-weight);
      line-height: var(--amount-medium-line-height);
    }
  `,
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrackerExpenseRowComponent {
  readonly listed = input.required<ListedExpense>();
  /** Somebody asked for the detail of the expense. */
  readonly opened = output<MouseEvent>();

  protected readonly expense = computed(() => this.listed().expense);
  protected readonly name = computed(() => this.expense().name.trim());
  protected readonly amount = computed(() => formatCents(this.expense().amountCents));
  protected readonly tagNames = computed(() => this.listed().tags.map(({ name }) => name));
  protected readonly namingTags = computed(() => this.tagNames().slice(0, MAX_NAMING_TAGS));
  protected readonly otherTags = computed(() => this.tagNames().slice(MAX_NAMING_TAGS));

  /** What marks the expense, if anything does. Planned says more than refund. */
  protected readonly flag = computed(() => {
    if (this.listed().isPlanned) {
      return { icon: 'schedule', key: 'expenses.list.planned' };
    }

    return this.expense().amountCents < 0 && this.name() !== REFUND_NAME
      ? { icon: 'undo', key: 'expenses.list.refund' }
      : null;
  });
  /** What goes under an expense with no concept, after its mark. */
  protected readonly merchantBelow = computed(() => (this.name() ? '' : this.expense().merchant));
  protected readonly hasMeta = computed(
    () => !!this.flag() || !!this.merchantBelow() || (!!this.name() && this.tagNames().length > 0)
  );
}
