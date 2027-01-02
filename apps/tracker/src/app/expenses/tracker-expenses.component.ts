import { DOCUMENT } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  Injector,
  linkedSignal,
  LOCALE_ID,
  signal,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatMenu, MatMenuItem, MatMenuTrigger } from '@angular/material/menu';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { addMonths, monthOf } from '@plastik/shared/calendar-day';
import { formatCents } from '@plastik/shared/cents';
import { trackerExpensesStore } from '@plastik/tracker/expenses/data-access';
import { trackerTagsStore } from '@plastik/tracker/tags/data-access';
import { TrackerStaleNoticeComponent, TrackerStateBlockComponent } from '@plastik/tracker/ui';
import {
  averageOfDays,
  filterFromParams,
  filterQuery,
  filterToParams,
  hasSeveralMonths,
  ignoreSecondClick,
  isSamePeriod,
  monthTitle,
  movePeriod,
  periodTitle,
  TrackerExpensesPeriod,
} from '@plastik/tracker/util';
import { merge } from 'rxjs';

import { ExpenseEditorLoaderService } from '../shell/expense-editor-loader.service';
import { groupByDay, groupByMonth, listExpense, ListedExpense } from './expense-days';
import { ExpenseDetailService } from './expense-detail.service';
import { isFocusLost } from './lost-focus';
import { shownExpenseId } from './shown-expense';
import { ExpenseOpening, TrackerExpenseDaysComponent } from './tracker-expense-days.component';
import { TrackerHeroAmountComponent } from './tracker-hero-amount.component';

/** The bones of each day while they load: the widths of the name, the tags and the amount of each row. */
const SKELETON_DAYS = [
  { heading: '96px', rows: [['60%', '75%', '64px']] },
  {
    heading: '110px',
    rows: [
      ['45%', '60%', '56px'],
      ['70%', '50%', '72px'],
    ],
  },
  { heading: '84px', rows: [['52%', '66%', '60px']] },
];

/**
 * The periods that are one tap away.
 * @param {string} today Today, as `YYYY-MM-DD`.
 * @returns {{ key: string; period: TrackerExpensesPeriod }[]} Each one with the key of its text.
 */
function periodChoices(today: string): { key: string; period: TrackerExpensesPeriod }[] {
  const lastMonth = monthOf(addMonths(`${monthOf(today)}-01`, -1));

  return [
    { key: 'expenses.period.thisMonth', period: { kind: 'month', month: monthOf(today) } },
    { key: 'expenses.period.lastMonth', period: { kind: 'month', month: lastMonth } },
    { key: 'expenses.period.last12Months', period: { kind: 'last-12-months' } },
    { key: 'expenses.period.thisYear', period: { kind: 'year', year: today.slice(0, 4) } },
  ];
}

/**
 * The «Despeses» screen: what was spent in a period, the expenses still to come apart, and the others by
 * day. The period and the filters are in the address, as `filterFromParams` reads them. Each row opens
 * its detail, from where it is edited, copied or deleted.
 */
@Component({
  selector: 'tracker-expenses',
  imports: [
    MatButton,
    MatIcon,
    MatIconButton,
    MatMenu,
    MatMenuItem,
    MatMenuTrigger,
    TrackerExpenseDaysComponent,
    TrackerHeroAmountComponent,
    TrackerStaleNoticeComponent,
    TrackerStateBlockComponent,
    TranslatePipe,
  ],
  templateUrl: './tracker-expenses.component.html',
  styleUrl: './tracker-expenses.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container block' },
})
export class TrackerExpensesComponent {
  readonly #store = inject(trackerExpensesStore);
  readonly #tags = inject(trackerTagsStore);
  readonly #detail = inject(ExpenseDetailService);
  readonly #router = inject(Router);
  readonly #route = inject(ActivatedRoute);
  readonly #injector = inject(Injector);
  readonly #destroyRef = inject(DestroyRef);
  readonly #document = inject(DOCUMENT);
  readonly #locale = inject(LOCALE_ID);
  readonly #host = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly editor = inject(ExpenseEditorLoaderService);

  protected readonly skeletonDays = SKELETON_DAYS;
  protected readonly formatCents = formatCents;
  protected readonly today = this.#store.today;
  /** Whether somebody asked for what is on screen, and has to hear how it goes. */
  readonly #isAsked = signal(false);

  /** The expense that the bin asked to show, until it is on screen. */
  #shownId = shownExpenseId(this.#router);

