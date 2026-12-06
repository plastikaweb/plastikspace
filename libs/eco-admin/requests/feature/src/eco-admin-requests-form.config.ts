import type { TranslateService } from '@ngx-translate/core';
import { FormConfig } from '@plastik/core/entities';

import type { EcoAdminReplyKind } from './eco-admin-request-reply-templates';

/** The search of the inbox. */
export interface EcoAdminRequestsSearchModel {
  search?: string;
}

/** What the administrator writes when dismissing a request. */
export interface EcoAdminRequestDismissModel {
  reason?: string;
  shouldSendReply?: boolean;
}

/** What the administrator writes when answering a request. */
export interface EcoAdminRequestReplyModel {
  /** The planned day of an account deletion, as the datepicker gives it: local midnight. */
  plannedDate?: Date | null;
  text?: string;
}

/** The longest reason the server stores (`tenant_requests.resolutionNote`). */
export const ECO_ADMIN_DISMISS_REASON_MAX = 1000;

/** The longest reply the server stores (`tenant_requests.reply`). */
export const ECO_ADMIN_REPLY_MAX = 5000;

/**
 * The day of a datepicker value, which is local midnight of the chosen day.
 * @param {Date | null | undefined} date The value of the datepicker.
 * @returns {string | null} The day as `YYYY-MM-DD`, or null with no valid date.
 */
export function ecoAdminDayOfDate(date: Date | null | undefined): string | null {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    return null;
  }

  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${date.getFullYear()}-${month}-${day}`;
}

/**
 * The datepicker value of a day: its local midnight.
 * @param {string | null} day The day as `YYYY-MM-DD`, or null.
 * @returns {Date | null} The date, or null.
 */
export function ecoAdminDateOfDay(day: string | null): Date | null {
  if (!day) {
    return null;
  }

  const [year, month, dayOfMonth] = day.split('-').map(Number);

  return new Date(year, month - 1, dayOfMonth);
}

/**
 * The search of the filter bar, by name or email.
 * A field with no button that answers as one types (`Vista Sol·licituds`: placeholder «Cerca nom o
 * correu», name «Cerca per nom o correu», shown as its label).
 * @returns {FormConfig<EcoAdminRequestsSearchModel>} The form config.
 */
export function ecoAdminRequestsSearchFormConfig(): FormConfig<EcoAdminRequestsSearchModel> {
  const formConfig = [
    {
      key: 'search',
      type: 'input-search',
      props: {
        label: 'requests.inbox.searchLabel',
        placeholder: 'requests.inbox.searchPlaceholder',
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
    getSubmitFormConfig: () => ({
      visible: false,
      submitAvailable: false,
      emitOnChange: true,
      buttonStyle: 'hidden!',
    }),
  };
}

/**
 * The reason of a dismissal. For an account deletion it is required and is the legal reply
 * (AREQ-07: a refusal is a reply within the deadline); for a signup or an exit it is optional, and
 * a checkbox decides whether it also goes to the person (`Vista Sol·licituds`, «Descartar la
 * sol·licitud»).
 * @param {boolean} isLegalReply Whether the reason is the RGPD reply.
 * @returns {FormConfig<EcoAdminRequestDismissModel>} The form config.
 */
export function ecoAdminRequestDismissFormConfig(
  isLegalReply: boolean
): FormConfig<EcoAdminRequestDismissModel> {
  const reasonField = {
    key: 'reason',
    type: 'textarea',
    props: {
      label: isLegalReply ? 'requests.dismiss.reasonRequired' : 'requests.dismiss.reasonOptional',
      description: isLegalReply ? 'requests.dismiss.reasonRequiredHint' : undefined,
      translate: true,
      required: isLegalReply,
      maxLength: ECO_ADMIN_DISMISS_REASON_MAX,
      rows: 4,
    },
  };
  const sendReplyField = {
    key: 'shouldSendReply',
    type: 'checkbox',
    defaultValue: false,
    props: { label: 'requests.dismiss.sendReply', translate: true },
  };

  return {
    getConfig: () => (isLegalReply ? [reasonField] : [reasonField, sendReplyField]),
    // The value goes out on every change, valid or not: the sheet must see a reason emptied again.
    getSubmitFormConfig: () => ({
      visible: false,
      submitAvailable: false,
      emitOnChange: true,
      emitInvalid: true,
      buttonStyle: 'hidden!',
    }),
  };
}

/**
 * The reply to a request (AREQ-07).
 * It is the text and, before it, for an account deletion, the planned day. The day is optional in
 * an acknowledgment and required in a reply that only gives a new one. It cannot be a day that has
 * passed.
 *
 * The form says when a day is chosen (picked in the calendar, or typed and left), as opposed to
 * one still being typed: that is when the dialog puts it into the text.
 * @param {EcoAdminReplyKind} kind What the reply is.
 * @param {TranslateService} translate The translations, for the messages of the date.
 * @param {Date} today The first day the datepicker allows.
 * @param {(date: Date | null) => void} onDayCommitted Called with each day chosen, or null when emptied.
 * @returns {FormConfig<EcoAdminRequestReplyModel>} The form config.
 */
export function ecoAdminRequestReplyFormConfig(
  kind: EcoAdminReplyKind,
  translate: TranslateService,
  today: Date,
  onDayCommitted: (date: Date | null) => void
): FormConfig<EcoAdminRequestReplyModel> {
  const dateField = {
    key: 'plannedDate',
    type: 'datepicker',
    // The room a fixed hint line would leave before the next field.
    className: 'block mb-3',
    props: {
      label: kind === 'newDate' ? 'requests.reply.newDateLabel' : 'requests.reply.dateLabel',
      description: 'requests.reply.dateHint',
      translate: true,
      required: kind === 'newDate',
      // The hint takes two lines in a narrow dialog: a fixed line would run into the next field.
      subscriptSizing: 'dynamic',
      datepickerOptions: {
        min: today,
        dateChange: (_: unknown, event: { value: Date | null }) => onDayCommitted(event.value),
      },
    },
    validation: {
      messages: {
        matDatepickerParse: () => translate.stream('requests.reply.dateInvalid'),
        matDatepickerMin: () => translate.stream('requests.reply.datePast'),
      },
    },
  };
  const textField = {
    key: 'text',
    type: 'textarea-with-counter',
    props: {
      label: 'requests.reply.textLabel',
      translate: true,
      required: true,
      maxLength: ECO_ADMIN_REPLY_MAX,
      minRows: 4,
      maxRows: 12,
    },
  };

  return {
    getConfig: () => (kind === 'message' ? [textField] : [dateField, textField]),
    // The value goes out on every change, valid or not: the dialog follows the day and the text.
    getSubmitFormConfig: () => ({
      visible: false,
      submitAvailable: false,
      emitOnChange: true,
      emitInvalid: true,
      buttonStyle: 'hidden!',
    }),
  };
}
