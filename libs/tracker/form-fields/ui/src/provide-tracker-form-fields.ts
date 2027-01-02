import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { AbstractControl } from '@angular/forms';
import { ConfigOption, FORMLY_CONFIG, FormlyFieldConfig } from '@ngx-formly/core';
import { TranslateService } from '@ngx-translate/core';
import { TRACKER_MAX_FILTER_CENTS } from '@plastik/tracker/util';

import { TrackerAmountTypeComponent } from './amount-type.component';
import { TrackerFilterAmountTypeComponent } from './filter-amount-type.component';
import { TrackerFilterTagsTypeComponent } from './filter-tags-type.component';
import { halfTypedTag } from './half-typed-tag';
import { TrackerTagsTypeComponent } from './tags-type.component';
import { TrackerVatTypeComponent } from './vat-type.component';
import { hasWrongAmount } from './wrong-amount';

/** The `type` of each field, for the config of a form. */
export const TRACKER_AMOUNT_TYPE = 'tracker-amount';
export const TRACKER_TAGS_TYPE = 'tracker-tags';
export const TRACKER_VAT_TYPE = 'tracker-vat';
/** The ones of a filter, which ask for nothing. */
export const TRACKER_FILTER_AMOUNT_TYPE = 'tracker-filter-amount';
export const TRACKER_FILTER_TAGS_TYPE = 'tracker-filter-tags';

/**
 * Registers the fields, with their errors. An expense always has an amount and at least one tag; its VAT
 * and everything in a filter are optional.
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
      {
        name: TRACKER_FILTER_AMOUNT_TYPE,
        component: TrackerFilterAmountTypeComponent,
        defaultOptions: {
          validators: {
            wrongAmount: {
              expression: (control: AbstractControl) => !hasWrongAmount(control),
              message: () => translate.stream('fields.amount.error'),
            },
            tooLarge: {
              expression: (control: AbstractControl) =>
                (control.value ?? 0) <= TRACKER_MAX_FILTER_CENTS,
              message: () => translate.stream('fields.filterAmount.tooLarge'),
            },
          },
        },
      },
      { name: TRACKER_FILTER_TAGS_TYPE, component: TrackerFilterTagsTypeComponent },
    ],
  };
}

/**
 * Provides the Formly field types of this library. Add it next to a Formly core provider. The texts are
 * the `fields` keys of the application, and the `uses`, `deleted` and `unread` ones of `tags`.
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
