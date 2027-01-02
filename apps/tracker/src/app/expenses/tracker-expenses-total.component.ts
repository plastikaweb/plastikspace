import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { formatCents } from '@plastik/shared/cents';
import { averageOfDays } from '@plastik/tracker/util';

import { TrackerHeroAmountComponent } from './tracker-hero-amount.component';

/**
 * The card with the total of a list of expenses, how many there are and their average. With filters it
 * is lower on a phone, and there only a screen reader has its title: the filters are right above it.
 */
@Component({
  selector: 'tracker-expenses-total',
  imports: [TrackerHeroAmountComponent, TranslatePipe],
  templateUrl: './tracker-expenses-total.component.html',
  styleUrl: './tracker-expenses-total.component.scss',
  host: { '[attr.data-compact]': "description() ? '' : null" },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrackerExpensesTotalComponent {
  /** What the filters ask for, in words. Empty with no filter. */
  readonly description = input('');
  readonly totalCents = input.required<number>();
  readonly spentCount = input.required<number>();
  readonly plannedCount = input.required<number>();
  readonly average = input<ReturnType<typeof averageOfDays>>(null);

  readonly #translate = inject(TranslateService);

  protected readonly formatCents = formatCents;
  protected readonly title = computed(
    () => this.description() || this.#translate.instant('expenses.list.total')
  );
}
