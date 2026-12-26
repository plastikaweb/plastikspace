/**
 * Tells a request of the PocketBase services that was cancelled from one that failed. The SDK cancels a request when a newer one starts with the same `requestKey`: the
 * newer one brings the answer, so the caller of the old one has no failure to report.
 * @param { unknown } error What the service threw: `BaseDataService.handleError` keeps the error of the SDK in `originalError`.
 * @returns { boolean } True for a cancelled request.
 */
export function isAbortedRequest(error: unknown): boolean {
  const { originalError } = (error ?? {}) as { originalError?: { isAbort?: boolean } | null };

  return originalError?.isAbort === true;
}
