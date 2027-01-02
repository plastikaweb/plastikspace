import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { MAT_DATE_LOCALE } from '@angular/material/core';
import { MatDatepickerIntl } from '@angular/material/datepicker';
import { provideDateFnsAdapter } from '@angular/material-date-fns-adapter';
import { type ConfigOption, FORMLY_CONFIG } from '@ngx-formly/core';
import { withFormlyFieldDatepicker } from '@ngx-formly/material/datepicker';
import type { Locale } from 'date-fns';

import { CalendarHeaderComponent } from './calendar-header.component';
import { TranslatedDatepickerIntl } from './datepicker-intl.service';
import { NamedDatepickerTypeComponent } from './named-datepicker-type.component';

/**
 * Adds our header to the calendar of every field, which can still set its own, and the field whose
 * button says which date it is for.
 */
const CALENDAR_TYPES: ConfigOption = {
  types: [
    {
      name: 'datepicker',
      defaultOptions: {
        props: { datepickerOptions: { calendarHeaderComponent: CalendarHeaderComponent } },
      },
    },
    {
      name: 'named-datepicker',
      extends: 'datepicker',
      component: NamedDatepickerTypeComponent,
    },
  ],
};

/**
 * Provides the `datepicker` and `named-datepicker` Formly field types, on date-fns.
 *
 * The second one is for a form with more than one date.
 *
 * Add it next to a Formly core provider with `withFormlyFormField()`, the wrapper of the field. The
 * buttons of the calendar are named with the `common.datepicker` keys of the application.
 * @param {Locale} locale How the dates are written and read, whatever the language of the interface.
 * @returns {EnvironmentProviders} The providers, for the route of the form.
 */
export function provideDatepickerFormly(locale: Locale): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: FORMLY_CONFIG, multi: true, useValue: withFormlyFieldDatepicker() },
    { provide: FORMLY_CONFIG, multi: true, useValue: CALENDAR_TYPES },
    provideDateFnsAdapter(),
    { provide: MAT_DATE_LOCALE, useValue: locale },
    { provide: MatDatepickerIntl, useClass: TranslatedDatepickerIntl },
  ]);
}
