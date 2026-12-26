import { ClientResponseError } from 'pocketbase';
import { describe, expect, it } from 'vitest';
import { isAbortedRequest } from './pocketbase-aborted-request';

describe('isAbortedRequest', () => {
  it('should be true for a request that the SDK cancelled', () => {
    const originalError = new ClientResponseError({ isAbort: true });

    expect(isAbortedRequest({ message: 'cancelled', originalError })).toBe(true);
  });

  it.each([
    { originalError: new ClientResponseError({ status: 400 }) },
    { originalError: null },
    new Error('no network'),
    undefined,
  ])('should be false for any other failure', failure => {
    expect(isAbortedRequest(failure)).toBe(false);
  });
});
