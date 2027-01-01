import { DOCUMENT, formatDate } from '@angular/common';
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
  LOCALE_ID,
  signal,
  untracked,
} from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarRef, TextOnlySnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { formatCents } from '@plastik/shared/cents';
import { SharedConfirmDialogService } from '@plastik/shared/confirm';
import { UNDO_SNACK_BAR_DURATION } from '@plastik/shared/notification/ui/mat-snackbar';
import { trackerSessionStore } from '@plastik/tracker/auth/data-access';
import {
  daysLeftInBin,
  TRACKER_BIN_DAYS,
  TrackerBinEmptying,
  trackerExpensesStore,
} from '@plastik/tracker/expenses/data-access';
import { trackerTagsStore } from '@plastik/tracker/tags/data-access';
import { TrackerStaleNoticeComponent, TrackerStateBlockComponent } from '@plastik/tracker/ui';
import { TrackerSheetHistoryService } from '@plastik/tracker/util';
import { firstValueFrom } from 'rxjs';

import { expenseTitle, listExpense, ListedExpense } from '../expenses/expense-days';
import { isFocusLost } from '../expenses/lost-focus';
import { showExpense } from '../expenses/shown-expense';
import { TrackerExpenseTileComponent } from '../expenses/tracker-expense-tile.component';

/** An expense of the bin, with what its row says. */
interface BinRow extends ListedExpense {
  readonly title: string;
  readonly amount: string;
  /** The day it was deleted: `3 de desembre`. */
  readonly deletedOn: string;
  /** The day of the month, which changes the article before it. */
  readonly deletedDay: number;
  readonly daysLeft: number;
}

/** The widths of the bones of each row while they load: the name, what goes under it and the amount. */
const SKELETON_ROWS = [
  ['46%', '58%', '64px'],
  ['38%', '52%', '56px'],
];

/**
 * The «Paperera» screen: the deleted expenses, the last one first, with the days that each one has left.
 * One is recovered with a press. Emptying the bin is for good, so it asks first, and deletes only what
 * was on screen when it asked.
 */
