import type { EcoTenantRequest, EcoTenantRequestLanguage } from '@plastik/eco/entities';

/**
 * What a reply is written for: the answer to a message, the acknowledgment of an account deletion
 * (which stops the art. 12.3 clock), or a new planned date for a deletion already answered.
 */
export type EcoAdminReplyKind = 'message' | 'acknowledgment' | 'newDate';

/**
 * Says what a reply to a request is.
 * @param {Pick<EcoTenantRequest, 'type' | 'repliedAt'>} request The request.
 * @returns {EcoAdminReplyKind} The kind of reply.
 */
export function ecoAdminReplyKind(
  request: Pick<EcoTenantRequest, 'type' | 'repliedAt'>
): EcoAdminReplyKind {
  if (request.type !== 'ACCOUNT_DELETION') {
    return 'message';
  }

  return request.repliedAt ? 'newDate' : 'acknowledgment';
}

/**
 * The language a reply is written in: the requester's, and Catalan for a request that has none.
 * @param {Pick<EcoTenantRequest, 'language'>} request The request.
 * @returns {EcoTenantRequestLanguage} The language.
 */
export function ecoAdminReplyLanguage(
  request: Pick<EcoTenantRequest, 'language'>
): EcoTenantRequestLanguage {
  return request.language || 'ca';
}

interface ReplyTexts {
  /** The month as it reads after the day («de gener», «d'abril»). */
  readonly months: readonly string[];
  readonly date: (day: number, month: string, year: string) => string;
  readonly received: string;
  readonly receivedWithDate: (date: string) => string;
  readonly newDate: (date: string) => string;
}

/**
 * The reply templates (AREQ-07, v1: fixed texts). They are written in the requester's language,
 * English included, which the panel itself does not speak, so they do not live in its translation
 * files. No greeting and no signature: the mail of NOT-07 already says which cooperative answers and
 * which request. No name either: on a public form it is text nobody verified. None promises a notice
 * after the deletion, because none is sent (AQ-10).
 *
 * Dates read as in the mail of the hook (`on_request_reply.pb.js`), which states the planned date in
 * a line of its own.
 */
const TEXTS: Record<EcoTenantRequestLanguage, ReplyTexts> = {
  ca: {
    months: [
      'de gener',
      'de febrer',
      'de març',
      "d'abril",
      'de maig',
      'de juny',
      'de juliol',
      "d'agost",
      'de setembre',
      "d'octubre",
      'de novembre',
      'de desembre',
    ],
    date: (day, month, year) => `${day} ${month} de ${year}`,
    received: "Hem rebut la teva sol·licitud de supressió del compte i l'estem tramitant.",
    receivedWithDate: date =>
      `Hem rebut la teva sol·licitud de supressió del compte. La durem a terme a partir del dia ${date}.`,
    newDate: date =>
      `La data prevista per a la supressió del teu compte ha canviat: la durem a terme a partir del dia ${date}.`,
  },
  es: {
    months: [
      'enero',
      'febrero',
      'marzo',
      'abril',
      'mayo',
      'junio',
      'julio',
      'agosto',
      'septiembre',
      'octubre',
      'noviembre',
      'diciembre',
    ],
    date: (day, month, year) => `${day} de ${month} de ${year}`,
    received: 'Hemos recibido tu solicitud de supresión de la cuenta y la estamos tramitando.',
    receivedWithDate: date =>
      `Hemos recibido tu solicitud de supresión de la cuenta. La llevaremos a cabo a partir del ${date}.`,
    newDate: date =>
      `La fecha prevista para la supresión de tu cuenta ha cambiado: la llevaremos a cabo a partir del ${date}.`,
  },
  en: {
    months: [
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December',
    ],
    date: (day, month, year) => `${month} ${day}, ${year}`,
    received: 'We have received your request to delete your account and we are processing it.',
    receivedWithDate: date =>
      `We have received your request to delete your account. We will carry it out on or after ${date}.`,
    newDate: date =>
      `The planned date for deleting your account has changed: we will carry it out on or after ${date}.`,
  },
};

/**
 * Writes a day the way the reply mail does («15 de gener de 2027», «January 15, 2027»).
 * @param {string} day The day, as `YYYY-MM-DD`.
 * @param {EcoTenantRequestLanguage} language The language.
 * @returns {string} The date in words.
 */
export function ecoAdminReplyDate(day: string, language: EcoTenantRequestLanguage): string {
  const [year, month, dayOfMonth] = day.split('-');
  const texts = TEXTS[language];

  return texts.date(Number(dayOfMonth), texts.months[Number(month) - 1], year);
}

/**
 * The text a reply starts from.
 * A message has none: there is nothing to say by default to a free question. A new date has none
 * until a day is chosen.
 * @param {EcoAdminReplyKind} kind What the reply is.
 * @param {EcoTenantRequestLanguage} language The requester's language.
 * @param {string | null} day The planned day, as `YYYY-MM-DD`, or null.
 * @returns {string} The template, or an empty string.
 */
export function ecoAdminReplyTemplate(
  kind: EcoAdminReplyKind,
  language: EcoTenantRequestLanguage,
  day: string | null
): string {
  const texts = TEXTS[language];
  const date = day ? ecoAdminReplyDate(day, language) : null;

  if (kind === 'acknowledgment') {
    return date ? texts.receivedWithDate(date) : texts.received;
  }

  return kind === 'newDate' && date ? texts.newDate(date) : '';
}

/** A change of the planned day while a reply is being written. */
export interface EcoAdminReplyDayChange {
  readonly kind: EcoAdminReplyKind;
  readonly language: EcoTenantRequestLanguage;
  /** The text in the field. */
  readonly text: string;
  /** The last text the dialog wrote into the field: while the field holds it, nobody edited it. */
  readonly generated: string;
  readonly previousDay: string | null;
  readonly day: string | null;
}

/**
 * Keeps the date in the text in step with the planned day (AREQ-07: the member must receive it).
 * A text nobody touched is written again from the template. An edited text that still states the
 * previous date gets the new one in its place. An edited text that no longer states it is left as
 * the administrator wrote it; the mail states the date in its own line anyway.
 * @param {EcoAdminReplyDayChange} change The text and the two days.
 * @returns {string} The text for the field.
 */
export function ecoAdminReplyTextForDay(change: EcoAdminReplyDayChange): string {
  const { kind, language, text, generated, previousDay, day } = change;

  if (text === generated) {
    return ecoAdminReplyTemplate(kind, language, day);
  }

  if (!previousDay || !day) {
    return text;
  }

  return text
    .split(ecoAdminReplyDate(previousDay, language))
    .join(ecoAdminReplyDate(day, language));
}

/**
 * Whether a reply states the planned day in words.
 * @param {string} text The reply.
 * @param {string} day The day, as `YYYY-MM-DD`.
 * @param {EcoTenantRequestLanguage} language The language of the reply.
 * @returns {boolean} True when the date is in the text.
 */
export function ecoAdminReplyMentionsDay(
  text: string,
  day: string,
  language: EcoTenantRequestLanguage
): boolean {
  return text.includes(ecoAdminReplyDate(day, language));
}
