/**
 * How a write to one row of the allowlist ended (revoke, restore, note, delete).
 *
 * - `done`: the row reads as the write left it.
 * - `conflict`: the row changed or left the list first (a 404 of the collection's rules).
 * - `usedMeanwhile`: a revocation landed on an invitation that had just been used. The account
 *   exists, so the row counts as used and the revocation changes nothing for it.
 * - `unconfirmed`: no answer arrived, and the row could not be read again or reads as it was.
 * - `error`: the server refused the write; nothing changed.
 */
export type EcoAdminAllowlistWriteResult =
  | 'done'
  | 'conflict'
  | 'usedMeanwhile'
  | 'unconfirmed'
  | 'error';

/** What a failed row write means before the store reads the row again. */
export type EcoAdminAllowlistWriteFailure = 'conflict' | 'error' | 'unanswered';

/** Why one address of an add could not be added. */
export type EcoAdminAllowlistAddFailure =
  /** The server refused the address itself. */
  | 'invalid'
  /** The server refused the create for another reason; the run stopped. */
  | 'refused'
  /** The server kept answering «too many requests»; the run stopped. */
  | 'tooMany'
  /** No answer arrived; the run stopped. The address may have been added. */
  | 'unanswered'
  /** Never sent: the run stopped before it, or it was past the cap of one submit. */
  | 'unsent';

/** What an add did with each address. Sending the failed ones again is safe. */
export interface EcoAdminAllowlistAddReport {
  readonly added: readonly string[];
  /** Already on the list of the tenant, in any state: the unique index refused them. */
  readonly alreadyListed: readonly string[];
  readonly failed: readonly {
    readonly address: string;
    readonly reason: EcoAdminAllowlistAddFailure;
  }[];
}

/** Where an add stands, for the progress of the dialog. */
export interface EcoAdminAllowlistAddProgress {
  /** Addresses the server has answered. */
  readonly sent: number;
  readonly total: number;
  /** Whether the run is waiting out the server's rate window before it goes on. */
  readonly isWaiting: boolean;
}

/** What a failed create of one address means. */
export type EcoAdminAllowlistCreateFailure =
  | 'alreadyListed'
  | Exclude<EcoAdminAllowlistAddFailure, 'unsent'>;

/**
 * The part of a PocketBase `ClientResponseError` this file reads. Its `response` is the body of the
 * answer, whose `data` holds one entry per refused field, each with a `code`.
 */
interface PocketBaseFailure {
  readonly status?: number;
  readonly response?: Record<string, unknown>;
}

/** The code PocketBase gives a value that breaks a unique index. */
const NOT_UNIQUE = 'validation_not_unique';

/**
 * Reads the validation codes of a PocketBase error, by field.
 * @param {PocketBaseFailure | null} failure The error the SDK threw.
 * @returns {Record<string, string>} The code of each refused field.
 */
function fieldCodesOf(failure: PocketBaseFailure | null): Record<string, string> {
  const fields = (failure?.response?.['data'] ?? {}) as Record<string, { code?: unknown } | null>;

  return Object.fromEntries(
    Object.entries(fields)
      .map(([field, refusal]) => [field, refusal?.code])
      .filter((entry): entry is [string, string] => typeof entry[1] === 'string')
  );
}

/**
 * Says what a failed write to a row of `member_allowlist` means (REQUIREMENTS §5.7).
 *
 * The collection's rules answer 404 to a write they do not allow: the row is gone, or it changed
 * so that the write no longer applies (a delete of a row whose account exists, a revocation that
 * names the address of an invitation used meanwhile). Any other refusal the server did answer
 * changed nothing. No answer at all, or a 5xx, leaves the write unknown: the store reads the row.
 * @param {unknown} error The error the SDK threw.
 * @returns {EcoAdminAllowlistWriteFailure} What the failure means.
 */
export function ecoAdminAllowlistWriteFailure(error: unknown): EcoAdminAllowlistWriteFailure {
  const status = ((error ?? null) as PocketBaseFailure | null)?.status ?? 0;

  if (status === 404) {
    return 'conflict';
  }

  return status >= 400 && status < 500 ? 'error' : 'unanswered';
}

/**
 * Says what a failed create of one address means.
 *
 * The unique index on tenant and address is the duplicate check: PocketBase answers 400 with
 * `validation_not_unique` on the fields of the index, and that address is simply on the list
 * already. Another code on `email` means the address itself is not valid. A 429 is the rate limit
 * of creates, which the store waits out.
 * @param {unknown} error The error the SDK threw.
 * @returns {EcoAdminAllowlistCreateFailure} What the failure means.
 */
export function ecoAdminAllowlistCreateFailure(error: unknown): EcoAdminAllowlistCreateFailure {
  const failure = (error ?? null) as PocketBaseFailure | null;
  const status = failure?.status ?? 0;

  if (status === 429) {
    return 'tooMany';
  }

  if (status === 400) {
    const codes = fieldCodesOf(failure);

    if (Object.values(codes).includes(NOT_UNIQUE)) {
      return 'alreadyListed';
    }

    return codes['email'] ? 'invalid' : 'refused';
  }

  return status >= 400 && status < 500 ? 'refused' : 'unanswered';
}
