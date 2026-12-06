/**
 * How a write to a request ended (AREQ-07, AREQ-09). Every result but `done` and `sentNotSaved`
 * means that nothing was mailed by this write; only `done` means that something was saved.
 *
 * - `conflict`: someone resolved or answered the request first (a 404 of the update rule or of
 *   NOT-07 before its mail).
 * - `sentNotSaved`: the mail went out and the request changed meanwhile, so nothing was saved. A
 *   retry would mail twice.
 * - `needsReason`: a replied account deletion was dismissed without a new reason.
 * - `noAddress`: the request has no address to answer (masked or empty).
 * - `inFlight`: a mail of this request is on its way right now.
 * - `tooMany`: the cooperative reached its hourly cap of mails.
 * - `mailDown`: the mail server refused the mail, or the instance has none.
 * - `unconfirmed`: no answer arrived, and the request could not be read again or reads as it was.
 *   The write may still be on its way: NOT-07 mails before it saves.
 * - `error`: the server refused the write for any other reason; nothing was saved.
 */
export type EcoAdminRequestWriteResult =
  | 'done'
  | 'conflict'
  | 'sentNotSaved'
  | 'needsReason'
  | 'noAddress'
  | 'inFlight'
  | 'tooMany'
  | 'mailDown'
  | 'unconfirmed'
  | 'error';

/** The results after which the same write must not be sent again: it is through, or it never can be. */
const FINAL_RESULTS: readonly EcoAdminRequestWriteResult[] = [
  'done',
  'conflict',
  'sentNotSaved',
  'noAddress',
];

/**
 * Whether the administrator can send the same write again, so that what they wrote is worth keeping.
 * @param {EcoAdminRequestWriteResult} result How the write ended.
 * @returns {boolean} False once it is through, someone got there first, the mail already went out
 * or the request has no address.
 */
export function ecoAdminCanRetryWrite(result: EcoAdminRequestWriteResult): boolean {
  return !FINAL_RESULTS.includes(result);
}

/**
 * What a failed write means, before the store looks at the request again: one of the results, or
 * `unanswered` when no answer says whether the write landed.
 */
export type EcoAdminRequestWriteFailure =
  | Exclude<EcoAdminRequestWriteResult, 'done' | 'unconfirmed'>
  | 'unanswered';

/**
 * The codes of the eco-store hook `on_request_reply.pb.js` (NOT-07) the panel tells apart. The hook
 * puts each one on a field of the error (`reply`, `plannedExecutionAt` or `status`). Its other
 * codes (`not07_blank_reply`, `not07_in_transaction`) answer writes the panel never sends, and
 * `not07_conflict` is a 404 like the update rule's.
 */
const FAILURE_BY_CODE: Partial<Record<string, EcoAdminRequestWriteFailure>> = {
  not07_changed_after_send: 'sentNotSaved',
  not07_refusal_needs_reason: 'needsReason',
  not07_no_address: 'noAddress',
  not07_in_flight: 'inFlight',
  not07_too_many: 'tooMany',
  not07_mail_failed: 'mailDown',
  not07_mail_not_configured: 'mailDown',
};

/**
 * The part of a PocketBase `ClientResponseError` this file reads. Its `response` is the body of the
 * answer, whose `data` holds one entry per refused field, each with a `code`.
 */
interface PocketBaseFailure {
  readonly status?: number;
  readonly response?: Record<string, unknown>;
}

/**
 * Reads the NOT-07 code of a PocketBase error, whichever field carries it.
 * @param {PocketBaseFailure | null} failure The error the SDK threw.
 * @returns {string | null} The code, or null when the error has none.
 */
function hookCodeOf(failure: PocketBaseFailure | null): string | null {
  const fields = Object.values(failure?.response?.['data'] ?? {}) as ({ code?: unknown } | null)[];
  const code = fields
    .map(field => field?.code)
    .find(
      (candidate): candidate is string =>
        typeof candidate === 'string' && candidate.startsWith('not07_')
    );

  return code ?? null;
}

/**
 * Says what a failed write to `tenant_requests` means (REQUIREMENTS §5.6).
 *
 * A code of NOT-07 decides first: `not07_changed_after_send` is a 404 too, and reading it as a
 * conflict would tell the administrator that nothing was sent when the mail has gone. Any other 404
 * is a conflict. A refusal the server did answer (another 4xx) saved nothing. No answer at all, or a
 * 5xx without a code, leaves the write unknown: the store reads the request again.
 * @param {unknown} error The error the SDK threw.
 * @returns {EcoAdminRequestWriteFailure} What the failure means.
 */
export function ecoAdminRequestWriteFailure(error: unknown): EcoAdminRequestWriteFailure {
  const failure = (error ?? null) as PocketBaseFailure | null;
  const byCode = FAILURE_BY_CODE[hookCodeOf(failure) ?? ''];

  if (byCode) {
    return byCode;
  }

  const status = failure?.status ?? 0;

  if (status === 404) {
    return 'conflict';
  }

  return status >= 400 && status < 500 ? 'error' : 'unanswered';
}
