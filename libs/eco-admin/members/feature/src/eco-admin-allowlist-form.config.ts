import type { FormlyFieldConfig } from '@ngx-formly/core';
import { FormConfig } from '@plastik/core/entities';

/** The search of the allowlist. */
export interface EcoAdminAllowlistSearchModel {
  search?: string;
}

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
 * The search of the allowlist, by part of an address.
 * A field with no button that answers as one types, as the one of Sol·licituds.
 * @returns {FormConfig<EcoAdminAllowlistSearchModel>} The form config.
 */
export function ecoAdminAllowlistSearchFormConfig(): FormConfig<EcoAdminAllowlistSearchModel> {
  const formConfig = [
    {
      key: 'search',
      type: 'input-search',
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
  ];

  return {
    getConfig: () => formConfig,
    getSubmitFormConfig: () => ({ ...LIVE_FORM, emitInvalid: false }),
  };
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
