import {
  ecoAdminAllowlistCreateFailure,
  ecoAdminAllowlistWriteFailure,
} from './eco-admin-allowlist-outcome';

/**
 * Builds the error PocketBase answers a refused write with.
 * @param {number} status The HTTP status.
 * @param {Record<string, string>} [codes] The code of each refused field.
 * @returns {object} The error as the SDK throws it.
 */
function refusal(status: number, codes: Record<string, string> = {}) {
  const response: Record<string, unknown> = {};

  response['data'] = Object.fromEntries(
    Object.entries(codes).map(([field, code]) => [field, { code, message: 'x' }])
  );

  return { status, response };
}

describe('ecoAdminAllowlistWriteFailure', () => {
  it('reads a 404 of the rules as a conflict', () => {
    expect(ecoAdminAllowlistWriteFailure(refusal(404))).toBe('conflict');
  });

  it('reads any other answered refusal as an error', () => {
    expect(ecoAdminAllowlistWriteFailure(refusal(400))).toBe('error');
    expect(ecoAdminAllowlistWriteFailure(refusal(403))).toBe('error');
    expect(ecoAdminAllowlistWriteFailure(refusal(429))).toBe('error');
  });

  it('leaves a write with no answer unknown', () => {
    expect(ecoAdminAllowlistWriteFailure(refusal(500))).toBe('unanswered');
    expect(ecoAdminAllowlistWriteFailure({ status: 0 })).toBe('unanswered');
    expect(ecoAdminAllowlistWriteFailure(new Error('offline'))).toBe('unanswered');
    expect(ecoAdminAllowlistWriteFailure(null)).toBe('unanswered');
  });
});

describe('ecoAdminAllowlistCreateFailure', () => {
  it('reads the unique index as an address already on the list', () => {
    // The body PocketBase 0.36 gives a create that breaks UNIQUE (tenant, email).
    expect(
      ecoAdminAllowlistCreateFailure(
        refusal(400, { tenant: 'validation_not_unique', email: 'validation_not_unique' })
      )
    ).toBe('alreadyListed');
    expect(ecoAdminAllowlistCreateFailure(refusal(400, { email: 'validation_not_unique' }))).toBe(
      'alreadyListed'
    );
  });

  it('reads another code on the address as an invalid address', () => {
    expect(ecoAdminAllowlistCreateFailure(refusal(400, { email: 'validation_is_email' }))).toBe(
      'invalid'
    );
  });

  it('reads the rate limit, a refusal with no field and no answer apart', () => {
    expect(ecoAdminAllowlistCreateFailure(refusal(429))).toBe('tooMany');
    expect(ecoAdminAllowlistCreateFailure(refusal(400))).toBe('refused');
    expect(ecoAdminAllowlistCreateFailure(refusal(400, { tenant: 'validation_required' }))).toBe(
      'refused'
    );
    expect(ecoAdminAllowlistCreateFailure(refusal(403))).toBe('refused');
    expect(ecoAdminAllowlistCreateFailure(refusal(503))).toBe('unanswered');
    expect(ecoAdminAllowlistCreateFailure(new Error('offline'))).toBe('unanswered');
  });
});
