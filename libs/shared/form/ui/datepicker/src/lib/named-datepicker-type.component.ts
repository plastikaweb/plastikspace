import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import {
  MatDatepicker,
  MatDatepickerInput,
  MatDatepickerIntl,
  MatDatepickerToggle,
} from '@angular/material/datepicker';
import { MatInput } from '@angular/material/input';
import { FormlyAttributes } from '@ngx-formly/core';
import { FormlyFieldDatepicker } from '@ngx-formly/material/datepicker';

import { CalendarHeaderComponent } from './calendar-header.component';

/**
 * The `datepicker` field whose button says which date it is for («Obre el calendari: Des de»), for a
 * form with more than one (`named-datepicker`). Formly's has no option for that name. Of the
 * `datepickerOptions` it reads `min`, `max` and `dateChange`.
 */
@Component({
  selector: 'plastik-named-datepicker-type',
  imports: [
    FormlyAttributes,
    MatDatepicker,
    MatDatepickerInput,
    MatDatepickerToggle,
    MatInput,
    ReactiveFormsModule,
  ],
  template: `
    <input
      matInput
      [id]="id"
      [errorStateMatcher]="errorStateMatcher"
      [formControl]="formControl"
      [formlyAttributes]="field"
      [matDatepicker]="picker"
      [max]="props.datepickerOptions?.max ?? null"
      [min]="props.datepickerOptions?.min ?? null"
      (dateChange)="props.datepickerOptions?.dateChange?.(field, $event)" />
    <ng-template #datepickerToggle>
      <mat-datepicker-toggle
        [aria-label]="intl.openCalendarLabel + ': ' + props.label"
        [disabled]="!!props.disabled"
        [for]="picker" />
    </ng-template>
    <mat-datepicker #picker [calendarHeaderComponent]="calendarHeader" />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NamedDatepickerTypeComponent extends FormlyFieldDatepicker {
  protected readonly calendarHeader = CalendarHeaderComponent;
  protected readonly intl = inject(MatDatepickerIntl);
}
