/// <reference path="../pb_data/types.d.ts" />

/**
 * member_allowlist (B-36; contract in apps/eco-admin/REQUIREMENTS.md §5.7).
 *
 * The email is stored trimmed and in lower case, so the UNIQUE (tenant, email) index also
 * catches the same address typed with other capitals. revokedAt follows revoked: set when
 * the invitation is revoked, cleared when it is restored; the API rules keep it out of the
 * request body.
 *
 * Each helper lives inside its handler, as in tenant_requests.pb.js.
 */
onRecordCreate((e) => {
  e.record.set('email', e.record.getString('email').trim().toLowerCase());

  if (e.record.getBool('revoked')) {
    e.record.set('revokedAt', new DateTime());
  }

  e.next();
}, 'member_allowlist');

onRecordUpdate((e) => {
  e.record.set('email', e.record.getString('email').trim().toLowerCase());

  const wasRevoked = e.record.original().getBool('revoked');
  const isRevoked = e.record.getBool('revoked');

  if (isRevoked && !wasRevoked) {
    e.record.set('revokedAt', new DateTime());
  } else if (!isRevoked && wasRevoked) {
    e.record.set('revokedAt', '');
  }

  e.next();
}, 'member_allowlist');
