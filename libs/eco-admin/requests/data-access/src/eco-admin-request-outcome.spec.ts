import {
  ecoAdminCanRetryWrite,
  ecoAdminRequestWriteFailure,
  EcoAdminRequestWriteResult,
} from './eco-admin-request-outcome';

/**
 * Builds the error PocketBase answers a refusal of NOT-07 with.
 * @param {number} status The HTTP status.
 * @param {string} code The code of the hook.
 * @param {string} [field] The field that carries it.
 * @returns {object} The error as the SDK throws it.
 */
function hookError(status: number, code: string, field = 'reply') {
  const response: Record<string, unknown> = {};

  response['data'] = { [field]: { code, message: 'Nothing was saved.' } };

  return { status, response };
}

describe('ecoAdminRequestWriteFailure', () => {
  it('never reads a mail that went out as a conflict', () => {
    expect(ecoAdminRequestWriteFailure(hookError(404, 'not07_changed_after_send'))).toBe(
      'sentNotSaved'
    );
  });

  it('reads every other 404 as someone getting there first', () => {
    expect(ecoAdminRequestWriteFailure({ status: 404 })).toBe('conflict');
    expect(ecoAdminRequestWriteFailure(hookError(404, 'not07_conflict'))).toBe('conflict');
  });

  it.each([
    [400, 'not07_refusal_needs_reason', 'needsReason'],
    [400, 'not07_no_address', 'noAddress'],
    [409, 'not07_in_flight', 'inFlight'],
    [429, 'not07_too_many', 'tooMany'],
    [503, 'not07_mail_failed', 'mailDown'],
    [503, 'not07_mail_not_configured', 'mailDown'],
  ])('reads %i %s as %s', (status, code, expected) => {
    expect(ecoAdminRequestWriteFailure(hookError(status, code))).toBe(expected);
  });

  it('finds the code on whichever field the hook put it', () => {
    expect(ecoAdminRequestWriteFailure(hookError(409, 'not07_in_flight', 'status'))).toBe(
      'inFlight'
    );
    expect(
      ecoAdminRequestWriteFailure(hookError(503, 'not07_mail_failed', 'plannedExecutionAt'))
    ).toBe('mailDown');
  });

  it('reads a refusal without a known code as nothing saved', () => {
    expect(ecoAdminRequestWriteFailure({ status: 400 })).toBe('error');
    expect(ecoAdminRequestWriteFailure(hookError(400, 'not07_blank_reply'))).toBe('error');
    // The rate limiter of the instance, not the cooperative's hourly cap.
    expect(ecoAdminRequestWriteFailure({ status: 429 })).toBe('error');
    expect(ecoAdminRequestWriteFailure(hookError(400, 'validation_max_text_constraint'))).toBe(
      'error'
    );
  });

  it('leaves a write with no answer unknown', () => {
    expect(ecoAdminRequestWriteFailure({ status: 0 })).toBe('unanswered');
    expect(ecoAdminRequestWriteFailure({ status: 502 })).toBe('unanswered');
    expect(ecoAdminRequestWriteFailure(new Error('offline'))).toBe('unanswered');
    expect(ecoAdminRequestWriteFailure(null)).toBe('unanswered');
  });
});

describe('ecoAdminCanRetryWrite', () => {
  it.each<EcoAdminRequestWriteResult>(['done', 'conflict', 'sentNotSaved', 'noAddress'])(
    'offers no second try after %s',
    result => {
      expect(ecoAdminCanRetryWrite(result)).toBe(false);
    }
  );

  it.each<EcoAdminRequestWriteResult>([
    'needsReason',
    'inFlight',
    'tooMany',
    'mailDown',
    'unconfirmed',
    'error',
  ])('lets the administrator try again after %s', result => {
    expect(ecoAdminCanRetryWrite(result)).toBe(true);
  });
});
