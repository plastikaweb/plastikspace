/** What is read of a failure: the error of the SDK holds `status` and `response`, the one of the services `code`. */
interface PocketBaseFailure {
  readonly status?: unknown;
  readonly code?: unknown;
  readonly response?: Record<string, unknown> | null;
}

/**
 * Reads the HTTP status of a request that failed.
 * @param {unknown} error What the SDK threw (`ClientResponseError`), or what `BaseDataService.handleError` made of it.
 * @returns {number} The status, or 0 when the error has none, as with no connection.
 */
export function pocketBaseStatusOf(error: unknown): number {
  const { status, code } = (error ?? {}) as PocketBaseFailure;

  if (typeof status === 'number') {
    return status;
  }

  return typeof code === 'number' ? code : 0;
}

/**
 * Reads why the server refused each field of a write.
 * @param {unknown} error What the SDK threw (`ClientResponseError`): the services keep it in `originalError`.
 * @returns {Record<string, string>} The code of each refused field (`validation_not_unique`), empty when there is none.
 */
export function pocketBaseFieldCodesOf(error: unknown): Record<string, string> {
  const { response } = (error ?? {}) as PocketBaseFailure;
  const fields = (response?.['data'] ?? {}) as Record<string, { code?: unknown } | null>;

  return Object.fromEntries(
    Object.entries(fields)
      .map(([field, refusal]) => [field, refusal?.code])
      .filter((entry): entry is [string, string] => typeof entry[1] === 'string')
  );
}
