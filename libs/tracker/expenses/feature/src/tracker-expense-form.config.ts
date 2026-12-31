import { Signal, WritableSignal } from '@angular/core';
import { FormlyFieldConfig } from '@ngx-formly/core';
import { TranslateService } from '@ngx-translate/core';
import { TRACKER_PAYMENT_METHODS } from '@plastik/tracker/entities';
import {
  TRACKER_AMOUNT_TYPE,
  TRACKER_STARTER_TAGS,
  TRACKER_TAGS_TYPE,
  TRACKER_VAT_TYPE,
  TrackerAmountProps,
  TrackerTagsProps,
  TrackerVatProps,
} from '@plastik/tracker/form-fields/ui';

import { TrackerExpenseModel } from './tracker-expense-draft';

type FieldKey = keyof TrackerExpenseModel;

/** The fields one under another. The room of an error is taken only when there is one. */
const COLUMN = 'flex flex-col gap-6';

/** Before it, a year typed with two figures would be one of the first century. */
const FIRST_DAY = new Date(1900, 0, 1);

/**
 * The amount and the date: with the tags, all that an expense needs.
 * @param {TranslateService} translate Writes the errors.
 * @param {WritableSignal<boolean>} isRefund Whether the amount is given back.
 * @returns {FormlyFieldConfig[]} The fields.
 */
export function mainFields(
  translate: TranslateService,
  isRefund: WritableSignal<boolean>
): FormlyFieldConfig[] {
  const invalid = () => translate.stream('expenses.form.error.dateInvalid');

  return [
    {
      fieldGroupClassName: COLUMN,
      fieldGroup: [
        {
          key: 'amountCents' satisfies FieldKey,
          type: TRACKER_AMOUNT_TYPE,
          props: { isRefund } satisfies TrackerAmountProps,
        },
        {
          key: 'date' satisfies FieldKey,
          type: 'datepicker',
          props: {
            label: 'expenses.form.date',
            hideRequiredMarker: true,
            translate: true,
            required: true,
            subscriptSizing: 'dynamic',
            datepickerOptions: { min: FIRST_DAY },
          },
          validation: {
            messages: {
              // A date that does not exist is also an empty value, and that is the less useful error.
              required: (_error: unknown, { formControl }: FormlyFieldConfig) =>
                formControl?.hasError('matDatepickerParse')
                  ? invalid()
                  : translate.stream('expenses.form.error.dateMissing'),
              matDatepickerParse: invalid,
              matDatepickerMin: invalid,
            },
          },
        },
      ],
    },
  ];
}

/**
 * The tags. Apart, because they wait for the tags of the user.
 * @param {TrackerTagsProps['tags']} tags Every tag.
 * @param {TrackerTagsProps['uses']} uses How many expenses each one has.
 * @returns {FormlyFieldConfig[]} The field.
 */
export function tagsFields(
  tags: TrackerTagsProps['tags'],
  uses: TrackerTagsProps['uses']
): FormlyFieldConfig[] {
  return [
    {
      key: 'tags' satisfies FieldKey,
      type: TRACKER_TAGS_TYPE,
      props: { tags, uses, starters: TRACKER_STARTER_TAGS } satisfies TrackerTagsProps,
    },
  ];
}

/**
 * What an expense can also say, none of it needed.
 * @param {Signal<number | null>} amountCents The amount, that the VAT breaks down.
 * @returns {FormlyFieldConfig[]} The fields.
 */
export function detailFields(amountCents: Signal<number | null>): FormlyFieldConfig[] {
  const text = (key: FieldKey, label: string): FormlyFieldConfig => ({
    key,
    type: 'input',
    props: {
      label,
      translate: true,
      subscriptSizing: 'dynamic',
      attributes: { autocomplete: 'off' },
    },
  });

  return [
    {
      fieldGroupClassName: COLUMN,
      fieldGroup: [
        {
          fieldGroupClassName: 'grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-6 sm:gap-4',
          fieldGroup: [
            text('name', 'expenses.form.name'),
            text('merchant', 'expenses.form.merchant'),
          ],
        },
        {
          key: 'vatLines' satisfies FieldKey,
          type: TRACKER_VAT_TYPE,
          props: { amountCents } satisfies TrackerVatProps,
        },
        {
          key: 'paymentMethod' satisfies FieldKey,
          type: 'select',
          props: {
            label: 'expenses.form.payment.label',
            translate: true,
            subscriptSizing: 'dynamic',
            options: [
              { value: '', label: 'expenses.form.payment.none' },
              ...TRACKER_PAYMENT_METHODS.map(value => ({
                value,
                label: `expenses.form.payment.${value}`,
              })),
            ],
          },
        },
        {
          key: 'note' satisfies FieldKey,
          type: 'textarea',
          props: {
            label: 'expenses.form.note',
            translate: true,
            subscriptSizing: 'dynamic',
            rows: 2,
          },
        },
      ],
    },
  ];
}
