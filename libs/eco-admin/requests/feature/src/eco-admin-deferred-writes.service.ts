import { DOCUMENT } from '@angular/common';
import { DestroyRef, inject, Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

import { EcoAdminUndoSnackBarComponent } from './eco-admin-undo-snack-bar.component';

/** A write that waits for its snackbar to close. */
export interface EcoAdminDeferredWrite {
  /** The translation key of what the snackbar says. */
  readonly messageKey: string;
  /** Runs when «Desfés» is pressed: nothing is written. */
  readonly undo: () => void;
  /**
   * Runs when the snackbar closes without «Desfés», or when the page is closing.
   * @param shouldOutlivePage True when the page is closing: the request must go on without it.
   */
  readonly write: (shouldOutlivePage: boolean) => void;
}

/**
 * Holds a write until its snackbar closes (AREQ-03, AREQ-07, REQUIREMENTS §5.6: a resolution is
 * final and a mail cannot be taken back, so «Desfés» cancels a write the client still holds and
 * never reverts one).
 *
 * The snackbar says that the write goes out when it closes. Closing or reloading the page closes it
 * too, so the write goes out then: a reply the administrator believes saved is never dropped in
 * silence. The service is a root one so that the write survives the inbox being left meanwhile.
 * Closing the session does not stop it either: the store sends a held write as the session that
 * confirmed it (`ecoAdminRequestsStore.hold`).
 */
@Injectable({ providedIn: 'root' })
export class EcoAdminDeferredWrites {
  readonly #snackBar = inject(MatSnackBar);
  /** The writes still waiting, each as the function that sends it because the page is closing. */
  readonly #waiting = new Set<() => void>();

  constructor() {
    const view = inject(DOCUMENT).defaultView;
    const sendAll = (): void => {
      for (const sendNow of [...this.#waiting]) {
        sendNow();
      }
    };

    view?.addEventListener('pagehide', sendAll);
    inject(DestroyRef).onDestroy(() => view?.removeEventListener('pagehide', sendAll));
  }

  /**
   * Shows the snackbar with «Desfés» and settles the write once.
   * It is undone, written when the snackbar closes, or written at once because the page is closing.
   * @param {EcoAdminDeferredWrite} deferred The message, the undo and the write.
   * @returns {void}
   */
  defer(deferred: EcoAdminDeferredWrite): void {
    let isSettled = false;
    const settle = (run: () => void): void => {
      if (!isSettled) {
        isSettled = true;
        this.#waiting.delete(sendNow);
        run();
      }
    };
    // The snackbar counts its own time: it stops while it has the pointer or the focus.
    const snackBarRef = this.#snackBar.openFromComponent(EcoAdminUndoSnackBarComponent, {
      politeness: 'polite',
    });
    const sendNow = (): void => {
      settle(() => deferred.write(true));
      // Sent: a page that comes back must not still offer to undo it.
      snackBarRef.dismiss();
    };

    snackBarRef.instance.messageKey.set(deferred.messageKey);
    this.#waiting.add(sendNow);
    snackBarRef
      .afterDismissed()
      .subscribe(({ dismissedByAction }) =>
        settle(dismissedByAction ? deferred.undo : () => deferred.write(false))
      );
  }
}
