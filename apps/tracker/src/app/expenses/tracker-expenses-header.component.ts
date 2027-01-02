import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  input,
  output,
  viewChild,
} from '@angular/core';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatMenu, MatMenuItem, MatMenuTrigger } from '@angular/material/menu';
import { TranslatePipe } from '@ngx-translate/core';
import type { TrackerFilterFocus } from '@plastik/tracker/expenses/feature';
import {
  filterCount,
  ignoreSecondClick,
  isSamePeriod,
  movePeriod,
  periodChoices,
  TrackerExpensesFilter,
  TrackerExpensesPeriod,
} from '@plastik/tracker/util';

/**
 * The head of the list of expenses: its period, which a menu and two arrows change, and the button of
 * its filters.
 */
@Component({
  selector: 'tracker-expenses-header',
  imports: [MatButton, MatIcon, MatIconButton, MatMenu, MatMenuItem, MatMenuTrigger, TranslatePipe],
  templateUrl: './tracker-expenses-header.component.html',
  styleUrl: './tracker-expenses-header.component.scss',
  host: { class: 'mb-4 flex items-center gap-1 @min-[560px]:gap-2' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrackerExpensesHeaderComponent {
  readonly filter = input.required<TrackerExpensesFilter>();
  /** The name of the period, already translated. */
  readonly periodName = input.required<string>();
  /** Today, as `YYYY-MM-DD`. */
  readonly today = input.required<string>();
  /** Whether the filters open next to the list, and not over it. */
  readonly hasPanel = input(false);
  readonly isPanelOpen = input(false);
  /** The id of the element that has the panel. */
  readonly panelId = input.required<string>();
  /** Whether the filters are on their way. */
  readonly isOpening = input(false);

  readonly periodChosen = output<TrackerExpensesPeriod>();
  /** Asks for the filters, and says what takes the focus there. */
  readonly filtersAsked = output<TrackerFilterFocus>();

  /** The button of the filters, which takes the focus when they close. */
  readonly filtersButton = viewChild.required<unknown, ElementRef<HTMLElement>>('filtersButton', {
    read: ElementRef,
  });

  protected readonly count = computed(() => filterCount(this.filter()));
  /** A period with an open end has none before or after. */
  protected readonly canMove = computed(
    () => movePeriod(this.filter().period, 1, this.today()) !== null
  );
  protected readonly choices = computed(() =>
    periodChoices(this.today()).map(({ key, period }) => ({
      key,
      period,
      isChosen: isSamePeriod(period, this.filter().period),
    }))
  );
  /** Whether the menu closes to choose the dates. */
  #areDatesAsked = false;

  /**
   * Goes to the period before this one, or to the one after it.
   * @param {1 | -1} step The one after it, or the one before.
   */
  protected move(step: 1 | -1): void {
    const period = movePeriod(this.filter().period, step, this.today());

    if (period) {
      this.periodChosen.emit(period);
    }
  }

  protected askDates(): void {
    this.#areDatesAsked = true;
  }

  /** The filters wait for the menu to give the focus back, or it would take it from them. */
  protected afterMenu(): void {
    if (this.#areDatesAsked) {
      this.#areDatesAsked = false;
      this.filtersAsked.emit('dates');
    }
  }

  protected askFilters(event: MouseEvent): void {
    // Its second click would close them.
    ignoreSecondClick(event);
    this.filtersAsked.emit('title');
  }
}
