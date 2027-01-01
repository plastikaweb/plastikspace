import { effect, inject, Injectable, untracked } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarRef } from '@angular/material/snack-bar';
import { TranslateService } from '@ngx-translate/core';
import {
  UNDO_SNACK_BAR_DURATION,
  UndoSnackBarComponent,
} from '@plastik/shared/notification/ui/mat-snackbar';
import { trackerSessionStore } from '@plastik/tracker/auth/data-access';
import { TrackerExpense } from '@plastik/tracker/entities';
import { trackerExpensesStore } from '@plastik/tracker/expenses/data-access';
import { TrackerSheetHistoryService } from '@plastik/tracker/util';
import { firstValueFrom, Subject } from 'rxjs';

import { expenseTitle, ListedExpense } from './expense-days';
import {
  ExpenseDetailAction,
  TrackerExpenseDetailComponent,
} from './tracker-expense-detail.component';

/**
 * Opens the detail of an expense, and takes an expense to the bin and back.
 *
 * It belongs to the whole application and not to the screen: the notice that offers to undo a deletion
 * goes on when somebody leaves the list.
 */
@Injectable({ providedIn: 'root' })
export class ExpenseDetailService {
  readonly #dialog = inject(MatDialog);
  readonly #snackBar = inject(MatSnackBar);
  readonly #translate = inject(TranslateService);
  readonly #store = inject(trackerExpensesStore);
  readonly #session = inject(trackerSessionStore);
  readonly #history = inject(TrackerSheetHistoryService);
  readonly #undoEnded$ = new Subject<TrackerExpense['id']>();
  /**
   * The id of an expense each time the undo of its deletion ends, well or not. The button that asked for
   * it has gone with the focus.
   */
  readonly undoEnded$ = this.#undoEnded$.asObservable();

  #dialogRef?: MatDialogRef<TrackerExpenseDetailComponent, ExpenseDetailAction>;
  #noticeRef?: MatSnackBarRef<UndoSnackBarComponent>;
  #userId = untracked(() => this.#session.user()?.id);

  constructor() {
    effect(() => {
      const userId = this.#session.user()?.id;

      if (userId !== this.#userId) {
        this.#userId = userId;
        untracked(() => {
          this.close();
          // It names an expense, and whoever signs in next must not see it nor undo anything.
          this.#noticeRef?.dismiss();
          this.#noticeRef = undefined;
        });
      }
    });
  }

  /**
   * Opens the detail of an expense. The focus is not given back to its row, which may go: whoever calls
   * looks for it.
   * @param {ListedExpense} listed The expense.
   * @returns {Promise<ExpenseDetailAction | undefined>} What was asked for, once the detail has closed.
   */
  async open(listed: ListedExpense): Promise<ExpenseDetailAction | undefined> {
    if (this.#dialogRef) {
      return undefined;
    }

    // Undoing behind an open detail would change the expense that it shows.
    this.#snackBar.dismiss();

    const dialogRef = this.#dialog.open<
      TrackerExpenseDetailComponent,
      unknown,
      ExpenseDetailAction
    >(TrackerExpenseDetailComponent, {
      panelClass: 'tracker-sheet',
      width: '480px',
      maxWidth: '100vw',
      autoFocus: 'first-heading',
      restoreFocus: false,
    });

    this.#dialogRef = dialogRef;
    dialogRef.componentRef?.setInput('listed', listed);
    dialogRef.componentRef?.setInput('today', untracked(this.#store.today));
    this.#history.enter(() => dialogRef.close());
    dialogRef.beforeClosed().subscribe(() => {
      // Closed by `close()`, its entry in the history stays.
      if (this.#dialogRef === dialogRef) {
        this.#history.leave();
      }
    });

    const action = await firstValueFrom(dialogRef.afterClosed(), { defaultValue: undefined });

    if (this.#dialogRef !== dialogRef) {
      return undefined;
    }

    this.#dialogRef = undefined;

    return action;
  }

  /** Closes the detail, if it is open, because the router is going elsewhere. */
  close(): void {
    const dialogRef = this.#dialogRef;

    if (dialogRef) {
      this.#dialogRef = undefined;
      this.#history.forget();
      dialogRef.close();
    }
  }

  /**
   * Takes an expense to the bin, and offers to bring it back.
   * @param {ListedExpense} listed The expense.
   * @returns {Promise<boolean>} Whether it is in the bin. When it is not, a notice has said so.
   */
  async remove(listed: ListedExpense): Promise<boolean> {
    const userId = this.#userId;
    const { id } = listed.expense;
    const isRemoved = !!(await this.#store.update(id, {
      deletedAt: untracked(this.#store.today),
    }));

    if (this.#userId !== userId) {
      return false;
    }

    if (!isRemoved) {
      this.#sayFailure('expenses.notice.deleteFailed');

      return false;
    }

    const notice = this.#snackBar.openFromComponent(UndoSnackBarComponent, {
      politeness: 'polite',
    });

    this.#noticeRef = notice;
    notice.instance.messageKey.set('expenses.notice.deleted');
    notice.instance.messageParams.set({ name: expenseTitle(listed) });
    notice.onAction().subscribe(() => void this.#restore(id));

    return true;
  }

  async #restore(id: string): Promise<void> {
    const userId = this.#userId;
    const isRestored = !!(await this.#store.update(id, { deletedAt: '' }));

    if (this.#userId !== userId) {
      return;
    }

    this.#undoEnded$.next(id);

    if (!isRestored) {
      this.#sayFailure('expenses.notice.undoFailed');
    }
  }

  #sayFailure(key: string): void {
    this.#snackBar.open(this.#translate.instant(key), undefined, {
      duration: UNDO_SNACK_BAR_DURATION,
      politeness: 'assertive',
    });
  }
}