  readonly #params = toSignal(this.#route.queryParamMap, { requireSync: true });
  readonly #filter = computed(() => filterFromParams(this.#params(), this.today()));
  /**
   * The same one while it asks for the same days, so that a month is not read again when the day
   * changes. The last 12 months are: they go on one day.
   */
  readonly #query = computed(() => filterQuery(this.#filter(), this.today()), {
    equal: (one, other) => JSON.stringify(one) === JSON.stringify(other),
  });

  protected readonly title = computed(() => periodTitle(this.#filter().period, this.#locale));
  protected readonly isFuture = computed(() => (this.#query().from ?? '') > this.today());
  /** Whether each month needs a heading, and a day may be of another year. */
  protected readonly hasMonths = computed(() => hasSeveralMonths(this.#query()));
  /** A period with an open end has none before or after. */
  protected readonly canMove = computed(
    () => movePeriod(this.#filter().period, 1, this.today()) !== null
  );
  protected readonly periodChoices = computed(() =>
    periodChoices(this.today()).map(({ key, period }) => ({
      key,
      period,
      isChosen: isSamePeriod(period, this.#filter().period),
    }))
  );

  readonly #tagsById = computed(() => new Map(this.#tags.tags().map(tag => [tag.id, tag])));

  protected readonly totalCents = this.#store.totalCents;
  protected readonly spentCount = computed(() => this.#store.spentExpenses().length);
  protected readonly spentDays = computed(() =>
    groupByDay(
      this.#store.spentExpenses().map(expense => listExpense(expense, this.#tagsById(), false))
    )
  );
  protected readonly spentMonths = computed(() =>
    groupByMonth(this.spentDays()).map(({ month, days, totalCents }) => ({
      month,
      title: monthTitle(month, this.#locale),
      days,
      totalCents,
    }))
  );
  protected readonly average = computed(() =>
    averageOfDays(this.#store.spentExpenses(), this.#query(), this.today())
  );
  protected readonly plannedCount = computed(() => this.#store.plannedExpenses().length);
  protected readonly plannedCents = computed(() =>
    this.#store.plannedExpenses().reduce((sum, { amountCents }) => sum + amountCents, 0)
  );
  /** The next one to come goes first. */
  protected readonly plannedDays = computed(() =>
    groupByDay(
      this.#store
        .plannedExpenses()
        .map(expense => listExpense(expense, this.#tagsById(), true))
        .reverse()
    )
  );
  /** Open at first when there is nothing else to see, and then as each one leaves it, in each period. */
  protected readonly isPlannedOpen = linkedSignal({
    source: () => ({ query: this.#query(), isRead: this.#store.isRead() }),
    computation: ({ isRead }) => isRead && untracked(this.spentCount) === 0,
  });

  /** What was read stays on screen while it is read again, and when that fails. */
  protected readonly view = computed(() => {
    if (!this.#store.isRead()) {
      return this.#store.status() === 'error' ? 'error' : 'loading';
    }

    if (this.#store.expenses().length === 0) {
      return this.#store.hasNoExpenses() ? 'none' : 'empty';
    }

    // An expense with no concept is called by its tags.
    if (this.#tags.tags().length > 0 || this.#tags.status() === 'loaded') {
      return 'list';
    }

    return this.#tags.status() === 'error' ? 'error' : 'loading';
  });
  /** Whether what is on screen is old, because the last read failed. */
  protected readonly isStale = computed(
    () => this.#store.isRead() && this.#store.status() === 'error' && this.view() !== 'error'
  );

  /** The key of what a screen reader says as the screen changes, empty when there is nothing to say. */
  protected readonly statusKey = computed(() => {
    const view = this.view();
    const status = this.#store.status();

    if (view === 'loading' || (this.#isAsked() && status === 'loading')) {
      return 'expenses.list.loading';
    }

    if (view === 'none') {
      return 'expenses.none.title';
    }

    return this.#isAsked() && view !== 'error' && status === 'loaded' ? 'expenses.list.loaded' : '';
  });

  constructor() {
    effect(() => {
      const query = this.#query();

      untracked(() => void this.#store.load(query));
    });

    effect(() => {
      const id = this.#shownId;

      if (
        id !== null &&
        this.#router.currentNavigation() === null &&
        this.view() === 'list' &&
        this.#store.expenses().some(expense => expense.id === id)
      ) {
        this.#shownId = null;
        untracked(() => this.#showExpense(id));
      }
    });

    if (untracked(this.#tags.status) !== 'loading') {
      void this.#tags.load();
    }

    merge(this.editor.changed$, this.#detail.undoEnded$)
      .pipe(takeUntilDestroyed())
      .subscribe(id => this.#focusExpense(id));
    this.#destroyRef.onDestroy(() => this.#detail.close());
  }

  /**
   * Goes to the period before this one, or to the one after it.
   * @param {1 | -1} step The one after it, or the one before.
   */
  protected move(step: 1 | -1): void {
    const period = movePeriod(this.#filter().period, step, this.today());

    if (period) {
      this.showPeriod(period);
    }
  }

  /**
   * Goes to another period, with the same filters. It takes the place of this one in the history, so that
   * going back leaves the screen instead of walking the periods.
   * @param {TrackerExpensesPeriod} period The period.
   */
  protected showPeriod(period: TrackerExpensesPeriod): void {
    if (isSamePeriod(period, this.#filter().period)) {
      return;
    }

    this.#isAsked.set(true);
    this.#shownId = null;
    void this.#router.navigate([], {
      relativeTo: this.#route,
      queryParams: filterToParams({ ...this.#filter(), period }, this.today()),
      replaceUrl: true,
    });
  }

  /** Reads again what failed. The button that asks for it goes, so the focus goes to the screen. */
  protected retry(): void {
    this.#focusScreen();
    this.#isAsked.set(true);
    void this.#store.reload();

    if (this.#tags.status() === 'error') {
      void this.#tags.load();
    }
  }

  /**
   * Opens the detail of an expense, and does what is asked for there.
   * @param {ExpenseOpening} opening The expense, and the click on it.
   * @returns {Promise<void>} Resolves when it is done, or the sheet that does it is opening.
   */
  protected async open({ listed, event }: ExpenseOpening): Promise<void> {
    // Its second click would land outside of the detail, and close it.
    ignoreSecondClick(event);
    this.#isAsked.set(false);

    const { id } = listed.expense;
    const action = await this.#detail.open(listed);

    // It also closes when the screen goes, and then the focus belongs to the next one.
    if (this.#destroyRef.destroyed) {
      return;
    }

    // Before the sheet opens: it gives the focus back to what had it.
    (this.#rowOf(id) ?? this.#screen())?.focus();

    // It may have changed since the detail opened.
    const expense = this.#store.expenses().find(one => one.id === id) ?? listed.expense;

    if (action === 'edit') {
      await this.editor.edit(expense);
    } else if (action === 'duplicate') {
      await this.editor.duplicate(expense);
    } else if (action === 'delete') {
      await this.#remove(listed);
    }
  }

  async #remove(listed: ListedExpense): Promise<void> {
    const rows = this.#rows();
    const index = rows.findIndex(row => row.dataset['expenseId'] === listed.expense.id);
    const neighbor = (rows[index + 1] ?? rows[index - 1])?.dataset['expenseId'];

    if ((await this.#detail.remove(listed)) && !this.#destroyRef.destroyed) {
      this.#focusExpense(neighbor);
    }
  }

  /**
   * The rows that can take the focus, in order. The ones of the folded block cannot.
   * @returns {HTMLElement[]} The rows.
   */
  #rows(): HTMLElement[] {
    return [...this.#host.nativeElement.querySelectorAll<HTMLElement>('[data-expense-id]')].filter(
      row => !row.closest('[inert]')
    );
  }

  /**
   * Goes to the row of an expense when the focus was lost. Without that row it goes to the button that
   * adds one, if the list is empty, or to the screen.
   * @param {string | undefined} id The id of the expense.
   */
  #focusExpense(id: string | undefined): void {
    if (!this.#isFocusLost()) {
      return;
    }

    this.#unfold(id);
    afterNextRender(
      () => {
        if (this.#isFocusLost()) {
          const row = this.#rowOf(id);
          const addButton = this.#host.nativeElement.querySelector<HTMLElement>('[data-add]');

          (row ?? addButton ?? this.#screen())?.focus();
        }
      },
      { injector: this.#injector }
    );
  }

  /**
   * Goes to the row of the expense that the bin asked to show. Not when the focus is in use.
   * @param {string} id The id of the expense.
   */
  #showExpense(id: string): void {
    const focusRow = (): void => {
      if (this.#isFocusLost() || this.#document.activeElement === this.#screen()) {
        this.#rowOf(id)?.focus();
      }
    };

    this.#unfold(id);
    // After the next render, the navigation takes the focus to the main content: this goes one later.
    afterNextRender(() => afterNextRender(focusRow, { injector: this.#injector }), {
      injector: this.#injector,
    });
  }

  #unfold(id: string | undefined): void {
    if (this.#store.plannedExpenses().some(expense => expense.id === id)) {
      this.isPlannedOpen.set(true);
    }
  }

  #rowOf(id: string | undefined): HTMLElement | undefined {
    return this.#rows().find(({ dataset }) => dataset['expenseId'] === id);
  }

  #isFocusLost(): boolean {
    return isFocusLost(this.#document, id => this.#store.expenses().some(one => one.id === id));
  }

  #focusScreen(): void {
    this.#screen()?.focus();
  }

  #screen(): HTMLElement | null {
    return this.#document.getElementById('mainContent');
  }
}
