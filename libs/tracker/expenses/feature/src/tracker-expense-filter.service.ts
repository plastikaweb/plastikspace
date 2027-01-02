import {
  ComponentRef,
  createEnvironmentInjector,
  effect,
  EnvironmentInjector,
  inject,
  Injectable,
  inputBinding,
  outputBinding,
  untracked,
  ViewContainerRef,
} from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { trackerSessionStore } from '@plastik/tracker/auth/data-access';
import {
  isSameFilter,
  TrackerExpensesFilter,
  TrackerSheetHistoryService,
} from '@plastik/tracker/util';
import { firstValueFrom } from 'rxjs';

import { provideTrackerExpenseForm } from './provide-tracker-expense-form';
import {
  TrackerExpenseFilterPanelComponent,
  TrackerFilterFocus,
} from './tracker-expense-filter-panel.component';
import { TrackerExpenseFilterSheetComponent } from './tracker-expense-filter-sheet.component';

/** What the sheet of the filters opens with. */
export interface TrackerFilterSheetOptions {
  filter: TrackerExpensesFilter;
  focus: TrackerFilterFocus;
  /** What takes the focus when it closes. */
  opener: HTMLElement;
}

/** What the panel of the filters is tied to. */
export interface TrackerFilterPanelOptions {
  /** The filter of the list, read again each time it changes. */
  filter: () => TrackerExpensesFilter;
  onChanged: (filter: TrackerExpensesFilter) => void;
  onClosed: () => void;
}

/**
 * Opens the filters of the expenses, in a sheet or in a panel.
 *
 * It brings its own form pieces, so its library can be loaded apart and the first files of the
 * application stay without them.
 */
@Injectable({ providedIn: 'root' })
export class TrackerExpenseFilterService {
  readonly #dialog = inject(MatDialog);
  readonly #history = inject(TrackerSheetHistoryService);
  readonly #session = inject(trackerSessionStore);
  readonly #injector = createEnvironmentInjector(
    [provideTrackerExpenseForm()],
    inject(EnvironmentInjector)
  );
  #dialogRef?: MatDialogRef<TrackerExpenseFilterSheetComponent, TrackerExpensesFilter>;
  #userId = untracked(() => this.#session.user()?.id);

  constructor() {
    effect(() => {
      const userId = this.#session.user()?.id;

      if (userId !== this.#userId) {
        this.#userId = userId;
        untracked(() => this.#close());
      }
    });
  }

  /**
   * Opens the sheet of the filters. Only one at a time.
   * @param {TrackerFilterSheetOptions} options What it opens with.
   * @returns {Promise<TrackerExpensesFilter | null>} The filter to show, once the history is as it was
   * before the sheet and the address can change. Null when there is nothing to change.
   */
  async open({
    filter,
    focus,
    opener,
  }: TrackerFilterSheetOptions): Promise<TrackerExpensesFilter | null> {
    if (this.#dialogRef) {
      return null;
    }

    const dialogRef = this.#dialog.open<
      TrackerExpenseFilterSheetComponent,
      unknown,
      TrackerExpensesFilter
    >(TrackerExpenseFilterSheetComponent, {
      injector: this.#injector,
      panelClass: 'tracker-sheet',
      width: '560px',
      maxWidth: '100vw',
      autoFocus: focus === 'title' ? 'first-heading' : false,
      restoreFocus: opener,
    });

    this.#dialogRef = dialogRef;
    dialogRef.componentRef?.setInput('filter', filter);

    if (focus === 'dates') {
      dialogRef.componentRef?.changeDetectorRef.detectChanges();
      dialogRef.componentInstance.focusDates();
    }

    this.#history.enter(() => dialogRef.close());

    const left = firstValueFrom(dialogRef.beforeClosed(), { defaultValue: undefined }).then(() =>
      this.#history.leave()
    );
    const chosen = await firstValueFrom(dialogRef.afterClosed(), { defaultValue: undefined });

    await left;

    // The session ended, and its screen with it.
    if (this.#dialogRef !== dialogRef) {
      return null;
    }

    this.#dialogRef = undefined;

    return chosen && !isSameFilter(chosen, filter) ? chosen : null;
  }

  /**
   * Puts the panel of the filters in a screen.
   * @param {ViewContainerRef} container Where it goes. Clearing it takes the panel out.
   * @param {TrackerFilterPanelOptions} options What it is tied to.
   * @returns {ComponentRef<TrackerExpenseFilterPanelComponent>} The panel.
   */
  createPanel(
    container: ViewContainerRef,
    { filter, onChanged, onClosed }: TrackerFilterPanelOptions
  ): ComponentRef<TrackerExpenseFilterPanelComponent> {
    return container.createComponent(TrackerExpenseFilterPanelComponent, {
      environmentInjector: this.#injector,
      bindings: [
        inputBinding('filter', filter),
        outputBinding('changed', onChanged),
        outputBinding('closed', onClosed),
      ],
    });
  }

  #close(): void {
    const dialogRef = this.#dialogRef;

    if (dialogRef) {
      this.#dialogRef = undefined;
      // The application goes to the sign-in screen at the same time.
      this.#history.forget();
      dialogRef.close();
    }
  }
}
