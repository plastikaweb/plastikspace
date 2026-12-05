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
 * «Algú s'hi ha avançat» (AREQ-09, 4.1g PB note a): the server refused the write because someone
 * resolved the request first. The list has been read again; nothing went out twice. No status code
 * is ever shown.
 */
@Component({
  selector: 'eco-admin-request-conflict-dialog',
  imports: [
    MatButton,
    MatDialogActions,
    MatDialogClose,
    MatDialogContent,
    MatDialogTitle,
    TranslatePipe,
  ],
  template: `
    <h2 mat-dialog-title>{{ 'requests.conflict.title' | translate }}</h2>
    <mat-dialog-content>
      <p class="m-0">
        @if (name(); as resolver) {
          {{ 'requests.conflict.bodyNamed' | translate: { name: resolver } }}
        } @else {
          {{ 'requests.conflict.body' | translate }}
        }
      </p>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button matButton="filled" type="button" mat-dialog-close>
        {{ 'requests.conflict.ok' | translate }}
      </button>
    </mat-dialog-actions>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EcoAdminRequestConflictDialogComponent {
  /** Who resolved the request first, when the record says so; set by whoever opens the dialog. */
  readonly name = input<string | null>(null);
}
