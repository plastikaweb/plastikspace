import { inject, Injectable, Injector } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarRef } from '@angular/material/snack-bar';
import { TranslateService } from '@ngx-translate/core';
import {
  UNDO_SNACK_BAR_DURATION,
  UndoSnackBarComponent,
} from '@plastik/shared/notification/ui/mat-snackbar';
import { TrackerTag } from '@plastik/tracker/entities';
import { TrackerTagChanges, trackerTagsStore } from '@plastik/tracker/tags/data-access';
import { TrackerSheetHistoryService } from '@plastik/tracker/util';
import { firstValueFrom, Subject } from 'rxjs';

import {
  TrackerTagSheetComponent,
  TrackerTagSheetOutcome,
  TrackerTagSheetResult,
} from './tracker-tag-sheet.component';

/**
 * Opens the sheet of a tag, says what it did and undoes it when asked.
 *
 * Provide it on the route: the sheet needs the form pieces of that route.
 */
@Injectable()
export class TrackerTagEditorService {
  readonly #dialog = inject(MatDialog);
  readonly #snackBar = inject(MatSnackBar);
  readonly #translate = inject(TranslateService);
  readonly #injector = inject(Injector);
  readonly #store = inject(trackerTagsStore);
  readonly #history = inject(TrackerSheetHistoryService);
  readonly #undoEnded = new Subject<string>();
  #dialogRef?: MatDialogRef<TrackerTagSheetComponent, TrackerTagSheetResult>;
  #noticeRef?: MatSnackBarRef<UndoSnackBarComponent>;

  /**
   * Emits the id of a tag each time an undo ends, well or not. The button that asked for it has gone
   * with the focus. A deleted tag that is back has a new id.
   */
  readonly undoEnded$ = this.#undoEnded.asObservable();

  /**
   * Opens the sheet of a tag. The focus is not given back to its row, which may move or go: whoever
   * calls looks for it.
   * @param {TrackerTag} tag The tag.
   * @returns {Promise<void>} Resolves when the sheet has closed.
   */
  async edit(tag: TrackerTag): Promise<void> {
    // Undoing behind an open sheet would change the tag that it shows.
    this.#snackBar.dismiss();

    const dialogRef = this.#dialog.open<TrackerTagSheetComponent, unknown, TrackerTagSheetResult>(
      TrackerTagSheetComponent,
      {
        injector: this.#injector,
        panelClass: 'tracker-sheet',
        width: '560px',
        maxWidth: '100vw',
        disableClose: true,
        // Not the name: on a phone the keyboard would cover the colors and the icons.
        autoFocus: 'first-heading',
        restoreFocus: false,
      }
    );
    const sheet = dialogRef.componentInstance;
    let writing: Promise<TrackerTagSheetOutcome | null> = Promise.resolve(null);

    this.#dialogRef = dialogRef;
    dialogRef.componentRef?.setInput('tag', tag);

    this.#history.enter(() => dialogRef.close());
    dialogRef.beforeClosed().subscribe(() => {
      writing = sheet.pendingWrite();
      this.#history.leave();
    });

    const result = await firstValueFrom(dialogRef.afterClosed());

    // Not awaited: the focus goes back to the row now, whatever the server takes to answer.
    void this.#say(tag, dialogRef, result ? Promise.resolve(result) : writing);
  }

  /**
   * Closes the sheet and the notice, if they are open. For the screen that goes: Material closes a
   * dialog with the buttons of the browser, but not when the router goes elsewhere, as it does when the
   * session ends. The notice names a tag, and whoever signs in next must not see it nor undo anything.
   */
  close(): void {
    this.#dialogRef?.close();
    this.#dialogRef = undefined;
    this.#noticeRef?.dismiss();
  }

  /**
   * Says what a sheet did, once it is known: the back button closes it with its write still out.
   * @param {TrackerTag} tag The tag, as it was.
   * @param {MatDialogRef<TrackerTagSheetComponent>} dialogRef The sheet.
   * @param {Promise<TrackerTagSheetOutcome | null>} writing What it did, null when it wrote nothing.
   * @returns {Promise<void>} Resolves when it is said.
   */
  async #say(
    tag: TrackerTag,
    dialogRef: MatDialogRef<TrackerTagSheetComponent>,
    writing: Promise<TrackerTagSheetOutcome | null>
  ): Promise<void> {
    const outcome = await writing;

    // The screen may have gone meanwhile, or another sheet be open.
    if (!outcome || this.#dialogRef !== dialogRef) {
      return;
    }

    if ('action' in outcome) {
      this.#sayAndOfferUndo(tag, outcome);
    } else {
      this.#sayFailure(outcome.errorKey);
    }
  }

  #sayFailure(key: string): void {
    this.#snackBar.open(this.#translate.instant(key), undefined, {
      duration: UNDO_SNACK_BAR_DURATION,
      politeness: 'assertive',
    });
  }

  #sayAndOfferUndo(tag: TrackerTag, { action, changes }: TrackerTagSheetResult): void {
    const isRenamed = changes.name !== undefined;
    const notice = this.#snackBar.openFromComponent(UndoSnackBarComponent, {
      politeness: 'polite',
    });

    this.#noticeRef = notice;
    notice.instance.messageKey.set(`tags.notice.${isRenamed ? 'renamed' : action}`);
    notice.instance.messageParams.set({
      name: tag.name,
      newName: changes.name ?? '',
      count: this.#store.uses()?.[tag.id] ?? 0,
    });
    notice.onAction().subscribe(() => void this.#undo(tag, changes));
  }

  /**
   * Writes back what the tag had, and only that: the rest may have changed since.
   * @param {TrackerTag} tag The tag, as it was.
   * @param {TrackerTagChanges} changes What was written, empty when it was deleted.
   * @returns {Promise<void>} Resolves when it is back, or has said that it is not.
   */
  async #undo(tag: TrackerTag, changes: TrackerTagChanges): Promise<void> {
    const fields = Object.keys(changes) as (keyof TrackerTagChanges)[];
    const before = Object.fromEntries(fields.map(field => [field, tag[field]]));
    let id: string | undefined = tag.id;

    if (fields.length === 0) {
      id = (await this.#store.create(tag.name, { color: tag.color, icon: tag.icon }))?.id;
    } else if ((await this.#store.update(tag.id, before)) !== 'saved') {
      id = undefined;
    }

    this.#undoEnded.next(id ?? tag.id);

    if (!id) {
      this.#sayFailure('tags.notice.undoFailed');
    }
  }
}
