import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { FORMLY_CONFIG, provideFormlyCore } from '@ngx-formly/core';
import { withFormlyFieldCheckbox } from '@ngx-formly/material/checkbox';
import { withFormlyFormField } from '@ngx-formly/material/form-field';
import { withFormlyFieldInput } from '@ngx-formly/material/input';
import { withFormlyFieldTextArea } from '@ngx-formly/material/textarea';
import { TranslateService } from '@ngx-translate/core';
import { provideInputSearchFormly } from '@plastik/shared/form/input-search';
import {
  registerFormFieldTranslateExtension,
  registerValidatorsTranslateExtension,
} from '@plastik/shared/form/util';

/**
 * The Formly pieces of the requests inbox.
 * The search of the filter bar and the reason of a dismissal (a textarea, and a checkbox in the
 * dialog), with their labels and messages translated.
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
    provideInputSearchFormly(),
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
