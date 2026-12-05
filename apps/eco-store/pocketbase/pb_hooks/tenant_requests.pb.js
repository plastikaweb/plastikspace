/// <reference path="../pb_data/types.d.ts" />

/**
 * tenant_requests (B-35; contract in apps/eco-admin/REQUIREMENTS.md §5.6): the fields the
 * server owns. The API rules keep each of them out of the request body, and these hooks
 * write them.
 *
 * Every helper lives inside its handler: PocketBase 0.36.7 runs each handler in a context
 * of its own, where a function declared at the top of this file is not defined (see
 * validate_fiscal_profile.pb.js).
 */

// Create: store the email trimmed and in lower case, start the request as PENDING, and link
// the account that has that email in the same cooperative, if there is one. Only a tenant
// admin can read the link (viewRule), so the public forms tell their caller nothing about
// who is a member. The API never creates a resolved or answered request; a superuser can
// (Admin UI, imports), and then the server writes the dates the client left empty.
onRecordCreate((e) => {
  const email = e.record.getString('email').trim().toLowerCase();
  e.record.set('email', email);

  if (!e.record.getString('status')) {
    e.record.set('status', 'PENDING');
  }

  if (e.record.getString('status') !== 'PENDING' && e.record.getDateTime('processedAt').isZero()) {
    e.record.set('processedAt', new DateTime());
  }

  if (e.record.getString('reply') && e.record.getDateTime('repliedAt').isZero()) {
    e.record.set('repliedAt', new DateTime());
  }

  const accounts = e.app.findRecordsByFilter(
    'users',
    'tenant = {:tenant} && email:lower = {:email}',
    '',
    1,
    0,
    { tenant: e.record.getString('tenant'), email },
  );
  e.record.set('user', accounts.length ? accounts[0].id : '');

  e.next();
}, 'tenant_requests');

// Responses: only a tenant admin of the request's cooperative, or a superuser, sees the
// linked account. Without this, the record PocketBase returns to the public form would tell
// its caller whether the email belongs to a member.
onRecordEnrich((e) => {
  const auth = e.requestInfo && e.requestInfo.auth;
  const isAdmin =
    !!auth &&
    (auth.isSuperuser() ||
      (auth.getString('role') === 'TENANT_ADMIN' &&
        auth.getString('tenant') === e.record.getString('tenant')));

  if (!isAdmin) {
    e.record.hide('user');
  }

  e.next();
}, 'tenant_requests');

// Update: the server writes both times, so no client can backdate them. processedAt when the
// request leaves PENDING; repliedAt with the first reply and never again, because it is the
// date that counts for RGPD art. 12.3. Only a write that changes the reply stamps it: other
// saves (PocketBase emptying `user` when the account is deleted, the erasure masking of B-37)
// must not.
onRecordUpdate((e) => {
  const before = e.record.original();

  if (before.getString('status') === 'PENDING' && e.record.getString('status') !== 'PENDING') {
    e.record.set('processedAt', new DateTime());
  }

  const reply = e.record.getString('reply');
  if (reply && reply !== before.getString('reply') && before.getDateTime('repliedAt').isZero()) {
    e.record.set('repliedAt', new DateTime());
  }

  e.next();
}, 'tenant_requests');

// AQ-12: a dismissed CONTACT message with no reply is deleted 12 months after it was dismissed.
// Answered messages, dismissed or not, and the other request types stay: they record what the
// cooperative resolved and said. Every day at 03:30 UTC.
cronAdd('tenant_requests_purge', '30 3 * * *', () => {
  const cutoff = new DateTime().addDate(-1, 0, 0);
  const expired = $app.findRecordsByFilter(
    'tenant_requests',
    "type = 'CONTACT' && status = 'DISMISSED' && reply = '' && processedAt != '' && processedAt < {:cutoff}",
    '',
    0,
    0,
    { cutoff: cutoff.string() },
  );

  if (!expired.length) {
    return;
  }

  $app.runInTransaction((txApp) => {
    for (const record of expired) {
      txApp.delete(record);
    }
  });
  console.log(`tenant_requests_purge: deleted ${expired.length} dismissed contact messages`);
});
