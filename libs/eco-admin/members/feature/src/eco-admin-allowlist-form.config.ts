import type { FormlyFieldConfig } from '@ngx-formly/core';
import { FormConfig } from '@plastik/core/entities';
import type { EcoAdminAllowlistFilter } from '@plastik/eco-admin/members/data-access';
import { FILTER_CHIPS_TYPE, FilterChipsOption } from '@plastik/shared/filter-bar/ui';
import type { Observable } from 'rxjs';

/** What the allowlist is filtered by: part of an address, and a state. */
export interface EcoAdminAllowlistFiltersModel {
  search?: string;
  state?: EcoAdminAllowlistFilter;
}

/** One state of the filter, with the count of its last read. Its label is a translation key. */
export type EcoAdminAllowlistStateOption = FilterChipsOption<EcoAdminAllowlistFilter>;

/** The allowlist with no filter set: every address, whatever its state. */
export const ECO_ADMIN_ALLOWLIST_NO_FILTERS: Required<EcoAdminAllowlistFiltersModel> = {
  search: '',
  state: 'ALL',
};

/** The note of an address. */
export interface EcoAdminAllowlistNoteModel {
  notes?: string;
}

/** What the administrator pastes into the add dialog. */
export interface EcoAdminAllowlistAddModel {
  addresses?: string;
}

/** The longest note the server stores (`member_allowlist.notes`). */
export const ECO_ADMIN_ALLOWLIST_NOTE_MAX = 140;

/** A form with no button of its own, whose value goes out on every change, valid or not. */
const LIVE_FORM = {
  visible: false,
  submitAvailable: false,
  emitOnChange: true,
  emitInvalid: true,
  buttonStyle: 'hidden!',
};

/**
 * The filters of the allowlist, for its filter bar.
 * The search by part of an address, which answers as one types, and the state, one pill for each
 * with its count.
 * @param {Observable<EcoAdminAllowlistStateOption[]>} states The states, again with each count.
 * @returns {FormConfig<EcoAdminAllowlistFiltersModel>} The form config.
 */
export function ecoAdminAllowlistFiltersFormConfig(
  states: Observable<EcoAdminAllowlistStateOption[]>
): FormConfig<EcoAdminAllowlistFiltersModel> {
  const formConfig: FormlyFieldConfig[] = [
    {
      key: 'search',
      type: 'input-search',
      // The field that takes the room the states leave in the bar.
      className: 'plastik-filter-bar-grow',
      props: {
        label: 'allowlist.search.label',
        placeholder: 'allowlist.search.placeholder',
        // Visible: with its label hidden, Material shows the placeholder only on focus, and the
        // field rests empty (WCAG 3.3.2). It floats on focus and the placeholder shows.
        showLabel: true,
        translate: true,
        noButton: true,
        resetSearch: true,
        minLength: 1,
        attributes: { autocomplete: 'off' },
      },
      modelOptions: { debounce: { default: 300 } },
    },
    {
      key: 'state',
      type: FILTER_CHIPS_TYPE,
      props: {
        label: 'allowlist.filter.label',
        translate: true,
        options: states,
      },
    },
  ];

  return { getConfig: () => formConfig };
}

// How much of the note's room is used, for the end of its hint line. No spaces: it must not wrap.
const noteCount = (field: FormlyFieldConfig): string =>
  `${String(field.formControl?.value ?? '').length}/${ECO_ADMIN_ALLOWLIST_NOTE_MAX}`;

/**
 * The note of an address: why it is invited. One short line, with its count, and a reminder of
 * what does not belong in it.
 * @returns {FormConfig<EcoAdminAllowlistNoteModel>} The form config.
 */
export function ecoAdminAllowlistNoteFormConfig(): FormConfig<EcoAdminAllowlistNoteModel> {
  const formConfig = [
    {
      key: 'notes',
      type: 'textarea',
      props: {
        label: 'allowlist.note.label',
        description: 'allowlist.note.hint',
        translate: true,
        maxLength: ECO_ADMIN_ALLOWLIST_NOTE_MAX,
        rows: 3,
        // The reminder takes two lines: a fixed hint line would run into the buttons.
        subscriptSizing: 'dynamic',
      },
      expressions: { 'props.hintEnd': noteCount },
    },
  ];

  return { getConfig: () => formConfig, getSubmitFormConfig: () => LIVE_FORM };
}

/**
 * The addresses to add: free text, one address per line or separated by anything. The dialog
 * reads the addresses out of it, so nothing here validates.
 * @returns {FormConfig<EcoAdminAllowlistAddModel>} The form config.
 */
export function ecoAdminAllowlistAddFormConfig(): FormConfig<EcoAdminAllowlistAddModel> {
  const formConfig = [
    {
      key: 'addresses',
      type: 'textarea',
      props: {
        label: 'allowlist.add.label',
        placeholder: 'allowlist.add.placeholder',
        translate: true,
        rows: 6,
        attributes: { autocomplete: 'off', autocapitalize: 'none', spellcheck: 'false' },
      },
    },
  ];

  return { getConfig: () => formConfig, getSubmitFormConfig: () => LIVE_FORM };
}
