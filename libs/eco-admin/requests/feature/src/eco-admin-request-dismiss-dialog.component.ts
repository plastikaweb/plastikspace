import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { MatButton } from '@angular/material/button';
import {
  MatDialogActions,
  MatDialogClose,
  MatDialogContent,
  MatDialogRef,
  MatDialogTitle,
} from '@angular/material/dialog';
import { TranslatePipe } from '@ngx-translate/core';
import { EcoAdminRequestDismissal } from '@plastik/eco-admin/requests/data-access';
import { SharedFormFeatureComponent } from '@plastik/shared/form';

import {
  ecoAdminRequestDismissFormConfig,
  EcoAdminRequestDismissModel,
} from './eco-admin-requests-form.config';

/**
 * «Descartar la sol·licitud» for a signup or an exit (`Vista Sol·licituds`): an optional reason,
 * kept on the request, and a checkbox, off by default, that also sends it to the person as the
 * reply. It closes with the dismissal, or with nothing when cancelled.
 */
@Component({
  selector: 'eco-admin-request-dismiss-dialog',
  imports: [
    MatButton,
    MatDialogActions,
    MatDialogClose,
    MatDialogContent,
    MatDialogTitle,
    SharedFormFeatureComponent,
    TranslatePipe,
  ],
  template: `
    <h2 mat-dialog-title>{{ 'requests.dismiss.dialogTitle' | translate: { title: title() } }}</h2>
    <mat-dialog-content>
      <p class="mt-0">{{ 'requests.dismiss.dialogBody' | translate }}</p>
      <plastik-shared-form-feature
        [fields]="form.getConfig()"
        [model]="initial()"
        [submitConfig]="form.getSubmitFormConfig?.() ?? null"
        (changeEvent)="model.set($event)" />
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button matButton type="button" mat-dialog-close>
        {{ 'requests.dismiss.cancel' | translate }}
      </button>
      <button matButton="filled" type="button" (click)="confirm()">
        {{ 'requests.dismiss.confirm' | translate }}
      </button>
    </mat-dialog-actions>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EcoAdminRequestDismissDialogComponent {
  /** The title of the request being dismissed, already translated; set by whoever opens it. */
  readonly title = input('');
  /** What was written in a dismissal of this request that was undone or failed. */
  readonly initial = input<EcoAdminRequestDismissModel | null>(null);
  protected readonly form = ecoAdminRequestDismissFormConfig(false);
  protected readonly model = signal<EcoAdminRequestDismissModel>({});

  readonly #dialogRef =
    inject<MatDialogRef<EcoAdminRequestDismissDialogComponent, EcoAdminRequestDismissal>>(
      MatDialogRef
    );

  /** Closes with what was written. */
  protected confirm(): void {
    // The form speaks only when it changes: untouched, what it started from still stands.
    const { reason = '', shouldSendReply = false } = { ...this.initial(), ...this.model() };

    this.#dialogRef.close({ reason, shouldSendReply });
  }
}
