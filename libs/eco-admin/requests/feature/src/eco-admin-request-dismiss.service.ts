import { inject, Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TranslateService } from '@ngx-translate/core';
import { EcoTenantRequest } from '@plastik/eco/entities';
import {
  EcoAdminRequestDismissal,
  ecoAdminRequestsStore,
} from '@plastik/eco-admin/requests/data-access';

import { EcoAdminRequestConflictDialogComponent } from './eco-admin-request-conflict-dialog.component';

/** How long «Desfés» stays on screen (DESIGN-BRIEF: about six seconds). */
export const ECO_ADMIN_UNDO_DURATION = 6000;

/**
 * Dismisses a request with undo (AREQ-03, REQUIREMENTS §5.6: a resolution is final, so undo
 * cancels a write the client holds and never reverts one).
 *
 * The request leaves every list and count at once; the snackbar offers «Desfés»; the write runs
 * only when the snackbar closes without it. The service is a root one so that the write survives
 * the inbox being left meanwhile.
 */
@Injectable({ providedIn: 'root' })
export class EcoAdminRequestDismissService {
  readonly #store = inject(ecoAdminRequestsStore);
  readonly #snackBar = inject(MatSnackBar);
  readonly #dialog = inject(MatDialog);
  readonly #translate = inject(TranslateService);

  /**
   * Holds the dismissal and offers to undo it.
   * @param {EcoTenantRequest} request The request.
   * @param {EcoAdminRequestDismissal} dismissal The reason and whether it is sent.
   * @returns {void}
   */
  dismiss(request: EcoTenantRequest, dismissal: EcoAdminRequestDismissal): void {
    const isLegalReply = request.type === 'ACCOUNT_DELETION';
    const hasReply = isLegalReply || (dismissal.shouldSendReply && dismissal.reason.trim() !== '');
    const messageKey = isLegalReply
      ? 'requests.snackbar.dismissedRgpd'
      : hasReply
        ? 'requests.snackbar.dismissedWithReply'
        : 'requests.snackbar.dismissed';

    this.#store.hold(request.id);
    this.#snackBar
      .open(
        this.#translate.instant(messageKey),
        this.#translate.instant('requests.snackbar.undo'),
        { duration: ECO_ADMIN_UNDO_DURATION, politeness: 'polite' }
      )
      .afterDismissed()
      .subscribe(({ dismissedByAction }) => {
        if (dismissedByAction) {
          this.#store.release(request.id);

          return;
        }

        void this.#write(request, dismissal);
      });
  }

  /**
   * Writes the dismissal, and says so when someone got there first or it failed.
   * @param {EcoTenantRequest} request The request.
   * @param {EcoAdminRequestDismissal} dismissal The reason and whether it is sent.
   * @returns {Promise<void>} Resolves when the outcome is on screen.
   */
  async #write(request: EcoTenantRequest, dismissal: EcoAdminRequestDismissal): Promise<void> {
    const result = await this.#store.dismiss(request, dismissal);

    if (result === 'conflict') {
      const name = await this.#store.resolverName(request.id);

      this.#dialog
        .open(EcoAdminRequestConflictDialogComponent, {
          role: 'alertdialog',
          autoFocus: 'first-tabbable',
        })
        .componentRef?.setInput('name', name);
    } else if (result === 'error') {
      this.#snackBar.open(this.#translate.instant('requests.snackbar.failed'), undefined, {
        duration: ECO_ADMIN_UNDO_DURATION,
        politeness: 'assertive',
      });
    }
  }
}
