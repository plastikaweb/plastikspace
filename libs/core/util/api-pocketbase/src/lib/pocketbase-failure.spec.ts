import { ClientResponseError } from 'pocketbase';
import { describe, expect, it } from 'vitest';
import { pocketBaseFieldCodesOf, pocketBaseStatusOf } from './pocketbase-failure';

/**
 * The body of an answer that refuses a write.
 * @param {unknown} fields What the server says of each field.
 * @returns {Record<string, unknown>} The body.
 */
function refusalOf(fields: unknown): Record<string, unknown> {
  return Object.fromEntries([['data', fields]]);
}

describe('pocketBaseStatusOf', () => {
  it('should read the error of the SDK', () => {
    expect(pocketBaseStatusOf(new ClientResponseError({ status: 404 }))).toBe(404);
  });

  it('should read the error of the services', () => {
    const originalError = new ClientResponseError({ status: 400 });

    expect(pocketBaseStatusOf({ message: 'refused', code: 400, originalError })).toBe(400);
  });

  it.each([
    new ClientResponseError({ status: 0 }),
    { code: 0 },
    { code: 'ECONNREFUSED' },
    new Error('no network'),
    null,
    undefined,
  ])('should be 0 when no answer arrived', error => {
    expect(pocketBaseStatusOf(error)).toBe(0);
  });
});

describe('pocketBaseFieldCodesOf', () => {
  it('should read the code of each refused field', () => {
    const response = refusalOf({
      email: { code: 'validation_not_unique', message: 'Value must be unique.' },
      name: { code: 'validation_required', message: 'Cannot be blank.' },
    });

    expect(pocketBaseFieldCodesOf(new ClientResponseError({ status: 400, response }))).toEqual({
      email: 'validation_not_unique',
      name: 'validation_required',
    });
  });

  it('should leave out a field with no code', () => {
    const response = refusalOf({ email: null, name: { code: 7 }, note: {} });

    expect(pocketBaseFieldCodesOf({ status: 400, response })).toEqual({});
  });

  it.each([
    new ClientResponseError({ status: 0 }),
    { status: 400, response: null },
    { status: 400, response: refusalOf(null) },
    new Error('no network'),
    null,
    undefined,
  ])('should be empty when the answer names no field', error => {
    expect(pocketBaseFieldCodesOf(error)).toEqual({});
  });
});
