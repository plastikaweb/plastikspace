import { EnvironmentProviders, importProvidersFrom, makeEnvironmentProviders } from '@angular/core';
import { FORMLY_CONFIG, provideFormlyCore } from '@ngx-formly/core';
import { withFormlyFieldCheckbox } from '@ngx-formly/material/checkbox';
import { withFormlyFormField } from '@ngx-formly/material/form-field';
import { withFormlyFieldInput } from '@ngx-formly/material/input';
import { withFormlyFieldTextArea } from '@ngx-formly/material/textarea';
import { TranslateService } from '@ngx-translate/core';
import { provideDatepickerFormly } from '@plastik/shared/form/datepicker';
import { provideInputSearchFormly } from '@plastik/shared/form/input-search';
import { TextAreaWithCounterFormlyModule } from '@plastik/shared/form/textarea-with-counter';
import {
  registerFormFieldTranslateExtension,
  registerValidatorsTranslateExtension,
} from '@plastik/shared/form/util';
import { ca } from 'date-fns/locale';

/**
 * The Formly pieces of the requests inbox.
 * The search of the filter bar, the reason of a dismissal (a textarea, and a checkbox in the
 * dialog) and the reply (a textarea with its count, and the planned day of an account deletion),
 * with their labels and messages translated.
 *
 * The datepicker writes its dates as the rest of the panel does, in Catalan (`LOCALE_ID` is `ca`
 * whatever the language of the interface), and names its buttons in the language of the interface.
 * @returns {EnvironmentProviders} The providers, for the inbox route.
 */
export function provideEcoAdminRequestsFormly(): EnvironmentProviders {
  return makeEnvironmentProviders([
    provideFormlyCore([
      withFormlyFormField(),
      withFormlyFieldInput(),
      withFormlyFieldTextArea(),
      withFormlyFieldCheckbox(),
    ]),
    importProvidersFrom(TextAreaWithCounterFormlyModule),
    provideInputSearchFormly(),
    provideDatepickerFormly(ca),
    {
      provide: FORMLY_CONFIG,
      multi: true,
      useFactory: registerFormFieldTranslateExtension,
      deps: [TranslateService],
    },
    {
      provide: FORMLY_CONFIG,
      multi: true,
      useFactory: registerValidatorsTranslateExtension,
      deps: [TranslateService],
    },
  ]);
}
