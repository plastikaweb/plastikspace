import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatError, MatFormField, MatLabel, MatSuffix } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { FormlyAttributes, FormlyValidationMessagesPipe } from '@ngx-formly/core';

import { TrackerCentsInputDirective } from './cents-input.directive';
import { TrackerFieldType } from './field-type';
import { setWrongAmount } from './wrong-amount';

/**
 * One end of the amounts of a filter (`tracker-filter-amount`), with the `label` and the `placeholder` of
 * its props. Its value is in whole cents and has no sign, and null is no limit. A text that is not an
 * amount is an error, which shows on leaving the field.
 */
@Component({
  selector: 'tracker-filter-amount-type',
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
  ],
  template: `
    <mat-form-field class="w-full" floatLabel="always" subscriptSizing="dynamic">
      <mat-label>{{ props.label }}</mat-label>
      <input
        matInput
        trackerCentsInput
        isUnsigned
        enterkeyhint="done"
        [id]="id"
        [formControl]="formControl"
        [formlyAttributes]="field"
        [errorStateMatcher]="errorStateMatcher"
        (wrongTextChange)="noteWrongText($event)"
        (blur)="formControl.markAsTouched()" />
      <span matTextSuffix aria-hidden="true" class="text-on-surface-variant">€</span>
      <mat-error>{{ (field | validationMessages | async)?.[0]?.message }}</mat-error>
    </mat-form-field>
  `,
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrackerFilterAmountTypeComponent extends TrackerFieldType {
  protected noteWrongText(isWrong: boolean): void {
    setWrongAmount(this.formControl, isWrong);
  }
}
