import { inject, Injectable, Injector } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TranslateService } from '@ngx-translate/core';
import { map, Observable, Subject } from 'rxjs';

import { EcoAdminAllowlistAddDialogComponent } from './eco-admin-allowlist-add-dialog.component';
import {
  EcoAdminAllowlistRowAction,
  EcoAdminAllowlistRowDialogComponent,
  EcoAdminAllowlistRowDialogResult,
} from './eco-admin-allowlist-row-dialog.component';
import type { EcoAdminAllowlistRow } from './eco-admin-allowlist-view';

/** How long a notice stays: the six seconds of the panel's other snackbars. */
export const ECO_ADMIN_ALLOWLIST_NOTICE_MS = 6000;

/** What the snackbar says after each write. */
const NOTICES: Record<EcoAdminAllowlistRowAction, string> = {
  revoke: 'allowlist.snackbar.revoked',
  restore: 'allowlist.snackbar.restored',
  delete: 'allowlist.snackbar.deleted',
  note: 'allowlist.snackbar.noteSaved',
};

/**
 * Opens the dialogs of the allowlist and says what they did (AMBR-04).
 *
 * The dialogs write while open, so by the time one closes its write is through: the snackbar only
 * reports it, and has no action. Provide it on the members route: the header's button and the
 * list both open the add dialog, and the dialogs need that route's form pieces.
 */
@Injectable()
export class EcoAdminAllowlistActionsService {
  readonly #dialog = inject(MatDialog);
  readonly #snackBar = inject(MatSnackBar);
  readonly #translate = inject(TranslateService);
  readonly #injector = inject(Injector);
  readonly #added = new Subject<void>();

  /** Emits each time an add dialog closes having put addresses on the list. */
  readonly added$ = this.#added.asObservable();

  /**
   * Opens the add dialog.
   * @returns {Observable<number>} Emits once, when it closes: how many addresses it added.
   */
  add(): Observable<number> {
    const dialogRef = this.#dialog.open<EcoAdminAllowlistAddDialogComponent, unknown, number>(
      EcoAdminAllowlistAddDialogComponent,
      { injector: this.#injector, width: '480px', disableClose: true, autoFocus: 'textarea' }
    );

    dialogRef.afterClosed().subscribe(added => {
      if (added === undefined) {
        return;
      }

      if (added > 0) {
        this.#say('allowlist.snackbar.added', { count: added });
        this.#added.next();
      } else {
        this.#say('allowlist.snackbar.noneAdded');
      }
    });

    return dialogRef.afterClosed().pipe(map(added => added ?? 0));
  }

  /**
   * Opens the dialog of one write to a row.
   *
   * The dialog opens from a menu item, which is gone by the time it closes: the focus is not given
   * back to it, and whoever calls puts it on the row.
   * @param {EcoAdminAllowlistRowAction} action What to do.
   * @param {EcoAdminAllowlistRow} row The row.
   * @returns {Observable<EcoAdminAllowlistRowDialogResult | undefined>} Emits once, when it
   * closes: how it ended, or nothing when cancelled.
   */
  write(
    action: EcoAdminAllowlistRowAction,
    row: EcoAdminAllowlistRow
  ): Observable<EcoAdminAllowlistRowDialogResult | undefined> {
    const dialogRef = this.#dialog.open<
      EcoAdminAllowlistRowDialogComponent,
      unknown,
      EcoAdminAllowlistRowDialogResult
    >(EcoAdminAllowlistRowDialogComponent, {
      injector: this.#injector,
      width: '460px',
      disableClose: true,
      // A confirm opens on «Cancel·la», its first stop; the note on the field to write in.
      autoFocus: action === 'note' ? 'textarea' : 'first-tabbable',
      restoreFocus: false,
    });

    dialogRef.componentRef?.setInput('action', action);
    dialogRef.componentRef?.setInput('row', row);

    dialogRef.afterClosed().subscribe(result => {
      if (result === 'done') {
        this.#say(NOTICES[action], { email: row.email });
      }
    });

    return dialogRef.afterClosed();
  }

  /**
   * Shows a notice with no action, announced politely.
   * @param {string} key The translation key.
   * @param {Record<string, unknown>} [params] Its parameters.
   * @returns {void}
   */
  #say(key: string, params?: Record<string, unknown>): void {
    this.#snackBar.open(this.#translate.instant(key, params), undefined, {
      duration: ECO_ADMIN_ALLOWLIST_NOTICE_MS,
      politeness: 'polite',
    });
  }
}
