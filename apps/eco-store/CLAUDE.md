# CLAUDE.md — eco-store

Guidance for `apps/eco-store/` and `libs/eco-store/*`, on top of the root `CLAUDE.md`.

---

## Project at a glance

**Eco Store** is a multi-tenant SaaS e-commerce frontend for ecological consumer cooperatives. Each cooperative ("tenant") gets a branded storefront over a shared PocketBase backend. First production tenant: **Associació El Llevat**.

- **Public storefront only** here. Internal admin (Tenant Admin, Superadmin) is a separate app, `eco-admin` (`apps/eco-admin/`, described in the root `CLAUDE.md`).
- **Stack:** Angular 22, NgRx Signal Store, Angular Material 3, Tailwind CSS 4, ngx-translate, PocketBase (SQLite), run as the PocketOne release pinned in `apps/eco-pocketbase/scripts/pocketone-release.json`; staging runs on PocketHost.
- **User-facing copy is in Catalan by default.** Spanish translations co-exist; English is in schema but no production tenant uses it yet.
- **Accessibility target:** WCAG 2.2 Level AA. The open points of the META-39 audit are in root `TASKS.md`.

---

## Source-of-truth documents

When working here, these are authoritative — consult them before assuming:

- **PRD v1.8**, the master for functional requirements: `/Volumes/Feina/Projects-modeling/eco/eco-store/ecostoreprdv1_8ca.pdf` (outside the repo, binary, slow-changing)
- **ClickUp**, for the state of the work: status, priority, order and blocks (list «Eco Store» `901521018763`, «Eco Shared» `1200240000011187`). No doc repeats any of it (META-06)
- **TASKS** (`apps/eco-store/TASKS.md`; `libs/eco/TASKS.md` for what both eco apps need): what each task specifies or found, per PRD ID, with its ClickUp ID. A task is written here first, and its ticket is created from its entry (META-89)
- **PocketBase** (`apps/eco-pocketbase/POCKETBASE.md`): schema, hooks, cron, scripts
- **Email and SMTP** (`apps/eco-pocketbase/MAILTRAP.md`): transactional email and the Mailtrap SMTP setup (dev, staging)
- **Loading strategies** (`apps/eco-store/LOADING_STRATEGIES.md`) and **SSR** (`apps/eco-store/SSR.md`)
- **Accessibility statement**: the published one (Feb 22, 2025) claims full WCAG 2.1 AA conformance, which the META-39 audit disproves. A draft of 2026-11-24, partially conformant with WCAG 2.2 AA, waits for the owner to publish it (kept outside the repo); its known limitations follow the open A11Y tasks

Read one task with `yarn task <ID>` (`tools/scripts/task.cjs`: task ID, ClickUp ID, or a row label with `--home`), never the whole TASKS.md. It prints the definition plus every other line that names the ID. Exit 2 means no definition was found. The status is in the ClickUp ticket.

After editing a task doc, run `yarn tasks:check`; the pre-commit runs it when a TASKS or REQUIREMENTS doc changes, and CI on every push. It fails on a task or requirement with neither a ticket nor `` `pending-ticket` ``, and on any state in a TASKS doc (status marks, a status or priority column, «Current focus», a changelog). Escape `|` in a cell as `\|`, even inside backticks.

### Referencing task identifiers

Every change in `apps/eco-store/` or `libs/eco-store/*` must reference its **PRD/TASKS ID** (`INI-01`, `BOT-05`, `TRL-03`, `BUG-NNN`, `META-NN`, `OPS-NN`, `TECH-NN`, `SEO-NN`, `MKT-research-NN`, etc.) — they open the names of the ClickUp tickets, and the entries of `apps/eco-store/TASKS.md` carry them.

This is **in addition to** the ClickUp `#<task>` ID the `commitizen-git-flow` skill extracts from the branch name. Both must appear where applicable:

- **Commit subject** — append the PRD ID to the description:
  `feat(eco-store): #86c9uq646 BOT-04 add dynamic add-to-cart button`
  (If a commit covers multiple TASKS IDs, comma-separate: `BOT-04, BOT-11`.)
