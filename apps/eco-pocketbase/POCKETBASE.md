# PocketBase Management - Eco Apps

This document covers best practices for managing PocketBase schema changes, JavaScript hooks, and cron jobs of the backend that eco-store and eco-admin share.

## 📋 Table of Contents

- [PocketBase Management - Eco Apps](#pocketbase-management---eco-apps)
  - [📋 Table of Contents](#-table-of-contents)
  - [Overview](#overview)
    - [Key Components](#key-components)
  - [Installation \& Setup](#installation--setup)
  - [PocketOne](#pocketone)
    - [Moving to another release](#moving-to-another-release)
    - [Going back](#going-back)
  - [Schema Synchronization with Pocketbase Staging Workflow](#schema-synchronization-with-pocketbase-staging-workflow)
    - [Automated Process](#automated-process)
    - [GitHub Workflow Triggers](#github-workflow-triggers)
    - [Local sync with pb_schema.json](#local-sync-with-pb_schemajson)
  - [Committing a Schema Change](#committing-a-schema-change)
    - [What the pre-commit exports](#what-the-pre-commit-exports)
    - [The pb-schema label](#the-pb-schema-label)
  - [Backend Test Suites](#backend-test-suites)
    - [Tenant isolation (META-44)](#tenant-isolation-meta-44)
    - [Hook scenarios (META-65)](#hook-scenarios-meta-65)
  - [Script Reference](#script-reference)
    - [Core Scripts](#core-scripts)
    - [Data Workflows](#data-workflows)
  - [PocketBase Hooks \& Cron Jobs](#pocketbase-hooks--cron-jobs)
    - [Hooks](#hooks)
    - [Cron Jobs](#cron-jobs)
  - [Instance settings](#instance-settings)
  - [Safety Guidelines](#safety-guidelines)
  - [Common Scenarios](#common-scenarios)
    - [Adding a New Optional Field](#adding-a-new-optional-field)
    - [Populating Local Data from Staging](#populating-local-data-from-staging)
  - [Quick Reference](#quick-reference)
    - [Essential Commands](#essential-commands)

---

## Overview

One PocketBase instance serves eco-store and eco-admin. The schema and server-side logic (hooks/cron) are managed within this repository to ensure consistency across environments.

### Key Components

1. **Binary**: PocketOne, a build of PocketBase, at a pinned release: `yarn eco-store:pb:download` ([PocketOne](#pocketone)).
2. **Schema**: Defined in `apps/eco-pocketbase/pocketbase/pb_schema.json`.
3. **Hooks & Cron**: Located in `apps/eco-pocketbase/pocketbase/pb_hooks/`.
4. **Automation**: Utilities in `apps/eco-pocketbase/scripts/` for data seeding and environment sync.

```text
apps/eco-pocketbase/pocketbase/
├── pocketbase                 # Binary: the pinned PocketOne (gitignored)
├── pocketone.yaml             # Settings of the local and CI PocketOne (committed)
├── pb_schema.json             # Schema export (committed)
├── pb_migrations/             # Auto-generated migrations
├── pb_hooks/                  # JavaScript hooks (one file per hook)
├── pb_data/                   # Local dev data (gitignored)
├── backup-<version>-<time>/   # pb_data and binary from before a download changed the version (gitignored)
└── backup-host/, data/        # Staging clone targets
```

---

## Installation & Setup

The recommended way to set up the local environment is using the intelligent orchestrator:

```bash
yarn install:local
```

This command automatically:

1. Downloads the pinned PocketOne for your OS, after a backup when it replaces another version.
2. Initializes the local database.
3. Prompts to populate the schema and seed data from staging if no local data is found.

---

## PocketOne

PocketOne is PocketBase with extensions, and it is what PocketHost runs. The binary keeps the name `pocketbase`, which every script starts.

| Where                       | Version                                                                                                                                |
| :-------------------------- | :------------------------------------------------------------------------------------------------------------------------------------- |
| Local, CI and cloud session | The release in [pocketone-release.json](./scripts/pocketone-release.json), with the SHA-256 of each platform's file (META-71)          |
| Staging                     | The one PocketHost gives the instance. The repo does not choose it, and it can be ahead of the pinned one, development builds included |

A file with another SHA-256 is not installed, on a computer or in CI. Every release so far is an alpha, so a new one comes in through a pull request that runs the checks below.

[pocketone.yaml](./pocketbase/pocketone.yaml) turns off the extensions that open public routes or write to `pb_data` and that the eco apps do not use.
Only the local and CI instances read it: a deploy sends `pb_hooks/`. `./pocketbase config` prints every key with its default.

PocketOne adds system collections of its own. `yarn eco-store:pb:export` leaves them out, with the defaults that depend on the version (`scripts/schema-export.js`),
and `yarn eco-store:pb:export:test` checks in CI that an instance made from `pb_schema.json` gives that file back.

A linked worktree shares the binary and `pb_data` of the main checkout, so `yarn eco-store:pb:download` refuses to run there. It also refuses while something answers on `:8090`.

### Moving to another release

1. Put the version and the six SHA-256 sums of the release's `checksums.txt` in `scripts/pocketone-release.json`. Do not use the binary's own `upgrade` command: it installs the latest release, not the pinned one.
2. In the main checkout, stop PocketBase and run `yarn eco-store:pb:download`.
3. Run `yarn pocketone:test`, `yarn eco-store:pb:isolation`, `yarn eco-store:pb:scenarios` and `yarn eco-store:pb:export:test`. CI runs all four on Linux.

A newer version migrates `pb_data` when it opens it, and an older one may not open the result.
So the download first copies `pb_data` and the old binary to `backup-<version>-<time>/`. Delete that folder by hand once the new version has proved itself: it holds a copy of the local data.

### Going back

Stop PocketBase, and put the `pb_data` and the `pocketbase` of the backup folder in place of the current ones. What was written after the update is lost.
Revert the pin too, or the next `yarn install:local` installs the newer release again.

---

## Schema Synchronization with Pocketbase Staging Workflow

Local schema changes are automatically synchronized to staging (PocketHost) via GitHub Actions when pushing to the `develop` branch.

### Automated Process

```mermaid
graph LR
    A[Local PocketBase] -->|Export| B[pb_schema.json]
    B -->|Git Push| C[GitHub]
    C -->|Workflow| D[PocketHost Staging]
```

### GitHub Workflow Triggers

The workflow at `.github/workflows/pocketbase-schema.yml` runs automatically on pushes to `develop` with changes in `apps/eco-pocketbase/pocketbase/**`, and on a manual run;
both sync the schema and the hooks to staging.
It exports nothing: to pull the staging schema, with its data and files, into the repo, run `POCKETBASE_ENV=staging yarn eco-store:pb:export` from your terminal ("Credentials" below).

The hooks go up with the PocketHost CLI (`pockethost`, 5.x, pinned by version and SHA-256 in the workflow), which replaced SFTP before PocketHost closed it on 2027-02-06.
A deploy makes the instance's code match the folder it runs in, and the repo holds only `pb_hooks/`, while each schema sync writes migration files into the instance's `pb_migrations/`.
So the workflow pulls the instance's code after the sync, swaps in the repo's `pb_hooks/` and deploys that folder, without a restart; it stops before the deploy when the pull brings no `pb_migrations/`.
A hook deleted from the repo is deleted from staging too.
The token is `POCKETHOST_TOKEN` in the `staging` environment ("Deploy + read", limited to `eco-botiga`), and it expires: a failing deploy step after a green sync usually means a new token is due.

The deploy also refuses when the instance holds a `pb_*` file that the pull did not bring, and names it as "added on the server".
`--dry-run` runs no such check, and it lists what a deploy sends, not what it deletes.
Look at the file before removing it, from your terminal: a `pockethost pull` of the instance into an empty folder, then `pockethost deploy --force` from there.
On 2026-12-20 it was a `pb_schema.json` left from early 2026, which nothing reads.
Never add `--force` to the workflow: it would delete from staging whatever the pull did not bring.

---

### Local sync with pb_schema.json

If you have modified the schema in the pb_schema.json file, you can sync it with the local PocketBase instance using the following command:

```bash
POCKETBASE_ENV=development yarn eco-store:pb:sync
```

---

## Committing a Schema Change

The steps are in [CLAUDE.md](./CLAUDE.md) "Schema workflow".

### What the pre-commit exports

Every worktree shares the PocketBase on :8090, so its schema can hold edits made for another branch.
The pre-commit exports it only when the commit stages eco code: files under `libs/eco*` or the store, admin and PocketBase folders of `apps/` (their e2e included, `eco-a11y-e2e` not), Markdown aside.
When the export differs from the staged schema, it stages `pb_schema.json` once every other check has passed.
A commit that names its paths (`git commit <paths>`) keeps the file as it was, with a warning.
A commit with no eco code starts no PocketBase and does not say whether the live schema differs (TECH-12): `yarn eco-store:pb:export` and `yarn eco-store:pb:diff` do.
A `pb_schema.json` you staged yourself is kept and not exported; staged without eco code, it needs `ALLOW_SCHEMA_ONLY=1 git commit ...`.
A merge (a squash merge too), cherry-pick, revert or rebase in progress skips the export.
A cloud session of Claude Code skips it too (META-60): its clone has no `pb_data`, so the export would commit an empty schema.
A squash still needs eco code or `ALLOW_SCHEMA_ONLY=1` for a staged schema: git cannot tell one in progress from the `SQUASH_MSG` an abandoned squash leaves, and the hook says how to recover.
Next to a real merge or cherry-pick, git puts that `SQUASH_MSG` in the commit message (a cherry-pick then fails commitlint): the hook names the file, and deleting it fixes the message.
A commit that stops after the pre-commit (commitlint, an empty message) leaves the export staged, or only on disk after `git commit -a`.
The next commit unstages it and decides again, or keeps it when nothing else is staged or `ALLOW_SCHEMA_ONLY=1` is set; an export left only on disk is put back.
The hook knows its own export by a record that `.husky/post-commit` deletes once a commit lands with it.

### The pb-schema label

On every PR into develop that changes `pb_schema.json`, `.github/workflows/pb-schema-guard.yml` posts a per-collection summary.
It fails when no eco code changes (Markdown does not count), or when a collection or field disappears, unless the PR has the `pb-schema` label.
The staging sync drops a removed field with its data; it never deletes a collection, so a removed one stays on staging.
Like the sync, the check finds a collection by id or else by name, so a collection whose id changed under the same name is no removal.
View fields are matched by name, because their `_clone_` ids change each time the view is saved.
The label covers the schema of the head it was added at, which the workflow records in a comment of its bot.
Any later run whose schema differs from that head's, as the check reads it, removes the label, even when the check passes; add it again once the new summary is reviewed.
A record written before the label's latest addition (that run was dropped, or could not write) does not count,
and neither does a label with no record (added before the workflow kept one): remove it and add it again.
A re-run of an older run stops once the pull request's head has moved on (push, or remove and add the label); at the same head it takes the labels the pull request has now.

---

## Backend Test Suites

### Tenant isolation (META-44)

`yarn eco-store:pb:isolation` starts a PocketBase of its own (free port, empty data folder, `pb_schema.json` and `pb_hooks`) and runs
every actor against list, view, create, update and delete of every collection: two cooperatives, one user per role in each.
The pre-push runs it when the backend changes, and the `tenant-isolation` job of `pb-schema-guard.yml` on every PR that does.
Who may do what is written in `tools/scripts/pb-tenant-isolation.policy.cjs`, from intent and not copied from the rules.
A new collection, or a new relation to `tenants` or `users`, fails it until it has its entry there.
Access that is open and should not be is listed there under `KNOWN` with its task; the change that closes it removes its lines, or the suite fails.

### Hook scenarios (META-65)

`yarn eco-store:pb:scenarios` (`tools/scripts/pb-hook-scenarios.cjs`) starts the same throwaway PocketBase, never the one on `:8090`,
and runs requests as named actors, checking status and fields where the isolation suite does not look:
one default address per member (BUG-018), an order with more than 100 € of VAT (BUG-010), a request filed in another member's name, the `user` field of a request,
`processedAt` and `repliedAt` (server-owned), a resolved request that stays final (B-35), the revocation date of a restored invitation
and a used invitation that cannot be deleted or readdressed (B-36), the purge of old contact messages (AQ-12), who finds a member by email (B-11)
and the end date of a new trial (B-15). It runs wherever the isolation suite runs.
A scenario that fails today goes in its `KNOWN` with its task, and the run fails once it passes.
`yarn eco-store:pb:scenarios:test` checks that each scenario fails when its fix is taken out (the BUG-018 hook before its fix included).

---

## Script Reference

The automation logic is located in `apps/eco-pocketbase/scripts/`.

### Core Scripts

| Script                        | Command                      | Description                                                                                                                   |
| :---------------------------- | :--------------------------- | :---------------------------------------------------------------------------------------------------------------------------- |
| `download-pocketbase.js`      | `yarn eco-store:pb:download` | Installs the pinned PocketOne for your OS, with a backup of `pb_data`.                                                        |
| `sync-pocketbase-schema.js`   | `yarn eco-store:pb:sync`     | Pushes local `pb_schema.json` to the instance `POCKETBASE_ENV` names (`development` or `staging`); refuses to run without it. |
| `export-pocketbase-schema.js` | `yarn eco-store:pb:export`   | Pulls schema, data (JSON), and files from local instance to the repo.                                                         |
| `populate-pocketbase.js`      | `yarn eco-store:pb:populate` | Orchestrator for full local DB initialization.                                                                                |
| `import-pocketbase-data.js`   | `yarn eco-store:pb:import`   | Imports JSON data files from `pocketbase/data/` into local instance.                                                          |
| `load-environment.js`         | N/A                          | Shared helper for loading `.env`, the staging keys of `.env.staging` (`loadStagingEnv()`) and Angular environments.           |

### Data Workflows

| Script               | Command                      | Description                                                                   |
| :------------------- | :--------------------------- | :---------------------------------------------------------------------------- |
| `seed-local.js`      | `yarn eco-store:pb:seed`     | **Clone Staging**: Pulls real records and files from Staging to Local.        |
| `seed.ts`            | `yarn eco-store:pb:seed-gen` | **Generate Dummy**: Generates fake history (cycles/orders) for local testing. |
| `push-to-staging.ts` | `yarn eco-store:pb:push-gen` | Pushes local data and files to the Staging environment.                       |

`POCKETBASE_ENV=<development|staging> yarn eco-store:pb:backfill-users` (`backfill-user-defaults.js`) gives the users from before `new_user_defaults.pb.js`
what that hook sets. It lists the changes, and makes them only with `--write`; a trial with no end date gets 30 days from that run.
Run it on the local instance too: `yarn eco-store:pb:push-gen` copies the local users over the staging ones.

> [!NOTE]
> Scripts using `.ts` extensions (like `seed-gen` and `push-gen`) are executed using the native
> `node --experimental-strip-types` flag (available in Node 22+). This provides better
> performance and compatibility than the previous `ts-node/esm` loader.

### Credentials

`apps/eco-store/.env` holds the local ones (`POCKETBASE_DEV_ADMIN_*`); the pre-commit reads it when a commit stages eco code.
The staging URL and admin credentials (`POCKETBASE_STAGING_*`) live in `apps/eco-store/.env.staging`, ignored by git and not linked into worktrees.
Only the scripts that talk to staging read it, through `loadStagingEnv()`, which takes only those keys; a variable already set wins over both files (META-56).
The pre-commit's export targets `development` and never opens it.

Claude Code may not read `.env.staging`. A script that needs staging (`pb:seed`, the file pull of `pb:import`, `pb:push-gen`,
and `pb:sync` or `pb:export` with `POCKETBASE_ENV=staging`) runs from your own terminal, in the main checkout, which holds the file;
inside Claude Code's sandbox it finds no staging keys and says so.

---

## PocketBase Hooks & Cron Jobs

Server-side logic is implemented as standard PocketBase JavaScript hooks.

ESLint does not read `pocketbase/`; `yarn pb-hooks:check` (META-64, `tools/scripts/check-pb-hooks.cjs`) reads every `pb_hooks/*.pb.js` instead,
in the pre-commit on the staged hooks and in CI. It fails on:

- a top-level identifier read inside a handler: PocketBase's own engine runs each handler in a context of its own, so a helper declared at the top of the file
  is undefined there (PRV-04d, BUG-018). PocketOne does define it; the rule stays, so that the hooks work on both. Declare it inside the handler; a top-level function passed as the handler itself is fine;
- an `on*` handler with a path that ends without `e.next()` or a thrown error;
- a `catch` whose only calls go to `console`: log with `e.app.logger()` (`$app.logger()` in a cron), which the dashboard keeps. A `catch` that holds only a comment is allowed.

An exception takes `// pb-hooks:check allow <rule>: <reason>` on the line before.

### Hooks

- **[on_create_order.pb.js](./pocketbase/pb_hooks/on_create_order.pb.js)**: Handles order cycle linking, duplicate prevention, cart cleanup, and the NOT-01 confirmation email.
- **[on_password_reset.pb.js](./pocketbase/pb_hooks/on_password_reset.pb.js)**: Localized password-reset email, PRV-03 (overrides the native mailer).
  One file for both frontends: the link opens the admin panel (`eco-admin`) when the request came from the panel's origin and the account is an administrator's,
  and the storefront of the user's cooperative otherwise.
- **[on_email_change.pb.js](./pocketbase/pb_hooks/on_email_change.pb.js)**: Localized email-change confirmation email pointing at the app's `/confirmar-correu` page, PRV-02b (overrides the native mailer).
- **[single_default_address.pb.js](./pocketbase/pb_hooks/single_default_address.pb.js)**: Ensures unique default user addresses (PRV-04c).
- **[normalize_user_name.pb.js](./pocketbase/pb_hooks/normalize_user_name.pb.js)**: Normalizes user names for search.
- **[new_user_defaults.pb.js](./pocketbase/pb_hooks/new_user_defaults.pb.js)**: On create and on every update, shows a member's email to whoever may read the member, so that an administrator can search by it (B-11).
  An administrator's own email stays hidden, a promoted member's included. It also ends a new trial 30 days after the account's creation, unless it comes with a date (B-15).
  Users from before the hook get the same from `yarn eco-store:pb:backfill-users`.
- **[validate_fiscal_profile.pb.js](./pocketbase/pb_hooks/validate_fiscal_profile.pb.js)**: NIF/NIE/CIF checksum on `user_fiscal_profiles` create and update (PRV-04d).
- **[tenant_requests.pb.js](./pocketbase/pb_hooks/tenant_requests.pb.js)**: The fields of `tenant_requests` that the server owns (B-35).
  On create, the email trimmed and in lower case, status `PENDING` and the link to the member account with that email; on update, `processedAt` and `repliedAt`.
  It hides the link from everyone but the cooperative's tenant admins. Contract: eco-admin `REQUIREMENTS.md` §5.6.
- **[on_request_reply.pb.js](./pocketbase/pb_hooks/on_request_reply.pb.js)**: Mails the reply an administrator writes on a `tenant_requests` row to whoever filed the request (NOT-07).
  The mail goes out before the row is written: when the SMTP server does not accept it, the write is refused (503) and the request stays as it was, so a stored `reply` is a reply that was mailed.
  An account deletion or an exit linked to an account goes to the account's current address; a signup or a message, to the address it was sent with.
  A new planned date written alone on a pending account deletion is mailed as a short notice. `From` is the instance's sender under the cooperative's name, and `Reply-To` is `tenants.email`.
  Any update sends, an edit of `reply` or `plannedExecutionAt` in the Dashboard included; a record created with a reply sends nothing.
  It refuses a reply with SMTP off on the instance (503) and inside a Batch API request or a transaction (400): a mail cannot be rolled back.
  A dismissed account deletion needs its reason as a new reply (400), unless its address is masked.
  While a mail is on its way, any other write on that request outside a transaction gets 409, and a cooperative sends at most 30 of these mails an hour (429).
  A restart interrupts a send in progress, a deploy of `pb_hooks` included: the log keeps `NOT-07 sending` without its `NOT-07 mail sent`, and the mail may have gone.
  `From` carries the cooperative's name without the characters RFC 5322 reserves: PocketBase does not quote it, and a comma would add a second sender.
  Code that saves the same record object twice must read it again first, or the hook takes the second save for a conflict (404). Contract: eco-admin `REQUIREMENTS.md` §5.6.
- **[member_allowlist.pb.js](./pocketbase/pb_hooks/member_allowlist.pb.js)**: Stores the email of a `member_allowlist` row trimmed and in lower case (B-36).
  It stamps `revokedAt` each time `revoked` turns true and keeps it on restore. Contract: eco-admin `REQUIREMENTS.md` §5.7.

The password-reset and email-change hooks localize via the optional `users.language` field (`ca|es|en`, fallback `ca`),
which the eco-store app keeps in sync with the `eco-lang` preference on login and on language switch.
`on_request_reply.pb.js` reads `tenant_requests.language` instead, since a request can come from someone with no account.
With none it writes in Catalan when the cooperative offers it, and in the cooperative's first language otherwise.
Its dates are days in the cooperative's time zone (`tenants.timezone`, else `Europe/Madrid`), read with Go's time zones: the hooks' JavaScript engine has no `Intl`.

> [!NOTE]
> Hooks build email **content**; the SMTP **transport** is configured separately in `Settings → Mail`.
> That transport is Mailtrap — **Email Sandbox** in local dev (captured), **Email Sending** in staging (real delivery via verified `plastikaweb.com`).
> See **[MAILTRAP.md](./MAILTRAP.md)** for the full email + SMTP setup.

### Cron Jobs

- **[cycle_cron.pb.js](./pocketbase/pb_hooks/cycle_cron.pb.js)**: Initializes weekly order cycles and manages status transitions.
- **`tenant_requests_purge`** in [tenant_requests.pb.js](./pocketbase/pb_hooks/tenant_requests.pb.js): Deletes the `CONTACT` messages dismissed without a reply more than 12 months ago (AQ-12), daily at 03:30 UTC.

A superuser can run a job at once from the Dashboard (Settings → Crons) or with `POST /api/crons/<job id>`. The call returns before the job ends.

---

## Instance settings

`pb_schema.json` carries the collections only, and the staging workflow deploys that file and `pb_hooks/`. The settings of an instance (Dashboard → Settings) are set by hand on each one:

| Setting     | Local                  | Staging and production      | Why                                                                       |
| ----------- | ---------------------- | --------------------------- | ------------------------------------------------------------------------- |
| Mail (SMTP) | Mailtrap Email Sandbox | Mailtrap Email Sending      | [MAILTRAP.md](./MAILTRAP.md)                                              |
| Rate limits | Off                    | On since 2026-12-04         | The public create of `tenant_requests` (eco-admin `REQUIREMENTS.md` §5.6) |
| Batch API   | Off                    | On when eco-admin 1.6 ships | One transaction for «Anul·la la comanda i executa» (§5.6)                 |

Production has no instance of its own yet: `environment.ts` and `environment.staging.ts` both point to the staging instance on PocketHost.
A new instance needs every setting of this table by hand.

Mail is the one setting a write depends on: with SMTP off, or with a transport that refuses the message, `on_request_reply.pb.js` refuses every reply to a request (NOT-07).
With the Batch API on, a `reply` or a `plannedExecutionAt` still cannot go in a batch: that hook refuses both inside a transaction.

The rate-limit rule added for `tenant_requests`: label `tenant_requests:create`, audience `@guest`, 10 requests per 3,600 s.
Turning rate limits on also applies PocketBase's default rules (`*:auth` 2 per 3 s, `*:create` 20 per 5 s, `/api/batch` 3 per 1 s, `/api/` 300 per 10 s).
That is why the local instance keeps them off: sign-ins in development and in the e2e suites would be throttled.
`*:create` also throttles the eco-admin CSV import of the allowlist, one create per row (eco-admin `REQUIREMENTS.md` §5.7).
Before turning rate limits on behind a proxy, set the trusted client-IP header (Settings → «User IP proxy headers») and check the address PocketBase logs:
without it, every visitor shares the proxy's address and one bucket.
Staging sits behind Cloudflare: its header is `CF-Connecting-IP`, with «Use leftmost IP» off.
Checked on 2026-12-04: PocketBase logs the client's own address, and a forged `X-Forwarded-For` changes nothing.
Cloudflare refuses a request that sends its own `CF-Connecting-IP` (403), and the 11th guest create within the hour gets 429.
The limit counts each address apart, so a sender who rotates addresses gets past it: it slows a flood and does not replace the honeypot of the public forms.

---

## Safety Guidelines

- **🔴 HIGH RISK**: Changing field types or adding `required` fields to existing collections. Always add as optional first, populate data, then enforce.
- **🟡 MEDIUM RISK**: Adding unique indexes or stricter validation to collections with existing data.

`yarn eco-store:pb:isolation` checks the API rules and hooks of `pb_schema.json` and `pb_hooks/` on a throwaway instance ("Tenant isolation" above),
and `yarn eco-store:pb:scenarios` what they write and return ("Hook scenarios" above).
Both read the files, not the instance on `:8090`: export first.

---

## Common Scenarios

### Adding a New Optional Field

Add it as optional in the local UI, then follow [CLAUDE.md](./CLAUDE.md) "Schema workflow" from the export on.

### Populating Local Data from Staging

Run `yarn eco-store:pb:seed` to pull records and images from the staging environment to your local instance.

---

## Quick Reference

### Essential Commands

| Task                     | Command                                             | Description                                                     |
| :----------------------- | :-------------------------------------------------- | :-------------------------------------------------------------- |
| **Start Backend**        | `yarn eco-store:pocketbase:run`                     | Runs local PocketBase on port 8090.                             |
| **Export Schema & Data** | `yarn eco-store:pb:export`                          | Exports local schema, data, and files to the repo.              |
| **Sync Schema**          | `POCKETBASE_ENV=development yarn eco-store:pb:sync` | Pushes `pb_schema.json` to the instance `POCKETBASE_ENV` names. |
| **Clone Staging Data**   | `yarn eco-store:pb:seed`                            | Pulls real records and images from staging to local.            |
| **Generate Fake Data**   | `yarn eco-store:pb:seed-gen`                        | Generates dummy history for local testing.                      |
| **Push to Staging**      | `yarn eco-store:pb:push-gen`                        | Pushes local records and files to staging.                      |
| **Download Binary**      | `yarn eco-store:pb:download`                        | Installs the pinned PocketOne for your OS.                      |
| **Initial Populate**     | `yarn eco-store:pb:populate`                        | Sets up superuser, schema, and initial data.                    |
| **View Diff**            | `yarn eco-store:pb:diff`                            | Shows git diff for the schema file.                             |
| **Full Local Env**       | `yarn eco-store:local`                              | Starts PB + App + SCSS watcher.                                 |

---

**Last Updated**: 2026-12-27
**Maintainer**: Carlos Matheu (Plastikaweb)
