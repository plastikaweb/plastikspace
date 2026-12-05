import { FormConfig } from '@plastik/core/entities';

/** The search of the inbox. */
export interface EcoAdminRequestsSearchModel {
  search?: string;
}

/** What the administrator writes when dismissing a request. */
export interface EcoAdminRequestDismissModel {
  reason?: string;
  shouldSendReply?: boolean;
}

/** The longest reason the server stores (`tenant_requests.resolutionNote`). */
export const ECO_ADMIN_DISMISS_REASON_MAX = 1000;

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
