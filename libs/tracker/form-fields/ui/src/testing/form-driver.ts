import { TestBed } from '@angular/core/testing';
import { AbstractControl, FormGroup } from '@angular/forms';
import { FormlyFieldConfig, FormlyFormOptions, provideFormlyCore } from '@ngx-formly/core';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';

import { provideTrackerFormFields } from '../provide-tracker-form-fields';
import { cleanText } from './clean-text';
import { FORM_SETUP, FormHostComponent } from './form-host.component';
import { FORM_TEXTS } from './form-texts';

/** A form with some fields of this library, and what somebody does in it. */
export interface FormDriver {
  readonly root: HTMLElement;
  readonly form: FormGroup;
  readonly options: FormlyFormOptions;
  control(name: string): AbstractControl;
  /** The text inputs, in the order they are read. */
  inputs(): HTMLInputElement[];
  button(text: string): HTMLButtonElement;
  /** What the form fields say is wrong. */
  errors(): string[];
  text(selector: string): string;
  type(input: HTMLInputElement, text: string): Promise<void>;
  press(
    input: HTMLInputElement,
    key: string,
    keyCode?: number,
    init?: KeyboardEventInit
  ): Promise<KeyboardEvent>;
  click(element: HTMLElement): Promise<void>;
  submit(): Promise<void>;
  settled(): Promise<void>;
}

/**
 * Opens a form with some fields.
 * @param {FormlyFieldConfig[]} fields The fields.
 * @param {Record<string, unknown>} model What it opens with.
 * @returns {Promise<FormDriver>} The form.
 */
export async function openForm(
  fields: FormlyFieldConfig[],
  model: Record<string, unknown> = {}
): Promise<FormDriver> {
  TestBed.configureTestingModule({
    providers: [
      provideTranslateService(),
      provideFormlyCore([]),
      provideTrackerFormFields(),
      { provide: FORM_SETUP, useValue: { fields, model } },
    ],
  });

  const translate = TestBed.inject(TranslateService);

  translate.setTranslation('ca', FORM_TEXTS);
  translate.use('ca');

  const fixture = TestBed.createComponent(FormHostComponent);
  const root: HTMLElement = fixture.nativeElement;
  const { form, options } = fixture.componentInstance;

  // The focus only moves inside the document.
  document.body.append(root);
  await fixture.whenStable();

  const settled = async (): Promise<void> => {
    fixture.detectChanges();
    await fixture.whenStable();
  };

  return {
    root,
    form,
    options,
    settled,
    control: name => form.get(name) as AbstractControl,
    inputs: () => [...root.querySelectorAll('input')],
    button: text =>
      [...root.querySelectorAll('button')].find(
        button => (button.getAttribute('aria-label') ?? cleanText(button)) === text
      ) as HTMLButtonElement,
    errors: () => [...root.querySelectorAll('mat-error')].map(cleanText),
    text: selector => cleanText(root.ownerDocument.querySelector(selector)),
    type: async (input, text) => {
      input.focus();
      input.value = text;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      await settled();
    },
    press: async (input, key, keyCode = 0, init = {}) => {
      const event = new KeyboardEvent('keydown', {
        ...init,
        key,
        bubbles: true,
        cancelable: true,
      });

      // Material reads the code of the key, and the constructor leaves it at 0.
      Object.defineProperty(event, 'keyCode', { value: keyCode });

      input.dispatchEvent(event);
      await settled();

      return event;
    },
    click: async element => {
      element.click();
      await settled();
    },
    submit: async () => {
      root.querySelector<HTMLButtonElement>('button[type=submit]')?.click();
      await settled();
    },
  };
}
