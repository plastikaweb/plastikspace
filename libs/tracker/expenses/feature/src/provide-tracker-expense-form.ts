import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { MAT_FORM_FIELD_DEFAULT_OPTIONS } from '@angular/material/form-field';
import { FORMLY_CONFIG } from '@ngx-formly/core';
import { withFormlyFieldSelect } from '@ngx-formly/material/select';
import { withFormlyFieldTextArea } from '@ngx-formly/material/textarea';
import { provideDatepickerFormly } from '@plastik/shared/form/datepicker';
import {
  provideFormlyAddons,
  providePlainInputFormly,
  withSelectPanelWidth,
} from '@plastik/shared/form/util';
import { provideTrackerFormFields } from '@plastik/tracker/form-fields/ui';
import { ca } from 'date-fns/locale';

/**
 * Provides what the form of an expense is made of.
 * @returns {EnvironmentProviders} The providers, for the injector of its sheet.
 */
export function provideTrackerExpenseForm(): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: MAT_FORM_FIELD_DEFAULT_OPTIONS, useValue: { appearance: 'outline' } },
    providePlainInputFormly(),
    provideFormlyAddons(),
    ...[withFormlyFieldSelect(), withFormlyFieldTextArea(), withSelectPanelWidth()].map(
      useValue => ({ provide: FORMLY_CONFIG, multi: true, useValue })
    ),
    provideDatepickerFormly(ca),
    provideTrackerFormFields(),
  ]);
}
