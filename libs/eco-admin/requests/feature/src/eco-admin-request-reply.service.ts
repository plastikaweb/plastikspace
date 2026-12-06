import { hasModifierKey } from '@angular/cdk/keycodes';
import { inject, Injectable, Injector, untracked } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { pocketBaseUserProfileStore } from '@plastik/auth/pocketbase/data-access';
import { EcoTenantRequest } from '@plastik/eco/entities';
import {
  ecoAdminCanRetryWrite,
  EcoAdminRequestReply,
  ecoAdminRequestsStore,
} from '@plastik/eco-admin/requests/data-access';
import { filter, map, Observable } from 'rxjs';

import { EcoAdminDeferredWrites } from './eco-admin-deferred-writes.service';
import { EcoAdminRequestDrafts } from './eco-admin-request-drafts';
import { EcoAdminRequestOutcomes } from './eco-admin-request-outcomes.service';
import { EcoAdminRequestReplyDialogComponent } from './eco-admin-request-reply-dialog.component';

/**
 * Answers a request from the panel (AREQ-07), with undo.
 *
 * The dialog closes with the reply; the snackbar says it is saved and goes out when it closes, and
 * offers «Desfés»; the write, which NOT-07 mails, runs only when the snackbar closes without it. A
 * message leaves the list meanwhile, since its answer resolves it (AREQ-08); an account deletion
 * stays in it, marked, since its reply leaves it pending.
 *
 * What the administrator wrote is kept, in memory only and as theirs, until the reply is through:
 * an undone or a failed reply opens the dialog again with it. The failure is said in its own
 * dialog, because the reply dialog closed six seconds before.
 */
@Injectable({ providedIn: 'root' })
export class EcoAdminRequestReplyService {
  readonly #store = inject(ecoAdminRequestsStore);
  readonly #deferred = inject(EcoAdminDeferredWrites);
  readonly #outcomes = inject(EcoAdminRequestOutcomes);
  readonly #dialog = inject(MatDialog);
  readonly #profile = inject(pocketBaseUserProfileStore);
  /** The reply written for each request whose write is not through yet. Never stored. */
  readonly #drafts = new EcoAdminRequestDrafts<EcoAdminRequestReply>(
    () => untracked(this.#profile.user)?.id ?? ''
  );

  /**
   * Opens the reply dialog, and holds the reply it closes with.
   * @param {EcoTenantRequest} request The request.
   * @param {Injector} injector The injector of the inbox route, which has the form's pieces and
   * outlives the detail: the dialog may open again after it has closed.
   * @returns {Observable<boolean>} Emits once: true when a reply was written and is waiting.
   */
  open(request: EcoTenantRequest, injector: Injector): Observable<boolean> {
    const dialogRef = this.#dialog.open<
      EcoAdminRequestReplyDialogComponent,
      unknown,
      EcoAdminRequestReply
    >(EcoAdminRequestReplyDialogComponent, {
      injector,
      width: '36rem',
      // The backdrop must not throw the text away (DESIGN-BRIEF); Escape still closes, below.
      disableClose: true,
      // A message opens on the field to write in: its first stop is the quoted message, which the
      // administrator has just read in the detail. A deletion opens on its planned date.
      autoFocus: request.type === 'CONTACT' ? 'textarea' : 'first-tabbable',
    });

    dialogRef.componentRef?.setInput('request', request);
    dialogRef.componentRef?.setInput('draft', this.#drafts.get(request.id));

    dialogRef
      .keydownEvents()
      .pipe(filter(event => event.key === 'Escape' && !hasModifierKey(event)))
      .subscribe(event => {
        event.preventDefault();
        dialogRef.close();
      });

    return dialogRef.afterClosed().pipe(
      map(reply => {
        if (reply) {
          this.#hold(request, reply, injector);
        }

        return reply !== undefined;
      })
    );
  }

  /**
   * Holds a reply until the snackbar closes, then writes it.
   * @param {EcoTenantRequest} request The request.
   * @param {EcoAdminRequestReply} reply The text and the planned day.
   * @param {Injector} injector The injector the dialog opens with.
   * @returns {void}
   */
  #hold(request: EcoTenantRequest, reply: EcoAdminRequestReply, injector: Injector): void {
    this.#drafts.keep(request.id, reply);

    if (request.type === 'CONTACT') {
      this.#store.hold(request.id);
    } else {
      this.#store.holdInPlace(request.id);
    }

    this.#deferred.defer({
      messageKey: 'requests.snackbar.replySaved',
      undo: () => this.#store.release(request.id),
      write: shouldOutlivePage => void this.#write(request, reply, injector, shouldOutlivePage),
    });
  }

  /**
   * Writes the reply and says so when it did not go through. A reply that can be tried again
   * keeps its text, and «Torna a la resposta» opens the dialog with it.
   * @param {EcoTenantRequest} request The request.
   * @param {EcoAdminRequestReply} reply The text and the planned day.
   * @param {Injector} injector The injector the dialog opens with.
   * @param {boolean} shouldOutlivePage Whether the page is closing.
   * @returns {Promise<void>} Resolves when the outcome is on screen.
   */
  async #write(
    request: EcoTenantRequest,
    reply: EcoAdminRequestReply,
    injector: Injector,
    shouldOutlivePage: boolean
  ): Promise<void> {
    const result = await this.#store.reply(request, reply, shouldOutlivePage);

    if (!ecoAdminCanRetryWrite(result)) {
      this.#drafts.drop(request.id);
    }

    if (await this.#outcomes.show(request.id, result, 'reply')) {
      // As the lists hold it now: the failed write may have left it changed.
      const current = this.#store.pending().find(({ id }) => id === request.id) ?? request;

      this.open(current, injector).subscribe();
    }
  }
}
