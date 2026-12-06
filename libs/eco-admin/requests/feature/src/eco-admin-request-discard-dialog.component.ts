import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatButton } from '@angular/material/button';
import {
  MatDialogActions,
  MatDialogClose,
  MatDialogContent,
  MatDialogTitle,
} from '@angular/material/dialog';
import { TranslatePipe } from '@ngx-translate/core';

/**
 * The light confirm before a message is discarded (AREQ-03, AREQ-08): no reason to write, since
 * whoever has something to say answers the message instead. It closes with `true` on «Descarta».
 * The snackbar that follows still offers «Desfés».
 */
@Component({
  selector: 'eco-admin-request-discard-dialog',
  imports: [
    MatButton,
    MatDialogActions,
    MatDialogClose,
    MatDialogContent,
    MatDialogTitle,
    TranslatePipe,
  ],
  template: `
    <h2 mat-dialog-title>{{ 'requests.message.discardTitle' | translate: { name: name() } }}</h2>
    <mat-dialog-content>
      <p class="m-0">{{ 'requests.message.discardBody' | translate }}</p>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button matButton type="button" mat-dialog-close>
        {{ 'requests.message.cancel' | translate }}
      </button>
      <button matButton="filled" type="button" [mat-dialog-close]="true">
        {{ 'requests.message.discard' | translate }}
      </button>
    </mat-dialog-actions>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EcoAdminRequestDiscardDialogComponent {
  /** Who wrote the message; set by whoever opens the dialog. */
  readonly name = input('');
}
