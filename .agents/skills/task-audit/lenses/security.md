# Lens: security (sessions, access in the client, personal data)

You review what the branch does with identity, personal data and untrusted input outside the PocketBase rules and hooks: those belong to the PocketBase lens. `REVIEW.md` «What failure means here» says what counts as failure in this repo.

## Already mechanical (input, not work)

`gitleaks` reads every commit for secrets; `yarn audit:delta` reads the dependencies; CodeQL reads the TypeScript; CI fails a stale `tools/feature-map.json`, but not a missing guard.

## Judgement checks

1. **The end of a session.** On sign-out, an expired token and a change of user, everything the previous member loaded goes: stores, caches, `localStorage`, timers, requests in flight whose answer arrives after the change. A shared device is a normal case for a cooperative.
2. **Route access.** Each new or moved route has the guard its content asks for, and a guard waits for the session to be known before it decides. A role check in a component only hides a button: name the API rule that refuses the call, or report that none does.
3. **Personal data where it should not be.** Name, email, address, phone, fiscal data, orders and tokens stay out of URLs and query parameters, logs and error messages, `localStorage` and `sessionStorage`, the state transferred by SSR, and requests to third parties.
4. **What an answer reveals.** A message or a status that tells a stranger whether an email belongs to a member (sign-in, recovery, invitation, contact).
5. **Untrusted content.** `innerHTML`, `bypassSecurityTrust*`, a URL or redirect target taken from a parameter or a record (`returnUrl`, `href`), a filename or a style built from user text.
6. **Actions the user cannot undo, or did not ask for.** A write or a mail sent twice by a double click or a retry; a link that performs an action when a mail scanner opens it.

## Severity here

high: another member's or cooperative's data is reachable, or a member's personal data leaves the app. med: a protection weaker than it reads, with a path that reaches it. Without a path from an input to an effect it is not a finding: put it under `Unverified`.

## Ground truth

`REVIEW.md`, `apps/eco-store/CLAUDE.md` «Storage & client-side persistence» and «State management patterns», `tools/feature-map.json` (`guards` and `access` of each route), and the live rules in `apps/eco-pocketbase/pocketbase/pb_schema.json`.