- **Commit body** — when context helps, expand the PRD ID with one-line intent (e.g. `BOT-04: initial pill → [− N +] selector on first tap`).
- **Changelog fragment** (`changelog.d/`) — include the PRD ID in the bullet, before or alongside the ClickUp link, e.g. `Added dynamic add-to-cart button (BOT-04, [#86c9uq646](…))`.
- **PR titles & descriptions** — same rule.

If you can't find a matching ID in ClickUp or TASKS.md, **stop and ask** rather than inventing one. New cross-cutting work without a PRD section should be filed under the appropriate non-PRD family (`BUG-`, `META-`, `OPS-`, `TECH-`, `SEO-`, `MKT-research-`) — propose the ID before committing.

### Adding new tasks

A task starts as a ClickUp ticket, created via the ClickUp MCP. It gets a row in `apps/eco-store/TASKS.md` only when there is something to specify, and the row carries the ticket's ID: never `—` or `_pending_`. A new ID takes the next free number of its family among the ticket names and the docs.

Before creating the ClickUp task: inspect a same-family analog already in the board (e.g. another `BOT-` or `OPS-` task) to pick the right list, tags, and assignee defaults. Blocks are ClickUp dependencies, never text in a row.

### Committing changes to `TASKS.md` only

It is a planning doc, not a release artifact:

- It goes in its own commit, never with code (the pre-commit rejects the mix). The code commit carries the changelog fragment, which describes the work with its PRD and ClickUp IDs; the task-doc commit gets none.
- A grooming pass with no code (audits, ID corrections) is a `docs(eco-store):` commit in the next feature branch, or in a META-08 docs PR.
- Deleting an obsolete document (META-01) or a similar one-off cleanup is a deliverable: it gets a changelog fragment and a PR.

---

## Libraries and routes

Libraries live in `libs/eco-store/<domain>/<type>` behind `@plastik/eco-store/*` aliases (`yarn nx show projects` lists them); a new one comes from `yarn new-lib`. Cross-app code goes in `libs/shared/*` or `libs/core/*` and code shared with eco-admin in `libs/eco/*` (scope rules in `documentation/nx-architecture.md`, "Module boundaries"); nothing eco-store-specific goes there.

### App entry points

- `apps/eco-store/src/app/app.routes.ts` — top-level auth routes + the catch-all that loads the layout
- `apps/eco-store/src/app/app.config.ts` — providers: PocketBase, translate, view transitions, service worker, image loader, tenant init
- `libs/eco-store/core/layout/src/layout.routes.ts` — the in-shell route tree (`/cistella`, `/comandes`, `/botiga`, `/perfil`, etc.)

### Routes

`tools/feature-map.json` maps every page to its library, access, guards and specs (`yarn feature-map:find <words>`). There is no home (INI) yet: the `**` fallback redirects to `/botiga`. When you add INI, mount it at `''` in `layout.routes.ts` before the `'botiga'` block, and remove or repurpose the `**` redirect.

---

## PocketBase backend (shared with eco-admin)

Read `apps/eco-pocketbase/CLAUDE.md` before backend work, and for what the storefront takes from it: collection and field conventions, the API rules by tenant and membership, the `membershipStatus` values.

---

## Tenant resolution

Tenant identification happens **at app init**, before any route activates:

- `provideEcoStoreTenant` is registered in `app.config.ts`
- `ecoStoreTenantStore.getTenant()` is awaited inside `provideAppInitializer`
- Tenant is identified by the request host (subdomain / domain) — check `libs/eco-store/core/tenant` for the resolver
- All downstream services read `ecoStoreTenantStore.tenant()` and never re-fetch

**Implications when building features:**

- Don't gate on tenant inside components — by the time a component renders, the tenant is loaded
- For tenant-derived computed values (e.g. `storageKey: '${tenant.normalizedName}-cart-v1'`), use `computed()` on `tenantStore.tenant()`
- Tenant logo/branding is applied to the PWA manifest at init via `PwaManifestService.applyBranding()`

