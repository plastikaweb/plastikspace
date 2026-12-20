import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { MatButton } from '@angular/material/button';
import {
  MatDialogActions,
  MatDialogClose,
  MatDialogContent,
  MatDialogTitle,
} from '@angular/material/dialog';
import { TranslatePipe } from '@ngx-translate/core';
import {
  ecoAdminCanRetryWrite,
  EcoAdminRequestWriteResult,
} from '@plastik/eco-admin/requests/data-access';

/** What the administrator was doing when the write failed. */
export type EcoAdminRequestWriteAction = 'reply' | 'dismiss';

/**
 * Says why a reply or a dismissal was not written (AREQ-07, AREQ-09), six seconds after the
 * administrator sent it and with its dialog long closed. It never shows a status code. Every case
 * but one saved nothing, and says so; `sentNotSaved` is the one where the mail did go out, and it
 * offers no way back, because a retry would mail twice.
 *
 * When a retry makes sense it closes with `true` on «Torna a la resposta» / «Torna a la
 * sol·licitud», and whoever opened it brings back what was written. Without a session there is
 * nowhere to go back to: the write was held and the administrator closed the session before it
 * went out, so the dialog only says what happened.
 */
@Component({
  selector: 'eco-admin-request-failure-dialog',
  imports: [
    MatButton,
    MatDialogActions,
    MatDialogClose,
    MatDialogContent,
    MatDialogTitle,
    TranslatePipe,
  ],
  template: `
    <h2 mat-dialog-title>{{ titleKey() | translate }}</h2>
    <mat-dialog-content>
      <p class="m-0">{{ 'requests.failure.body.' + result() | translate }}</p>
      @if (canRetry()) {
        <p class="mb-0">{{ 'requests.failure.kept' | translate }}</p>
      }
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      @if (canRetry() && canGoBack()) {
        <button matButton type="button" mat-dialog-close>
          {{ 'requests.failure.close' | translate }}
        </button>
        <button matButton="filled" type="button" [mat-dialog-close]="true">
          {{ 'requests.failure.back.' + action() | translate }}
        </button>
      } @else {
        <button matButton="filled" type="button" mat-dialog-close>
          {{ 'requests.failure.ok' | translate }}
        </button>
      }
    </mat-dialog-actions>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EcoAdminRequestFailureDialogComponent {
  /** What was being written; set by whoever opens the dialog. */
  readonly action = input<EcoAdminRequestWriteAction>('reply');
  /** How the write ended; set by whoever opens the dialog. */
  readonly result = input<EcoAdminRequestWriteResult>('error');
  /** Whether the panel can go back to what was written: false once the session is closed. */
  readonly canGoBack = input(true);

  protected readonly canRetry = computed(() => ecoAdminCanRetryWrite(this.result()));

  protected readonly titleKey = computed(() => {
    const result = this.result();

    return result === 'sentNotSaved' || result === 'unconfirmed'
      ? `requests.failure.title.${result}`
      : `requests.failure.title.${this.action()}`;
  });
}
