import { FormControl } from '@angular/forms';
import { FormlyFieldConfig } from '@ngx-formly/core';

import { LOGIN_CODE_LENGTH } from './auth-form-fields';
import { loginCodeFormConfig, LoginCodeFormConfigOptions } from './login-code-form.config';

describe('loginCodeFormConfig', () => {
  /**
   * Reads the one field out of a configuration.
   * @param {LoginCodeFormConfigOptions} [options] What the app changes in the look of the field.
   * @returns {FormlyFieldConfig} The code field.
   */
  function fieldOf(options?: LoginCodeFormConfigOptions): FormlyFieldConfig {
    return loginCodeFormConfig(options).getConfig()[0];
  }

  /**
   * Runs the parsers of the field over a text, as Formly does with what is typed or pasted.
   * @param {string} text What reaches the field.
   * @returns {unknown} What the field keeps.
   */
  function kept(text: string): unknown {
    const field = fieldOf();

    return (field.parsers ?? []).reduce<unknown>(
      (value, parser) =>
        (parser as (value: unknown, field: FormlyFieldConfig) => unknown)(value, field),
      text
    );
  }

  /**
   * Checks a value against the length rule of the field.
   * @param {string} value What the field holds.
   * @returns {boolean} Whether the rule takes it.
   */
  function hasCodeLength(value: string): boolean {
    const rule = (
      fieldOf().validators as Record<string, { expression: (control: FormControl) => boolean }>
    )['loginCode'];

    return rule.expression(new FormControl(value));
  }

  it('asks for one required code, in a plain text field', () => {
    const field = fieldOf();

    expect([field.key, field.name, field.type]).toEqual(['code', 'code', 'input']);
    expect(field.props?.type).toBe('text');
    expect(field.props?.required).toBe(true);
    expect(loginCodeFormConfig().getConfig()).toHaveLength(1);
  });

  it('lets a phone fill the code by itself and opens its numeric keyboard', () => {
    expect(fieldOf().props?.attributes).toEqual({
      autocomplete: 'one-time-code',
      inputmode: 'numeric',
    });
  });

  it('has no maxlength, which would cut a pasted text before the digits are taken out of it', () => {
    const field = fieldOf();

    expect(field.props).not.toHaveProperty('maxLength');
    expect(field.props?.attributes).not.toHaveProperty('maxlength');
  });

  it('keeps the digits of what is typed or pasted, as many as a code has', () => {
    expect(LOGIN_CODE_LENGTH).toBe(8);
    expect(kept('1234 5678')).toBe('12345678');
    expect(kept('Your code is: 12345678. It expires in 3 minutes.')).toBe('12345678');
    expect(kept('1234567890')).toBe('12345678');
    expect(kept('abc')).toBe('');
  });

  it('takes a whole code and an empty field, which `required` answers for, and no shorter code', () => {
    expect(hasCodeLength('12345678')).toBe(true);
    expect(hasCodeLength('')).toBe(true);
    expect(hasCodeLength('1234567')).toBe(false);
  });

  it('is described by the text the app names, and by nothing when it names none', () => {
    expect(fieldOf().props?.attributes).not.toHaveProperty('aria-describedby');
    expect(fieldOf({ describedBy: 'codeIntro' }).props?.attributes?.['aria-describedby']).toBe(
      'codeIntro'
    );
  });

  it('looks like the other fields of the auth forms', () => {
    const field = fieldOf();

    expect(field.props).not.toHaveProperty('floatLabel');
    expect(field.props?.label).toBe('auth.login.code.label');
    expect(field.props?.placeholder).toBe(field.props?.label);
    expect(field.props?.['hideRequiredMarker']).toBe(true);
    expect(field.props?.['subscriptSizing']).toBe('fixed');
    expect(field.props?.['translate']).toBe(true);
    expect(field.props?.['addonLeft']).toMatchObject({ type: 'icon', icon: 'pin' });
  });

  it('lays the props of the app over the field', () => {
    expect(fieldOf({ fieldProps: { appearance: 'fill' } }).props?.['appearance']).toBe('fill');
  });

  it('has a submit that never carries disabled, with a label of its own', () => {
    expect(loginCodeFormConfig().getSubmitFormConfig?.()).toMatchObject({
      label: 'auth.login.code.submit',
      alwaysEnabled: true,
      disableOnSubmit: true,
    });
  });
});