---

## Design system — "Organic and Kind"

The brand identity is the **Eco Vibrant** / **"Organic and Kind"** aesthetic, for the users and partners of local food cooperatives who browse proximity and ecological products, place orders and consult their history.

- **Personality**: nature, lightness, proximity: organic connection, kindness, approachability. Soft, natural and welcoming; no harsh "tech" look, no clinical minimalism.
- **Earthy elegance**: colours and spacing that feel natural, light and unforced.
- **Gentle interactions**: smooth, subtle animations and micro-interactions, never jarring.
- **Clear typographic hierarchy**: legible for a diverse user base; accessibility first, without losing the kind tone.
- **Proximity**: less friction, so ordering local food feels intuitive and neighbourly.

### Theming

- **Material 3** with CSS custom properties
- **OKLCH-derived palettes** (not HSL) for perceptual uniformity across light/dark
- Light + dark modes both fully supported via `MatThemeToggleComponent` in header
- **Manrope** for all text (display, headlines, body, labels), served by the app (`public/fonts`), as the icons are; the M3 type scale is in `libs/eco/styles/src/_eco_tokens.css`
- Tenant-customizable palette is on the roadmap (UI-03)

### Shape

- Cards: `border-radius: 1rem` (16px)
- Buttons & badges: `border-radius: 9999px` (pill)
- No sharp corners on primary UI

### Header pattern

Floating "pill" header (`mat-toolbar`) with backdrop blur (glassmorphism). The trial badge and store-window banner live inside it (see `libs/eco-store/core/layout/src/header/`).

### Reusable patterns

- **Dynamic add-to-cart button** (BOT-04): initial pill → `[− N +]` selector on first tap; reverts when qty = 0
- **Image placeholder** (BOT-11): always use the placeholder helper from `@plastik/eco-store/shared/utils` — never let `<img>` show the browser broken icon
- **Humanize unit** (BOT-12): `HumanizeUnitPipe` for "PESA 100G", "OCUPA 1,50L", "PREU PER UNITAT", etc.

### Tailwind layer pattern

SCSS uses `@layer base / @layer components / @layer utilities`. M3 colors come through as CSS custom properties (e.g. `bg-sys-tertiary-container`, `text-sys-on-tertiary-container`) — Tailwind 4's `@theme` directive bridges them. **Don't hardcode hex values** in component styles.

---

## State management patterns

### Cart store (`ecoStoreCartStore`)

How to build a new store, with an example for each convention: `documentation/signal-store.md`.

Key patterns:

- `withImmutableState` + `withEntities` + custom `withResetEntities` feature
- `withProps` for service injection
- Effects in `withHooks.onInit` orchestrate cart lifecycle: anonymous restore from localStorage, login → merge to PocketBase, logout → clear
- **localStorage key is tenant-scoped**: `${tenant.normalizedName}-cart-v1` (not a global key)
- Notifications use `StoreNotificationService` + `SharedConfirmDialogService` (custom dialog), **not raw `MatSnackBar`**
- SSR-safe (`isPlatformBrowser(_platformId)` checks before any localStorage access)

### Tenant store (`ecoStoreTenantStore`)

Resolved at app init via `provideAppInitializer`. Use it for:

- `tenant()` — full tenant record
- `loaded()` — boolean
- `storeStatus()` — `OPEN` / `CLOSED` / `CLOSED_MANUALLY`
- `getTenantDeliveryOptionCost(method, itemsTotal)` — delivery cost of an amount with VAT; the rule is `deliveryCost()` in the same library
- `getTenantDeliveryOptionSlotsDays(method, addressId)` — pickup slot resolution

### User profile store (`pocketBaseUserProfileStore`)

From `@plastik/auth/pocketbase/data-access`. Holds auth state + user record.

- `isAuthenticated()` signal
- `user()` — full record (when authenticated)
- `authRefresh()` — refresh JWT token; **call this after PATCH'ing the user record** so the in-memory state reflects changes (e.g. TRL-03 trial conversion)

---

## i18n specifics

