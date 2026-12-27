/// <reference path="../pb_data/types.d.ts" />

/**
 * Shows the email of members and hides the one of administrators, on every save (B-11,
 * apps/eco-admin/REQUIREMENTS.md §5.3).
 *
 * PocketBase drops the rows with a hidden email from a filter by email, so an administrator
 * could not search a member by it. The rules of `users` still decide who reads the row. A
 * tenant admin may list the global admins of the cooperative, and must not read their address:
 * a member who becomes an administrator is hidden again.
 */
function showEmailOfMembersOnly(e) {
  e.record.set('emailVisibility', e.record.getString('role') === 'PARTNER');
  e.next();
}

onRecordCreate(showEmailOfMembersOnly, 'users');
onRecordUpdate(showEmailOfMembersOnly, 'users');

/** A trial lasts 30 days from the account's creation, unless it comes with a date (B-15). */
onRecordCreate(e => {
  if (
    e.record.getString('membershipStatus') === 'TRIAL' &&
    e.record.getDateTime('trialEndsAt').isZero()
  ) {
    // A duration in nanoseconds: `addDate` counts days in the server's local time, so a trial
    // across a clock change would end an hour off.
    e.record.set('trialEndsAt', new DateTime().add(30 * 24 * 60 * 60 * 1e9));
  }

  e.next();
}, 'users');
