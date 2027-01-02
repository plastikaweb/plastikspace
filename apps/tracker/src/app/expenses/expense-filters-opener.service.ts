import { BreakpointObserver } from '@angular/cdk/layout';
import { DOCUMENT } from '@angular/common';
import {
  ComponentRef,
  computed,
  DestroyRef,
  effect,
  inject,
  Injectable,
  signal,
  untracked,
  ViewContainerRef,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import type {
  TrackerExpenseFilterPanelComponent,
  TrackerExpenseFilterService,
  TrackerFilterFocus,
} from '@plastik/tracker/expenses/feature';
import { TrackerExpensesFilter } from '@plastik/tracker/util';
import { map } from 'rxjs';

import { ExpenseFiltersLoaderService } from '../shell/expense-filters-loader.service';

/** From here the filters fit next to the list. The same width as the `desk` variant of the styles. */
const WIDE = '(min-width: 1024px)';

/** The screen that the filters are for. */
export interface FilteredScreen {
  filter: () => TrackerExpensesFilter;
  show: (filter: TrackerExpensesFilter) => void;
  /** Where the panel goes. */
  container: () => ViewContainerRef;
  /** What takes the focus when they close. */
  opener: () => HTMLElement;
}

/**
 * Opens the filters of a screen: in a sheet, or next to the list when there is room. Each screen has its own.
 */
@Injectable()
export class ExpenseFiltersOpenerService {
  readonly #loader = inject(ExpenseFiltersLoaderService);
  readonly #document = inject(DOCUMENT);
  readonly #destroyRef = inject(DestroyRef);

  /** Whether the filters open next to the list. */
  readonly isWide = toSignal(
    inject(BreakpointObserver)
      .observe(WIDE)
      .pipe(map(({ matches }) => matches)),
    { requireSync: true }
  );
  /** Whether somebody asked for them and their file is still on its way. */
  readonly isOpening = this.#loader.isOpening;

  readonly #panel = signal<ComponentRef<TrackerExpenseFilterPanelComponent> | null>(null);
  readonly isPanelOpen = computed(() => this.#panel() !== null);
  #opener?: () => HTMLElement;

  constructor() {
    effect(() => {
      if (!this.isWide()) {
        untracked(() => this.#closePanel());
      }
    });
  }

  /**
   * Opens the filters. When they are already next to the list it closes them, or goes to their dates.
   * @param {TrackerFilterFocus} target What takes the focus.
   * @param {FilteredScreen} screen The screen they are for.
   * @returns {Promise<void>} Resolves when they are open, or the notice that they could not be loaded.
   */
  async toggle(target: TrackerFilterFocus, screen: FilteredScreen): Promise<void> {
    const panel = this.#panel();

    if (panel && target === 'dates') {
      panel.instance.focus(target);
    } else if (panel) {
      this.#closePanel();
    } else {
      await this.#loader.use(filters => this.#open(filters, target, screen));
    }
  }

  #open(
    filters: TrackerExpenseFilterService,
    target: TrackerFilterFocus,
    screen: FilteredScreen
  ): void {
    if (this.#destroyRef.destroyed) {
      return;
    }

    if (!this.isWide()) {
      void this.#openSheet(filters, target, screen);

      return;
    }

    const panel = filters.createPanel(screen.container(), {
      filter: screen.filter,
      onChanged: screen.show,
      onClosed: () => this.#closePanel(),
    });

    this.#opener = screen.opener;
    this.#panel.set(panel);
    panel.instance.focus(target);
  }

  async #openSheet(
    filters: TrackerExpenseFilterService,
    focus: TrackerFilterFocus,
    { filter, show, opener }: FilteredScreen
  ): Promise<void> {
    const chosen = await filters.open({ filter: filter(), focus, opener: opener() });

    if (chosen && !this.#destroyRef.destroyed) {
      show(chosen);
    }
  }

  /** Takes the panel out. The focus only moves when it was inside, and does not wait for it to leave. */
  #closePanel(): void {
    const panel = this.#panel();

    if (!panel) {
      return;
    }

    const element = panel.location.nativeElement as HTMLElement;
    const isFocusInside = element.contains(this.#document.activeElement);

    this.#panel.set(null);
    void panel.instance.leave().then(() => panel.destroy());

    if (isFocusInside) {
      this.#opener?.().focus({ preventScroll: true });
    }
  }
}
