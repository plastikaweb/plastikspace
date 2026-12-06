import { inject, Injectable, untracked } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { pocketBaseUserProfileStore } from '@plastik/auth/pocketbase/data-access';
import {
  ecoAdminRequestsStore,
  EcoAdminRequestWriteResult,
} from '@plastik/eco-admin/requests/data-access';
import { firstValueFrom } from 'rxjs';

import { EcoAdminRequestConflictDialogComponent } from './eco-admin-request-conflict-dialog.component';
import {
  EcoAdminRequestFailureDialogComponent,
  EcoAdminRequestWriteAction,
} from './eco-admin-request-failure-dialog.component';

/**
 * Tells the administrator how a held write ended, when there is something to tell (AREQ-09).
 * A write that went through says nothing: the lists already show it. A refused one that someone
 * else resolved first opens «Algú s'hi ha avançat». Any other end opens the failure dialog.
 */
@Injectable({ providedIn: 'root' })
export class EcoAdminRequestOutcomes {
  readonly #store = inject(ecoAdminRequestsStore);
  readonly #dialog = inject(MatDialog);
  readonly #profile = inject(pocketBaseUserProfileStore);

  /**
   * Shows the end of a write.
   * @param {string} id The request.
   * @param {EcoAdminRequestWriteResult} result How the write ended.
   * @param {EcoAdminRequestWriteAction} action What was being written.
   * @returns {Promise<boolean>} True when the administrator asks to go back to what they wrote.
   */
  async show(
    id: string,
    result: EcoAdminRequestWriteResult,
    action: EcoAdminRequestWriteAction
  ): Promise<boolean> {
    if (result === 'done') {
      return false;
    }

    if (result === 'conflict') {
      const name = await this.#store.resolverName(id);

      this.#dialog
        .open(EcoAdminRequestConflictDialogComponent, {
          role: 'alertdialog',
          autoFocus: 'first-tabbable',
        })
        .componentRef?.setInput('name', name);

      return false;
    }

    const dialogRef = this.#dialog.open<EcoAdminRequestFailureDialogComponent, unknown, boolean>(
      EcoAdminRequestFailureDialogComponent,
      { role: 'alertdialog', autoFocus: 'first-tabbable', width: '32rem' }
    );

    // A held write goes out even when the session was closed meanwhile; its failure is still said,
    // but the reply dialog and the detail need a session to go back to.
    const hasSession = untracked(this.#profile.user) !== null;

    dialogRef.componentRef?.setInput('action', action);
    dialogRef.componentRef?.setInput('result', result);
    dialogRef.componentRef?.setInput('canGoBack', hasSession);

    return (await firstValueFrom(dialogRef.afterClosed())) === true && hasSession;
  }
}
