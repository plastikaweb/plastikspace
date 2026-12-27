/// <reference path="../pb_data/types.d.ts" />

/**
 * What the server sets on a new user (B-11 and B-15, apps/eco-admin/REQUIREMENTS.md §5.3).
 *
 * emailVisibility: PocketBase drops the rows with a hidden email from a filter by email, so an
 * administrator could not search a member by it. The rules of `users` still decide who reads
 * the row. An administrator's own email stays hidden: a tenant admin may list the global
 * admins of the cooperative, and must not read their address.
 *
 * trialEndsAt: a trial lasts 30 days from the account's creation, unless it comes with a date.
 */
onRecordCreate(e => {
  e.record.set('emailVisibility', e.record.getString('role') === 'PARTNER');

  if (
    e.record.getString('membershipStatus') === 'TRIAL' &&
    e.record.getDateTime('trialEndsAt').isZero()
  ) {
    e.record.set('trialEndsAt', new DateTime().addDate(0, 0, 30));
  }

  e.next();
}, 'users');
