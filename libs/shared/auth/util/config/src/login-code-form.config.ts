import { FormlyFieldConfig } from '@ngx-formly/core';
import { LoginCodeData } from '@plastik/auth/entities';
import { FormConfig } from '@plastik/core/entities';

import { codeField, FieldProps } from './auth-form-fields';

/**
 * What an app may change in the form of the second step of a login: how its one field looks, never
 * what it asks for. The props are laid over the defaults key by key, and a key set to `undefined`
 * takes the default away.
 */
export interface LoginCodeFormConfigOptions {
  /** Props for the code field. */
  fieldProps?: FieldProps;
  /**
   * The id of the text that says where the code was sent and how long it lasts. The field is then
   * described by it, next to its own message line.
   */
  describedBy?: string;
}

/**
 * @description Returns the Formly configuration for the second step of a login. It asks for the
 * emailed code, the same in every app unless it passes options. The submit never carries
 * `disabled`, like the one of the first step: pressed on a short code, it says so under the field
 * and asks nobody.
 * @param {LoginCodeFormConfigOptions} options What the app changes in the look of the field.
 * @returns {FormConfig<LoginCodeData>} The login code form configuration.
 */
export function loginCodeFormConfig(
  options: LoginCodeFormConfigOptions = {}
): FormConfig<LoginCodeData> {
  const formConfig: FormlyFieldConfig[] = [
    codeField(
      { label: 'auth.login.code.label', describedBy: options.describedBy },
      options.fieldProps
    ),
  ];

  return {
    getConfig: () => formConfig,
    getSubmitFormConfig: () => ({
      type: 'button',
      label: 'auth.login.code.submit',
      buttonStyle: 'w-full sm:w-full',
      disableOnSubmit: true,
      alwaysEnabled: true,
    }),
  };
}
