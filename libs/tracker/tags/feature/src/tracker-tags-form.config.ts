import { AbstractControl } from '@angular/forms';
import type { FormlyFieldConfig } from '@ngx-formly/core';
import type { TranslateService } from '@ngx-translate/core';
import { FormConfig } from '@plastik/core/entities';
import { TrackerTag } from '@plastik/tracker/entities';
import { cleanTagName, MAX_TAG_NAME_LENGTH } from '@plastik/tracker/util';

/** What the list of tags is filtered by. */
export interface TrackerTagsSearchModel {
  search?: string;
}

/** The name of a tag, as typed. */
export interface TrackerTagNameModel {
  name?: string;
}

/** A form with no button of its own, whose value goes out on every change, valid or not. */
const LIVE_FORM = {
  visible: false,
  submitAvailable: false,
  emitOnChange: true,
  emitInvalid: true,
  buttonStyle: 'hidden!',
};

/**
 * The search of the list of tags.
 * @returns {FormConfig<TrackerTagsSearchModel>} The form config.
 */
export function trackerTagsSearchFormConfig(): FormConfig<TrackerTagsSearchModel> {
  const fields: FormlyFieldConfig[] = [
    {
      key: 'search',
      type: 'input',
      props: {
        type: 'search',
        label: 'tags.search.label',
        translate: true,
        subscriptSizing: 'dynamic',
        addonLeft: { icon: 'search', type: 'icon' },
        attributes: { autocomplete: 'off', autocapitalize: 'none', enterkeyhint: 'search' },
      },
    },
  ];

  return { getConfig: () => fields, getSubmitFormConfig: () => LIVE_FORM };
}

/**
 * The name of a tag. Its errors wait until somebody saves: the form is live, and it never marks the
 * field as touched by itself.
 * @param {TranslateService} translate Writes the errors.
 * @param {(name: string) => TrackerTag | undefined} findOther Gives the other tag that has a name.
 * @returns {FormConfig<TrackerTagNameModel>} The form config.
 */
export function trackerTagNameFormConfig(
  translate: TranslateService,
  findOther: (name: string) => TrackerTag | undefined
): FormConfig<TrackerTagNameModel> {
  const nameOf = (control: AbstractControl): string => cleanTagName(control.value ?? '');
  const fields: FormlyFieldConfig[] = [
    {
      key: 'name',
      type: 'input',
      props: {
        label: 'tags.edit.name',
        translate: true,
        required: true,
        subscriptSizing: 'dynamic',
        attributes: {
          autocomplete: 'off',
          autocapitalize: 'none',
          enterkeyhint: 'done',
          maxlength: MAX_TAG_NAME_LENGTH,
        },
      },
      validation: {
        messages: { required: () => translate.stream('tags.edit.error.noName') },
      },
      validators: {
        // Only spaces: `required` takes them for a name.
        noName: {
          expression: (control: AbstractControl) => nameOf(control) !== '',
          message: () => translate.stream('tags.edit.error.noName'),
        },
        taken: {
          expression: (control: AbstractControl) => !findOther(nameOf(control)),
          message: (_error: unknown, field: FormlyFieldConfig) => {
            const other = field.formControl && findOther(nameOf(field.formControl));

            return translate.stream('tags.edit.error.taken', {
              name: other?.name ?? '',
              archived: String(!!other?.archived),
            });
          },
        },
      },
    },
  ];

  return { getConfig: () => fields, getSubmitFormConfig: () => LIVE_FORM };
}
