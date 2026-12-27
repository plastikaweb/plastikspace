# @plastik/eco-admin/members/data-access

The state of the members section of eco-admin. Today it holds the member allowlist (AP-1 1.4, AMBR-04): the addresses that may create an account in a cooperative's store.

- `ecoAdminAllowlistStore` (`eco-admin-allowlist.store.ts`): one page of `member_allowlist`,
  searched by part of an address, filtered by state and ordered on the server (by address, by the
  day it was added or by its use, ties broken so pages are stable), with the count of each state
  within the search. It is a root store, because the requests inbox will add addresses too
  (AREQ-05), and it loads nothing by itself: the screen asks for a page with `load()` and empties
  the store with `clear()` when it leaves. It also empties itself when the cooperative changes.
- Its writes are immediate and each resolves with how it ended (`EcoAdminAllowlistWriteResult`):
  `revoke()`, `restore()`, `saveNotes()` and `remove()`. A write with no answer is settled by
  reading the row again, and all four are safe to send twice. `revoke()` repeats the stored address
  in its body: the collection's update rule accepts `email` only while the invitation is unused, so
  the server itself refuses to revoke one used since the list was read.
- `addAddresses()` creates one address after another and reports what happened to each
  (`EcoAdminAllowlistAddReport`): added, already on the list (the unique index on tenant and address
  decides), or failed and why. It waits out the rate limit of creates, stops at the first failure
  that is not about one address, and sends at most `ECO_ADMIN_ALLOWLIST_MAX_ADDRESSES` in one call.
  `findListed()` looks addresses up before they are sent; it is a hint, and returns `null` when it
  could not ask.
- `eco-admin-allowlist-outcome.ts`: what a failed write or create means, read from the status and the validation codes of the PocketBase error.
- `eco-admin-allowlist-addresses.ts`: `ecoAdminAllowlistAddressesOf(text)` reads the addresses out
  of free text (lower-cased, once each), and `ecoAdminAllowlistLookupChunks()` splits a lookup so
  its filter fits in a URL.

Every value that goes into a filter goes through the SDK's `pb.filter()`, which quotes it. It needs
`pocketbase` 0.28.1 or later: earlier versions read `$'` and `$&` in the value as replacement
patterns. A backslash finds nothing: the SDK doubles it and PocketBase 0.36 does not undo that. No
address on the list has one.

`@plastik/eco-admin/members/data-access/testing` exports `mockEcoAdminAllowlistStore()` and `ecoMemberAllowlistEntryOf()` for the specs of a consumer.

Project `eco-admin-members-data-access`, tags `scope:eco-admin` + `type:data-access`.

## Running unit tests

Run `yarn nx test eco-admin-members-data-access` to execute the unit tests.
