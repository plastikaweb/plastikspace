import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { FORMLY_CONFIG, provideFormlyCore } from '@ngx-formly/core';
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
 * The Formly pieces of the members section.
 * The search of the allowlist, and the textareas of its dialogs (the note of an address, the
 * addresses to add), with their labels and messages translated.
 * @returns {EnvironmentProviders} The providers, for the members route.
 */
export function provideEcoAdminMembersFormly(): EnvironmentProviders {
  return makeEnvironmentProviders([
    provideFormlyCore([withFormlyFormField(), withFormlyFieldInput(), withFormlyFieldTextArea()]),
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
