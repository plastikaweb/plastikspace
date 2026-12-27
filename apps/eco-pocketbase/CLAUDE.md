# CLAUDE.md — eco-pocketbase

Guidance for `apps/eco-pocketbase/`, the PocketBase backend that eco-store and eco-admin share, on top of the root `CLAUDE.md`.

> Before editing anything under `apps/eco-pocketbase/pocketbase/` (schema, hooks, migrations, API rules), invoke the `pocketbase-best-practices` skill. For collection-level work, consult the matching `rules-*` sub-rule (e.g. `rules-locked-vs-open` for new collections, `rules-cross-collection` for multi-tenant access).

The schema and the hooks are in `pocketbase/`, the scripts in `scripts/`; the `.env` files stay in `apps/eco-store/`. Each `pb_hooks/*.pb.js` loads on its own, with no single `main.pb.js`.

`yarn eco-store:local` first stops every PocketBase, another worktree's or session's included. To start only the backend: `yarn eco-store:pocketbase:run`.

`POCKETBASE.md` has the detail: the folder ("Key Components"), the scripts ("Script Reference"), the hooks ("PocketBase Hooks & Cron Jobs"), what each instance needs by hand ("Instance settings") and what is risky to change ("Safety Guidelines"). `MAILTRAP.md` covers email.

A commit here names its task ID, as in the storefront: `apps/eco-store/CLAUDE.md` "Referencing task identifiers".

## Schema workflow

```bash
# 1. Edit in Admin UI
open http://localhost:8090/_/   # superuser login required

# 2. Export to repo
yarn eco-store:pb:export

# 3. Review diff
yarn eco-store:pb:diff

# 4. Stage pb_schema.json with the eco code that needs it, and commit. A staged
#    pb_schema.json is kept as it is and the pre-commit does not export again, so
#    export after your last Admin UI edit. Left unstaged, it is exported and staged
#    only when the commit stages eco code (Markdown does not count). A schema-only
#    commit needs ALLOW_SCHEMA_ONLY=1 git commit ...
```

Every worktree shares the PocketBase on :8090, so an export can carry edits made for another branch: read the diff. What the pre-commit exports, and when: `POCKETBASE.md` "What the pre-commit exports".

A PR into develop that changes `pb_schema.json` without eco code (Markdown does not count), or that removes a collection or field, fails `.github/workflows/pb-schema-guard.yml` unless it has the `pb-schema` label. How the label and its record work: `POCKETBASE.md` "The pb-schema label".

Pushing to `develop` triggers `.github/workflows/pocketbase-schema.yml`, which syncs the schema and the hooks to staging (PocketHost).

After changing a rule, a hook or a collection, run `yarn eco-store:pb:isolation` and `yarn eco-store:pb:scenarios` (on the exported schema). A new collection, or a new relation to `tenants` or `users`, needs its entry in `tools/scripts/pb-tenant-isolation.policy.cjs`. What each suite checks: `POCKETBASE.md` "Backend Test Suites".

## Conventions

- **Collection names:** `snake_case` (e.g. `user_addresses`, `order_cycles`, `product_categories_stats`)
- **Field names:** `camelCase` (e.g. `membershipStatus`, `trialEndsAt`, `priceWithIva`, `normalizedName`)
- **`tenant` field on every multi-tenant collection** (relation to `tenants`); enforce in API rules
- **i18n fields are `JSON` type** with shape `{ ca: "...", es: "...", en: "..." }` — names, descriptions, closedReason, etc.
- **Items in carts/orders are stored as `JSON`**, not a separate collection (denormalized snapshot at order time)
- **`products.rating` and `reviewsCount` are denormalized** — updated by VAL-01 hook (to be built)

## Multi-tenant API rule pattern

For collections where data is tenant-scoped, the read/list rule is typically:

```
@request.auth.id != "" && tenant = @request.auth.tenant
```

For collections with membership gates (carts, orders), the target rule is:

```
user = @request.auth.id
  && tenant = @request.auth.tenant
  && (@request.auth.membershipStatus = "ACTIVE"
      || (@request.auth.membershipStatus = "TRIAL"
          && @request.auth.trialEndsAt > @now))
```

`carts.createRule` and `orders.createRule` both have it; read the rest of each rule in `apps/eco-pocketbase/pocketbase/pb_schema.json`. The membership part implements TRL-05 server-side; the frontend block (TRL-04) is for UX only.

The `membershipStatus` enum has exactly **4 values**: `TRIAL`, `ACTIVE`, `INACTIVE`, `SUSPENDED`. Trial expiry is gated by `trialEndsAt > @now`; status stays as `TRIAL` until manually converted.
