/// <reference path="../pb_data/types.d.ts" />

/**
 * member_allowlist (B-36; contract in apps/eco-admin/REQUIREMENTS.md §5.7).
 *
 * The email is stored trimmed and in lower case, so the UNIQUE (tenant, email) index also
 * catches the same address typed with other capitals. revokedAt is the last time the
 * invitation was revoked: set when `revoked` turns true and kept when it is restored, so a
 * restored row (revoked false, revokedAt set) differs from one never revoked (REQUIREMENTS
 * §5.7, round 8.1). The API rules keep it out of the request body.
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

  if (e.record.getBool('revoked') && !e.record.original().getBool('revoked')) {
    e.record.set('revokedAt', new DateTime());
  }

  e.next();
}, 'member_allowlist');
