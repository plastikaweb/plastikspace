import { formatDate } from '@angular/common';
import {
  createEnvironmentInjector,
  effect,
  EnvironmentInjector,
  inject,
  Injectable,
  LOCALE_ID,
  untracked,
} from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarRef } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import {
  UNDO_SNACK_BAR_DURATION,
  UndoSnackBarComponent,
} from '@plastik/shared/notification/ui/mat-snackbar';
import { trackerSessionStore } from '@plastik/tracker/auth/data-access';
import { TRACKER_URLS, TrackerExpense } from '@plastik/tracker/entities';
import {
  isInTrackerExpensesQuery,
  trackerExpensesStore,
} from '@plastik/tracker/expenses/data-access';
import { trackerTagsStore } from '@plastik/tracker/tags/data-access';
import { isPlannedExpense, TrackerSheetHistoryService } from '@plastik/tracker/util';
import { firstValueFrom, Subject } from 'rxjs';

import { provideTrackerExpenseForm } from './provide-tracker-expense-form';
import { draftOf, hasUnsavedWork, newDraft, TrackerExpenseDraft } from './tracker-expense-draft';
import { TrackerExpenseSheetComponent } from './tracker-expense-sheet.component';
import { TrackerExpenseWriterService, TrackerSavedExpense } from './tracker-expense-writer.service';

/**
 * Opens the sheet of an expense from any screen, says what it did, and undoes it or goes on with what
 * was left half written when asked.
 *
 * It brings its own form pieces, so its library can be loaded apart and the first files of the
 * application stay without them.
 */
