import { inject, Injectable, untracked } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { pocketBaseUserProfileStore } from '@plastik/auth/pocketbase/data-access';
import { EcoTenantRequest } from '@plastik/eco/entities';
import {
  ecoAdminCanRetryWrite,
  EcoAdminRequestDismissal,
  ecoAdminRequestsStore,
} from '@plastik/eco-admin/requests/data-access';
import { map, Observable } from 'rxjs';

import { EcoAdminDeferredWrites } from './eco-admin-deferred-writes.service';
import { EcoAdminRequestDiscardDialogComponent } from './eco-admin-request-discard-dialog.component';
import { EcoAdminRequestDrafts } from './eco-admin-request-drafts';
import { EcoAdminRequestOutcomes } from './eco-admin-request-outcomes.service';

/**
 * Dismisses a request with undo (AREQ-03, REQUIREMENTS §5.6: a resolution is final, so undo
 * cancels a write the client holds and never reverts one).
 *
 * The request leaves every list and count at once; the snackbar offers «Desfés»; the write runs
 * only when the snackbar closes without it. The reason the administrator wrote is kept until the
 * write goes through: an undone or a failed dismissal finds it again in the detail.
 */
@Injectable({ providedIn: 'root' })
export class EcoAdminRequestDismissService {
  readonly #store = inject(ecoAdminRequestsStore);
  readonly #deferred = inject(EcoAdminDeferredWrites);
  readonly #outcomes = inject(EcoAdminRequestOutcomes);
  readonly #dialog = inject(MatDialog);
  readonly #router = inject(Router);
  readonly #profile = inject(pocketBaseUserProfileStore);
  /** What was written for each request whose dismissal is not through yet. In memory only. */
  readonly #drafts = new EcoAdminRequestDrafts<EcoAdminRequestDismissal>(
    () => untracked(this.#profile.user)?.id ?? ''
  );

  /**
   * What the administrator wrote for a dismissal that was undone or failed.
   * @param {string} id The request.
   * @returns {EcoAdminRequestDismissal | null} The reason and whether it is sent, or null.
   */
  draftOf(id: string): EcoAdminRequestDismissal | null {
    return this.#drafts.get(id);
  }

  /**
   * Holds the dismissal and offers to undo it.
   * @param {EcoTenantRequest} request The request.
   * @param {EcoAdminRequestDismissal} dismissal The reason and whether it is sent.
   * @returns {void}
   */
  dismiss(request: EcoTenantRequest, dismissal: EcoAdminRequestDismissal): void {
    if (dismissal.reason.trim() !== '') {
      this.#drafts.keep(request.id, dismissal);
    }

    // Where the administrator dismissed it: the detail, or the list for a message's «×».
    const returnUrl = this.#router.url;

    this.#store.hold(request.id);
    this.#deferred.defer({
      messageKey: this.#messageKey(request, dismissal),
      undo: () => this.#store.release(request.id),
      write: shouldOutlivePage =>
        void this.#write(request, dismissal, returnUrl, shouldOutlivePage),
    });
  }

  /**
   * Discards a message after a light confirm (AREQ-08): no reason, and «Desfés» afterwards.
   * @param {EcoTenantRequest} request The message.
   * @returns {Observable<boolean>} Emits once: true when the administrator confirmed.
   */
  dismissMessage(request: EcoTenantRequest): Observable<boolean> {
    const dialogRef = this.#dialog.open<EcoAdminRequestDiscardDialogComponent, unknown, boolean>(
      EcoAdminRequestDiscardDialogComponent,
      { width: '28rem' }
    );

    dialogRef.componentRef?.setInput('name', request.name);

    return dialogRef.afterClosed().pipe(
      map(isConfirmed => {
        if (isConfirmed === true) {
          this.dismiss(request, { reason: '', shouldSendReply: false });
        }

        return isConfirmed === true;
      })
    );
  }

  /**
   * What the snackbar says: whether something goes out to the person when it closes.
   * @param {EcoTenantRequest} request The request.
   * @param {EcoAdminRequestDismissal} dismissal The reason and whether it is sent.
   * @returns {string} The translation key.
   */
  #messageKey(request: EcoTenantRequest, dismissal: EcoAdminRequestDismissal): string {
    if (request.type === 'ACCOUNT_DELETION') {
      return 'requests.snackbar.dismissedRgpd';
    }

    if (dismissal.shouldSendReply && dismissal.reason.trim() !== '') {
      return 'requests.snackbar.dismissedWithReply';
    }

    return request.type === 'CONTACT'
      ? 'requests.snackbar.messageDismissed'
      : 'requests.snackbar.dismissed';
  }

  /**
   * Writes the dismissal and says so when it did not go through. A dismissal that can be tried
   * again keeps its reason, and «Torna a la sol·licitud» goes back to where it was dismissed, the
   * detail showing the reason again.
   * @param {EcoTenantRequest} request The request.
   * @param {EcoAdminRequestDismissal} dismissal The reason and whether it is sent.
   * @param {string} returnUrl The address the dismissal was made from.
   * @param {boolean} shouldOutlivePage Whether the page is closing.
   * @returns {Promise<void>} Resolves when the outcome is on screen.
   */
  async #write(
    request: EcoTenantRequest,
    dismissal: EcoAdminRequestDismissal,
    returnUrl: string,
    shouldOutlivePage: boolean
  ): Promise<void> {
    const result = await this.#store.dismiss(request, dismissal, shouldOutlivePage);

    if (!ecoAdminCanRetryWrite(result)) {
      this.#drafts.drop(request.id);
    }

    if (await this.#outcomes.show(request.id, result, 'dismiss')) {
      void this.#router.navigateByUrl(returnUrl);
    }
  }
}
