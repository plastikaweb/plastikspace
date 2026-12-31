import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal, WritableSignal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatFormField, MatError, MatLabel, MatSuffix } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { FormlyAttributes, FormlyValidationMessagesPipe } from '@ngx-formly/core';
import { TranslatePipe } from '@ngx-translate/core';

import { TrackerCentsInputDirective } from './cents-input.directive';
import { TrackerFieldType } from './field-type';
import { TrackerRequiredInputDirective } from './required-input.directive';

export interface TrackerAmountProps {
  /** Whether it is a refund. The field and whoever gives the signal both change it. */
  isRefund?: WritableSignal<boolean>;
}

/**
 * The amount of an expense or an income (`tracker-amount`), in large figures. Its value is in whole
 * cents, negative for a refund, and null while the text is not an amount.
 */
@Component({
  selector: 'tracker-amount-type',
  imports: [
    AsyncPipe,
    FormlyAttributes,
    FormlyValidationMessagesPipe,
    MatError,
    MatFormField,
    MatInput,
    MatLabel,
    MatSuffix,
    ReactiveFormsModule,
    TrackerCentsInputDirective,
    TrackerRequiredInputDirective,
    TranslatePipe,
  ],
  template: `
    <mat-form-field class="w-full" floatLabel="always" subscriptSizing="dynamic" hideRequiredMarker>
      <mat-label>{{ 'fields.amount.label' | translate }}</mat-label>
      <input
        matInput
        trackerRequiredInput
        trackerCentsInput
        class="amount text-right"
        placeholder="0,00"
        enterkeyhint="done"
        [id]="id"
        [formControl]="formControl"
        [formlyAttributes]="field"
        [errorStateMatcher]="errorStateMatcher"
        [isNegative]="isRefund()"
        (isNegativeChange)="isRefund.set($event)" />
      <span matTextSuffix aria-hidden="true" class="amount text-on-surface-variant pl-2">€</span>
      <mat-error>{{ (field | validationMessages | async)?.[0]?.message }}</mat-error>
    </mat-form-field>
  `,
  // The figures are not in the tokens of the form field, which would also move its label.
  styles: `
    :host {
      --mat-form-field-container-height: 100px;
      --mat-form-field-container-vertical-padding: 24px;
      --mat-form-field-outlined-label-text-populated-size: 1rem;
      container-type: inline-size;
      display: block;
    }

    /* The second limit leaves room for six figures and their cents on a phone 320px wide. */
    :host .amount.amount {
      font-size: min(var(--amount-input-size), 12cqi);
      font-weight: var(--amount-input-weight);
      letter-spacing: var(--amount-input-tracking);
      line-height: var(--amount-input-line-height);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrackerAmountTypeComponent extends TrackerFieldType<TrackerAmountProps> {
  readonly #ownRefund = signal(false);

  protected get isRefund(): WritableSignal<boolean> {
    return this.props.isRefund ?? this.#ownRefund;
  }
}
