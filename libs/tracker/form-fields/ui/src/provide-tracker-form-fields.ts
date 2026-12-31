import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { AbstractControl } from '@angular/forms';
import { ConfigOption, FORMLY_CONFIG, FormlyFieldConfig } from '@ngx-formly/core';
import { TranslateService } from '@ngx-translate/core';

import { TrackerAmountTypeComponent } from './amount-type.component';
import { halfTypedTag } from './half-typed-tag';
import { TrackerTagsTypeComponent } from './tags-type.component';
import { TrackerVatTypeComponent } from './vat-type.component';

/** The `type` of each field, for the config of a form. */
export const TRACKER_AMOUNT_TYPE = 'tracker-amount';
export const TRACKER_TAGS_TYPE = 'tracker-tags';
export const TRACKER_VAT_TYPE = 'tracker-vat';

/**
 * Registers the fields, with their errors. An amount and at least one tag are always asked for; the VAT
 * never is.
 * @param {TranslateService} translate Writes the errors.
 * @returns {ConfigOption} The Formly config.
 */
function trackerFormFieldsConfig(translate: TranslateService): ConfigOption {
  return {
    types: [
      {
        name: TRACKER_AMOUNT_TYPE,
        component: TrackerAmountTypeComponent,
        defaultOptions: {
          validators: {
            amount: {
              expression: (control: AbstractControl) => !!control.value,
              message: () => translate.stream('fields.amount.error'),
            },
          },
        },
      },
      {
        name: TRACKER_TAGS_TYPE,
        component: TrackerTagsTypeComponent,
        defaultOptions: {
          validators: {
            halfTyped: {
              expression: (control: AbstractControl) => !halfTypedTag(control),
              message: (_error: unknown, { formControl }: FormlyFieldConfig) =>
                translate.stream('fields.tags.error.halfTyped', {
                  text: formControl ? halfTypedTag(formControl) : '',
                }),
            },
            // One error at a time: with a tag half typed, that is what to look at.
            noTags: {
              expression: (control: AbstractControl) =>
                !!control.value?.length || !!halfTypedTag(control),
              message: () => translate.stream('fields.tags.error.none'),
            },
          },
        },
      },
      { name: TRACKER_VAT_TYPE, component: TrackerVatTypeComponent },
    ],
  };
}

/**
 * Provides the `tracker-amount`, `tracker-tags` and `tracker-vat` Formly field types. Add it next to a
 * Formly core provider. The texts are the `fields` keys of the application, and `tags.uses`.
 * @returns {EnvironmentProviders} The providers, for whatever opens the form.
 */
export function provideTrackerFormFields(): EnvironmentProviders {
  return makeEnvironmentProviders([
    {
      provide: FORMLY_CONFIG,
      multi: true,
      useFactory: trackerFormFieldsConfig,
      deps: [TranslateService],
    },
  ]);
}