@Injectable({ providedIn: 'root' })
export class TrackerExpenseEditorService {
  readonly #dialog = inject(MatDialog);
  readonly #snackBar = inject(MatSnackBar);
  readonly #translate = inject(TranslateService);
  readonly #expenses = inject(trackerExpensesStore);
  readonly #tags = inject(trackerTagsStore);
  readonly #session = inject(trackerSessionStore);
  readonly #writer = inject(TrackerExpenseWriterService);
  readonly #history = inject(TrackerSheetHistoryService);
  readonly #router = inject(Router);
  readonly #locale = inject(LOCALE_ID);
  readonly #changed$ = new Subject<TrackerExpense['id']>();
  /**
   * The id of an expense that was just saved, with the sheet already closed, or whose change was undone.
   * Its row may be in another place, or gone, and the focus with it.
   */
  readonly changed$ = this.#changed$.asObservable();
  readonly #injector = createEnvironmentInjector(
    [provideTrackerExpenseForm()],
    inject(EnvironmentInjector)
  );
  #dialogRef?: MatDialogRef<TrackerExpenseSheetComponent, TrackerSavedExpense>;
  #noticeRef?: MatSnackBarRef<UndoSnackBarComponent>;
  #userId = untracked(() => this.#session.user()?.id);

  constructor() {
    // Read before anyone opens the sheet, they are there when it does.
    if (this.#userId && untracked(this.#tags.status) === 'idle') {
      void this.#tags.load();
    }

    effect(() => {
      const userId = this.#session.user()?.id;

      if (userId !== this.#userId) {
        this.#userId = userId;
        untracked(() => this.close());
      }
    });
  }

  /**
   * Opens the sheet of a new expense, with the date of today. It takes the focus to the amount before
   * returning: called from a tap, a phone then opens the keyboard.
   * @returns {Promise<void>} Resolves when the sheet has closed and its notice is out.
   */
  add(): Promise<void> {
    return this.#open(newDraft(new Date()));
  }

  /**
   * Opens the sheet of an expense.
   * @param {TrackerExpense} expense The expense.
   * @returns {Promise<void>} Resolves when the sheet has closed and its notice is out.
   */
  edit(expense: TrackerExpense): Promise<void> {
    return this.#open(draftOf(expense));
  }

  /**
   * Opens the sheet of a new expense that says what another one does, with the date of today.
   * @param {TrackerExpense} expense The expense to copy.
   * @returns {Promise<void>} Resolves when the sheet has closed and its notice is out.
   */
  duplicate(expense: TrackerExpense): Promise<void> {
    return this.#open(draftOf(expense, new Date()));
  }

  /** Closes the sheet and the notice, and forgets what was in them. For when the session ends. */
  close(): void {
    const dialogRef = this.#dialogRef;
    const noticeRef = this.#noticeRef;

    this.#dialogRef = undefined;
    this.#noticeRef = undefined;
    // The application goes to the sign-in screen at the same time.
    this.#history.forget();
    dialogRef?.close();
    noticeRef?.dismiss();
  }

  /**
   * Opens the sheet with a draft.
   * @param {TrackerExpenseDraft} draft What it opens with.
   * @param {Element | null} opener What takes the focus when it closes. «Continua» goes with its notice,
   * so a sheet opened from there gives the focus to what opened the first one.
   * @returns {Promise<void>} Resolves when the sheet has closed and its notice is out.
   */
  async #open(draft: TrackerExpenseDraft, opener = document.activeElement): Promise<void> {
    if (this.#dialogRef) {
      return;
    }

    // Undoing behind an open sheet would change what is being written over.
    this.#snackBar.dismiss();

    const isNew = draft.kind === 'add';
    const dialogRef = this.#dialog.open<TrackerExpenseSheetComponent, unknown, TrackerSavedExpense>(
      TrackerExpenseSheetComponent,
      {
        injector: this.#injector,
        panelClass: 'tracker-sheet',
        width: '560px',
        maxWidth: '100vw',
        disableClose: true,
        autoFocus: isNew ? 'input' : 'first-heading',
        restoreFocus: opener instanceof HTMLElement ? opener : true,
      }
    );
    const sheet = dialogRef.componentInstance;

    this.#dialogRef = dialogRef;
    dialogRef.componentRef?.setInput('draft', draft);

    if (isNew) {
      dialogRef.componentRef?.changeDetectorRef.detectChanges();
      (dialogRef.componentRef?.location.nativeElement as HTMLElement | undefined)
        ?.querySelector('input')
        ?.focus();
    }

    this.#history.enter(() => dialogRef.close());
    dialogRef.beforeClosed().subscribe(() => this.#history.leave());

    const result = await firstValueFrom(dialogRef.afterClosed(), { defaultValue: undefined });
    const saved = result ?? (await sheet.pendingSave());

    if (this.#dialogRef !== dialogRef) {
      return;
    }

    this.#dialogRef = undefined;

    if (saved) {
      this.#offerUndo(saved);
      this.#changed$.next(saved.id);
    } else {
      this.#offerToGoOn(sheet.currentDraft(), opener);
    }
  }

  #offerUndo(saved: TrackerSavedExpense): void {
    if (saved.previous && Object.keys(saved.previous).length === 0) {
      return;
    }

    const isPlanned = isPlannedExpense(saved, this.#expenses.today());
    const added = isPlanned ? 'planned' : 'added';
    const isElsewhere = this.#isOutOfList(saved.date);
    const unseen = isElsewhere ? 'Elsewhere' : this.#isFilteredOut(saved) ? 'Hidden' : '';
    const notice = this.#notify(
      `expenses.notice.${saved.previous ? 'edited' : added}${unseen}`,
      () => void this.#undo(saved)
    );

    if (isElsewhere) {
      // `MMMM` brings its preposition in Catalan: «de gener», «d’abril».
      notice.messageParams.set({ month: formatDate(saved.date, `MMMM 'de' y`, this.#locale) });
    }
  }

  /**
   * Whether the list that was last read does not show a day.
   * @param {string} date The day, as `YYYY-MM-DD`.
   * @returns {boolean} False when no list was read.
   */
  #isOutOfList(date: string): boolean {
    const { from = null, to = null } = untracked(this.#expenses.query) ?? {};

    return (from !== null && date < from) || (to !== null && date > to);
  }

  /**
   * Whether the filters of the list on screen leave an expense out. From another screen they are not in
   * sight, and the notice does not speak of them.
   * @param {TrackerSavedExpense} saved The expense.
   * @returns {boolean} False when no list was read.
   */
  #isFilteredOut(saved: TrackerSavedExpense): boolean {
    const query = untracked(this.#expenses.query);
    const [path] = this.#router.url.split(/[?#]/);

    return (
      path === TRACKER_URLS.expenses &&
      query !== null &&
      !isInTrackerExpensesQuery({ ...saved, deletedAt: '' }, query)
    );
  }

  /**
   * Offers to go on with a sheet that was closed. Until the notice goes, its tags stay: they are part of
   * what is offered back.
   * @param {TrackerExpenseDraft} draft What it had.
   * @param {Element | null} opener What opened it.
   */
  #offerToGoOn(draft: TrackerExpenseDraft, opener: Element | null): void {
    if (!hasUnsavedWork(draft)) {
      void this.#discard(draft);

      return;
    }

    const notice = this.#notify(
      `expenses.notice.${draft.kind === 'edit' ? 'editDiscarded' : 'addDiscarded'}`,
      () => void this.#open(draft, opener),
      () => void this.#discard(draft)
    );

    notice.actionKey.set('expenses.notice.goOn');
    notice.shortcutKeys.set({
      control: 'expenses.notice.goOnShortcut',
      command: 'expenses.notice.goOnShortcutMac',
    });
  }

  #notify(messageKey: string, onAction: () => void, onExpired?: () => void): UndoSnackBarComponent {
    const notice = this.#snackBar.openFromComponent(UndoSnackBarComponent, {
      politeness: 'polite',
    });

    this.#noticeRef = notice;
    notice.instance.messageKey.set(messageKey);
    notice.afterDismissed().subscribe(({ dismissedByAction }) => {
      if (dismissedByAction) {
        onAction();
      } else {
        onExpired?.();
      }
    });

    return notice.instance;
  }

  async #undo(saved: TrackerSavedExpense): Promise<void> {
    const userId = this.#userId;
    const isUndone = await this.#writer.undo(saved);

    if (this.#userId !== userId) {
      return;
    }

    if (isUndone) {
      this.#changed$.next(saved.id);
    } else {
      this.#snackBar.open(this.#translate.instant('expenses.notice.undoFailed'), undefined, {
        duration: UNDO_SNACK_BAR_DURATION,
        politeness: 'assertive',
      });
    }
  }

  async #discard({ written }: TrackerExpenseDraft): Promise<void> {
    if (written.length > 0) {
      await this.#writer.release(written);
      void this.#tags.load();
    }
  }
}
