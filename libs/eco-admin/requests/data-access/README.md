# @plastik/eco-admin/requests/data-access

The state of Sol·licituds, the requests inbox of eco-admin.

- `ecoAdminRequestsStore` (`eco-admin-requests.store.ts`): the `tenant_requests` of the cooperative,
  pending and resolved, and the two writes of the inbox, `dismiss()` and `reply()`. A request whose
  write waits behind «Desfés» is held with `hold()` (it leaves the lists) or `holdInPlace()` (it
  stays, marked), and `release()` puts it back. A held write goes out as the session that held it, even when
  that session was closed before the snackbar did.
- `eco-admin-request-outcome.ts`: what the server answered to a write, read from the refusal codes
  of the NOT-07 hook (`apps/eco-pocketbase/pocketbase/pb_hooks/on_request_reply.pb.js`). A mail that went
  out without the write is never read as a conflict.
- `eco-admin-request-clock.ts`: the RGPD deadline of an account deletion, the age of a request, and
  the day a planned date means.

`@plastik/eco-admin/requests/data-access/testing` exports `mockEcoAdminRequestsStore()` for the
specs of a consumer.

Project `eco-admin-requests-data-access`, tags `scope:eco-admin` + `type:data-access`.

## Running unit tests

Run `yarn nx test eco-admin-requests-data-access` to execute the unit tests.