- **Library:** `ngx-translate` with `ngx-translate-formatjs-compiler` for ICU MessageFormat
- **Translation files:** loaded via `/i18n/{lang}.json` HTTP loader
- **Available languages:** `ca`, `es`, `en` (only `ca` + `es` in production tenants today)
- **localStorage key:** `eco-lang`
- **Language switcher:** only renders if tenant has more than one active language (UI-02 — already implemented)
- **`LOCALE_ID` is hardcoded to `'ca'`** in `app.config.ts`. Only Catalan locale data is registered for Angular pipes. If you need ES/EN-formatted dates or currencies, register `localeEs` / `localeEn`.
- **All user-facing strings must be externalized** — no hardcoded copy in templates or TS files.

---

## Storage & client-side persistence

All in `localStorage`:

- `${tenant.normalizedName}-cart-v1`: the anonymous cart; cleared on login (after a successful merge) and on logout
- `eco-lang`: the language preference, kept across sessions
- the Material theme key: light, dark or system, kept across sessions
- the PocketBase auth token (JWT): managed by the SDK, 7-day expiry

Personal and payment data stay out of localStorage, which any script on the page can read. The cart is the only feature-level use of it.

---

## Testing

- **Accessibility:** the Playwright + axe suite in `apps/eco-a11y-e2e` (`yarn eco-a11y:e2e`), with PocketBase answered from fixtures. How it works and its known violations: `documentation/accessibility.md`.
- **Cart store** has a mock at `libs/eco-store/cart/data-access/src/eco-store-cart.store.mock.ts` — use this in feature tests.
- **Tenant store mocking:** provide a fake tenant in `TestBed` rather than waiting on real resolution.
- **Provide locale data in tests** that involve dates/currency, since `LOCALE_ID` is `ca` globally.

---

## Naming conventions specific to eco-store

- **Libraries:** names, paths and project names come from `yarn new-lib` (`tools/generators/new-lib/generator.cjs`); existing ones read `libs/eco-store/<domain>/<type>` and `eco-store-<domain>-<type>`
- **Component selectors:** `eco-<name>` for app-internal, `plastik-<name>` for shared libs
- **Path alias prefix:** `@plastik/eco-store/<domain>` (always; don't import via relative paths across libs)
- **Entity names:** `EcoStore<Thing>` (e.g. `EcoStoreCart`, `EcoStoreProduct`, `EcoStoreTenant`)

---

## Common gotchas

1. **`onSameUrlNavigation: 'reload'` is set in router config.** Re-runs guards/resolvers on identical URLs — convenient but can cause double-fetches if you also subscribe to `queryParams` inside a component. Prefer one pattern per route.
2. **`yarn eco-store:local` first stops every PocketBase** (`pkill -f 'pocketbase serve'`, another worktree's or session's included) and whatever holds port 4200, then starts 3 processes (PocketBase + Angular dev server + SCSS watcher). With a PocketBase already up, use `yarn eco-store:serve`. Stop all three when tearing down.
3. **PocketBase pre-commit export.** A commit that stages eco code exports the schema of the PocketBase on :8090, which every worktree shares, so `pb_schema.json` can come in with edits made for another branch (`apps/eco-pocketbase/POCKETBASE.md` "What the pre-commit exports"). If no PocketBase answers and the binary is missing, the hook fails: `yarn eco-store:pb:download`.
4. **Trial badge in header uses `lg:flex` (hidden on mobile by default).** If product wants trial visibility on mobile too, change in `header.component.html`.
5. **Cart merge uses `SharedConfirmDialogService`**, not `MatSnackBar`. Don't "fix" this back to snackbar unless product asks — the dialog allows a CTA to navigate to `/cistella`.

---

## When you're stuck

Read the PRD section and the task (`yarn task <ID>`), then its ClickUp ticket for status, priority and dependencies; look at a sibling feature in the same domain (`profile/addresses` for `profile/basic`), `documentation/signal-store.md` for Signal Store patterns, and `apps/eco-pocketbase/CLAUDE.md` for backend work. Then ask Carlos.