@Component({
  selector: 'tracker-bin',
  imports: [
    MatButton,
    TrackerExpenseTileComponent,
    TrackerStaleNoticeComponent,
    TrackerStateBlockComponent,
    TranslatePipe,
  ],
  templateUrl: './tracker-bin.component.html',
  styles: `
    .amount {
      font-size: var(--amount-medium-size);
      font-weight: var(--amount-medium-weight);
      line-height: var(--amount-medium-line-height);
    }
  `,
  host: { class: 'block max-w-[820px]' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrackerBinComponent {
  readonly #store = inject(trackerExpensesStore);
  readonly #tags = inject(trackerTagsStore);
  readonly #session = inject(trackerSessionStore);
  readonly #confirm = inject(SharedConfirmDialogService);
  readonly #dialog = inject(MatDialog);
  readonly #snackBar = inject(MatSnackBar);
  readonly #translate = inject(TranslateService);
  readonly #history = inject(TrackerSheetHistoryService);
  readonly #router = inject(Router);
  readonly #injector = inject(Injector);
  readonly #destroyRef = inject(DestroyRef);
  readonly #document = inject(DOCUMENT);
  readonly #locale = inject(LOCALE_ID);
  readonly #host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly binDays = TRACKER_BIN_DAYS;
  protected readonly skeletonRows = SKELETON_ROWS;
  protected readonly isEmptying = signal(false);
  /** Whether somebody asked to read the bin again, and has to hear how it goes. */
  readonly #isAsked = signal(false);
  readonly #userId = computed(() => this.#session.user()?.id);

  /** The expenses on their way out of the bin: a second press would send the change twice. */
  readonly #restoring = new Set<string>();
  #dialogRef?: MatDialogRef<unknown>;
  #noticeRef?: MatSnackBarRef<TextOnlySnackBar>;

  protected readonly rows = computed(() => {
    const tagsById = new Map(this.#tags.tags().map(tag => [tag.id, tag]));
    const today = this.#store.today();

    return this.#store.binnedExpenses().map((expense): BinRow => {
      const { amountCents, deletedAt } = expense;
      const listed = listExpense(expense, tagsById, false);

      return {
        ...listed,
        title: expenseTitle(listed),
        amount: formatCents(amountCents),
        deletedOn: formatDate(deletedAt, 'd MMMM', this.#locale),
        deletedDay: Number(deletedAt.slice(-2)),
        daysLeft: daysLeftInBin(expense, today),
      };
    });
  });

  /** What was read stays on screen while it is read again, and when that fails. */
  protected readonly view = computed(() => {
    if (!this.#store.isBinRead()) {
      return this.#store.binStatus() === 'error' ? 'error' : 'loading';
    }

    if (this.#store.binnedExpenses().length === 0) {
      return 'none';
    }

    // An expense with no concept is called by its tags.
    if (this.#tags.tags().length > 0 || this.#tags.status() === 'loaded') {
      return 'list';
    }

    return this.#tags.status() === 'error' ? 'error' : 'loading';
  });
  /** Whether what is on screen is old, because the last read failed. */
  protected readonly isStale = computed(
    () => this.#store.isBinRead() && this.#store.binStatus() === 'error' && this.view() !== 'error'
  );

  /** The key of what a screen reader says as the screen changes, empty when there is nothing to say. */
  protected readonly statusKey = computed(() => {
    const view = this.view();
    const status = this.#store.binStatus();

    if (this.isEmptying()) {
      return 'bin.empty.emptying';
    }

    if (view === 'loading' || (this.#isAsked() && status === 'loading')) {
      return 'bin.loading';
    }

    if (view === 'none') {
      return 'bin.none.title';
    }

    return this.#isAsked() && view !== 'error' && status === 'loaded' ? 'bin.loaded' : '';
  });

  constructor() {
    effect(() => {
      this.#userId();

      untracked(() => {
        // They are about the expenses of whoever was here before.
        this.#closeOverlays();
        void this.#store.loadBin();

        if (this.#tags.status() !== 'loading') {
          void this.#tags.load();
        }
      });
    });
    this.#destroyRef.onDestroy(() => this.#closeOverlays());
  }

  /** Reads again what failed. The button that asks for it goes, so the focus goes to the screen. */
  protected retry(): void {
    this.#screen()?.focus();
    this.#isAsked.set(true);
    void this.#store.loadBin();

    if (this.#tags.status() === 'error') {
      void this.#tags.load();
    }
  }

  /**
   * Takes an expense out of the bin, and offers to show it where it is now.
   * @param {BinRow} row The expense.
   * @returns {Promise<void>} Resolves when the change is over.
   */
  protected async restore({ expense: { id }, title }: BinRow): Promise<void> {
    if (this.isEmptying() || this.#restoring.has(id)) {
      return;
    }

    const userId = this.#userId();
    const ids = this.#store.binnedExpenses().map(expense => expense.id);
    const index = ids.indexOf(id);
    const neighbors = [...ids.slice(index + 1), ...ids.slice(0, index).reverse()];

    this.#isAsked.set(false);
    this.#restoring.add(id);

    const restored = await this.#store.update(id, { deletedAt: '' });

    this.#restoring.delete(id);

    if (this.#userId() !== userId) {
      return;
    }

    if (!restored) {
      this.#say('bin.notice.restoreFailed', {}, 'assertive');
    } else if (!this.#destroyRef.destroyed) {
      this.#noticeRef = this.#snackBar.open(
        this.#translate.instant('bin.notice.restored', { name: title }),
        this.#translate.instant('bin.show'),
        { duration: UNDO_SNACK_BAR_DURATION, politeness: 'polite' }
      );
      this.#noticeRef
        .onAction()
        .subscribe(() => void showExpense(this.#router, restored, this.#store.today()));
      this.#recoverFocus(neighbors);
    }
  }

  /**
   * Deletes for good what is on screen, if whoever asks for it agrees.
   * @returns {Promise<void>} Resolves when it is over, or has been refused.
   */
  protected async empty(): Promise<void> {
    if (this.isEmptying() || this.#dialogRef) {
      return;
    }

    const userId = this.#userId();
    // One on its way out of the bin is not for the question to count, nor to delete.
    const ids = this.#store
      .binnedExpenses()
      .map(({ id }) => id)
      .filter(id => !this.#restoring.has(id));

    if (ids.length === 0) {
      return;
    }

    if (!(await this.#isEmptyingConfirmed(ids.length)) || this.#userId() !== userId) {
      return;
    }

    this.#isAsked.set(false);
    this.isEmptying.set(true);

    const emptying = await this.#store.emptyBin(ids);

    this.isEmptying.set(false);

    if (this.#userId() === userId) {
      this.#sayEmptied(emptying);

      if (!this.#destroyRef.destroyed) {
        this.#recoverFocus([]);
      }
    }
  }

  /**
   * Asks whether to empty the bin. The focus starts on the button that refuses.
   * @param {number} count How many expenses it would delete.
   * @returns {Promise<boolean>} False too when the screen or the user goes meanwhile.
   */
  async #isEmptyingConfirmed(count: number): Promise<boolean> {
    // A notice that undoes or shows something would change what the question is about.
    this.#snackBar.dismiss();

    const answer$ = this.#confirm.confirm(
      'bin.empty.title',
      'bin.empty.message',
      'bin.empty.cancel',
      'bin.empty.confirm',
      { count },
      'delete',
      'ko'
    );
    // The service gives the answer alone, and the dialog has to close with the screen.
    const dialogRef = this.#dialog.openDialogs.at(-1);

    this.#dialogRef = dialogRef;
    this.#history.enter(() => dialogRef?.close());
    dialogRef?.beforeClosed().subscribe(() => {
      // Closed by `#closeOverlays()`, its entry in the history stays.
      if (this.#dialogRef === dialogRef) {
        this.#history.leave();
      }
    });

    const isConfirmed = await firstValueFrom(answer$, { defaultValue: false });

    if (this.#dialogRef !== dialogRef) {
      return false;
    }

    this.#dialogRef = undefined;

    return isConfirmed;
  }

  #sayEmptied({ deleted, failed }: TrackerBinEmptying): void {
    if (failed > 0) {
      this.#say('bin.notice.emptyFailed', { count: failed }, 'assertive');
    } else if (this.#store.binnedExpenses().length === 0) {
      this.#say('bin.notice.emptied');
    } else if (deleted > 0) {
      this.#say('bin.notice.deleted', { count: deleted });
    } else {
      // Another device took them out, and what came later is still there.
      this.#say('bin.notice.nothingDeleted');
    }
  }

  #say(
    key: string,
    params: Record<string, unknown> = {},
    politeness: 'polite' | 'assertive' = 'polite'
  ): void {
    this.#snackBar.open(this.#translate.instant(key, params), undefined, {
      duration: UNDO_SNACK_BAR_DURATION,
      politeness,
    });
  }

  #closeOverlays(): void {
    const dialogRef = this.#dialogRef;

    if (dialogRef) {
      this.#dialogRef = undefined;
      this.#history.forget();
      dialogRef.close();
    }

    this.#noticeRef?.dismiss();
    this.#noticeRef = undefined;
  }

  /**
   * Gives the focus to the first expense still there, or to the screen, when the focus was lost.
   * @param {readonly string[]} ids The ids of the expenses, in the order to try them.
   */
  #recoverFocus(ids: readonly string[]): void {
    afterNextRender(
      () => {
        const isListed = (id: string): boolean =>
          this.#store.binnedExpenses().some(expense => expense.id === id);

        if (!this.#destroyRef.destroyed && isFocusLost(this.#document, isListed)) {
          (this.#restoreButton(ids.find(isListed)) ?? this.#screen())?.focus();
        }
      },
      { injector: this.#injector }
    );
  }

  #restoreButton(id: string | undefined): HTMLElement | undefined {
    return [
      ...this.#host.nativeElement.querySelectorAll<HTMLElement>('button[data-expense-id]'),
    ].find(({ dataset }) => dataset['expenseId'] === id);
  }

  #screen(): HTMLElement | null {
    return this.#document.getElementById('mainContent');
  }
}
