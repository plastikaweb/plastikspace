import { Signal } from '@angular/core';
import { AbstractControl } from '@angular/forms';
import { FormlyFieldConfig } from '@ngx-formly/core';
import { TranslateService } from '@ngx-translate/core';
import {
  TRACKER_FILTER_AMOUNT_TYPE,
  TRACKER_FILTER_TAGS_TYPE,
  TrackerFilterTagsProps,
} from '@plastik/tracker/form-fields/ui';
import { dateOf } from '@plastik/shared/calendar-day';
import { TRACKER_FILTER_DAYS } from '@plastik/tracker/util';
import { EMPTY, tap } from 'rxjs';

import { TrackerFilterModel } from './tracker-expense-filter-model';

type FieldKey = keyof TrackerFilterModel;

const LIMITS = { min: dateOf(TRACKER_FILTER_DAYS.first), max: dateOf(TRACKER_FILTER_DAYS.last) };

/** What the two fields of tags need to know. */
export type TrackerFilterTagsSource = Pick<TrackerFilterTagsProps, 'tags' | 'areTagsRead' | 'uses'>;

/**
 * Validates the second end of a range against the first one, also when the first one changes.
 * @param {FieldKey} first The key of the first end, in the same group.
 * @param {FormlyFieldConfig['validators']} validators The validator.
 * @returns {FormlyFieldConfig} What to add to the field of the second end.
 */
function secondEnd(
  first: FieldKey,
  validators: FormlyFieldConfig['validators']
): Pick<FormlyFieldConfig, 'validators' | 'hooks'> {
  return {
    validators,
    hooks: {
      onInit: ({ formControl }) =>
        formControl?.parent
          ?.get(first)
          ?.valueChanges.pipe(tap(() => formControl.updateValueAndValidity())) ?? EMPTY,
    },
  };
}

/**
 * Whether two ends of a range are in order.
 * @param {AbstractControl} last The control of the second end.
 * @param {FieldKey} first The key of the first one, in the same group.
 * @returns {boolean} True while either is empty, and when they are the same.
 */
function isInOrder(last: AbstractControl, first: FieldKey): boolean {
  const start: number | Date | null = last.parent?.get(first)?.value ?? null;
  const end: number | Date | null = last.value;

  return start === null || end === null || start <= end;
}

/**
 * A field of tags.
 * @param {TranslateService} translate Writes what it says while empty.
 * @param {TrackerFilterTagsSource} source The tags there are.
 * @param {FieldKey} key Which of the two it is.
 * @param {TrackerFilterTagsProps['taken']} taken The ids that the other one has.
 * @returns {FormlyFieldConfig[]} The field.
 */
export function filterTagsFields(
  translate: TranslateService,
  source: TrackerFilterTagsSource,
  key: Extract<FieldKey, 'tags' | 'withoutTags'>,
  taken: Signal<readonly string[]>
): FormlyFieldConfig[] {
  const isWanted = key === 'tags';

  return [
    {
      key,
      type: TRACKER_FILTER_TAGS_TYPE,
      props: {
        ...source,
        taken,
        label: isWanted ? 'expenses.filter.tags.wanted' : 'expenses.filter.tags.unwanted',
        translate: true,
      } satisfies TrackerFilterTagsProps & FormlyFieldConfig['props'],
      ...(isWanted && {
        expressions: { 'props.emptyText': translate.stream('expenses.filter.tags.all') },
      }),
    },
  ];
}

/**
 * The first and the last day.
 * @param {TranslateService} translate Writes the errors.
 * @param {() => void} onChosen Called when a day is picked, or typed and left.
 * @returns {FormlyFieldConfig[]} The fields.
 */
export function filterDatesFields(
  translate: TranslateService,
  onChosen: () => void
): FormlyFieldConfig[] {
  const invalid = () => translate.stream('expenses.form.error.dateInvalid');
  const outOfLimits = () =>
    translate.stream('expenses.filter.dates.limits', {
      first: `${LIMITS.min.getFullYear()}`,
      last: `${LIMITS.max.getFullYear()}`,
    });
  const dayField = (key: Extract<FieldKey, 'from' | 'to'>, label: string): FormlyFieldConfig => ({
    key,
    type: 'named-datepicker',
    props: {
      label,
      translate: true,
      subscriptSizing: 'dynamic',
      datepickerOptions: { ...LIMITS, dateChange: onChosen },
    },
    validation: {
      messages: {
        matDatepickerParse: invalid,
        matDatepickerMin: outOfLimits,
        matDatepickerMax: outOfLimits,
      },
    },
  });

  return [
    {
      fieldGroupClassName: 'flex flex-col gap-5',
      fieldGroup: [
        dayField('from', 'expenses.filter.dates.from'),
        {
          ...dayField('to', 'expenses.filter.dates.to'),
          ...secondEnd('from', {
            order: {
              expression: (control: AbstractControl) => isInOrder(control, 'from'),
              message: () => translate.stream('expenses.filter.dates.error'),
            },
          }),
        },
      ],
    },
  ];
}

/**
 * The smallest and the largest amount.
 * @param {TranslateService} translate Writes the errors.
 * @returns {FormlyFieldConfig[]} The fields.
 */
export function filterAmountFields(translate: TranslateService): FormlyFieldConfig[] {
  const amountField = (
    key: Extract<FieldKey, 'minCents' | 'maxCents'>,
    label: string
  ): FormlyFieldConfig => ({
    key,
    type: TRACKER_FILTER_AMOUNT_TYPE,
    props: { label, placeholder: 'expenses.filter.amount.noLimit', translate: true },
  });

  return [
    {
      fieldGroupClassName: 'grid grid-cols-2 items-start gap-4',
      fieldGroup: [
        amountField('minCents', 'expenses.filter.amount.min'),
        {
          ...amountField('maxCents', 'expenses.filter.amount.max'),
          ...secondEnd('minCents', {
            order: {
              expression: (control: AbstractControl) => isInOrder(control, 'minCents'),
              message: () => translate.stream('expenses.filter.amount.error'),
            },
          }),
        },
      ],
    },
  ];
}
