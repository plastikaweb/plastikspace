# Eco Shared — TASKS

> **Specifications of the tasks that both eco-store and eco-admin need.**
>
> - Home `eco-shared` in `tools/scripts/task-homes.json`; ClickUp list «Eco Shared» `1200240000011187`.
> - Read one task with `yarn task <ID>`; check the docs with `yarn tasks:check`.
> - A task is written here first, and its ClickUp ticket is created from its entry (META-89). Its status, priority, order and blocks live only in ClickUp.

---

## How to use this document

- A task goes here when its change serves both eco apps. One app only: that app's `TASKS.md`. Workspace tooling: the root `TASKS.md`.
- Backend gaps that the eco-admin requirements define (the `B-NN` rows with no row here) stay in `apps/eco-admin/REQUIREMENTS.md` §5.3, which is their specification. `yarn task <ID>` finds a task wherever it is.
- One row per task, with its ClickUp ID, or `` `pending-ticket` `` until the ticket exists, and no state. The ID takes the next free number of its family across every home.
- Escape `|` inside cells as `\|`, even inside backticks, and never leave a blank line between table rows.

## Tasks

### Bugs

| ID | Description | MoSCoW | ClickUp | Notes |
| --- | --- | --- | --- | --- |
| **BUG-010** | `orders.tax` capped at 100 — blocks large orders | — | `123kjkdp1wa` | `orders.tax` was declared `{min: 0, max: 100}` but stores a currency **amount**, not a rate → checkout was rejected with a 400 once cart VAT exceeded 100 € (~476 € subtotal at 21%). `pb_schema.json` has it with no `max` and `min: 0`. See spec below |
| **BUG-011** | `tenant_addresses.zip` pattern has literal slashes — valid zips rejected | MUST | `123kjkdp22w` | `pb_schema.json:2466` stores `/^(0[1-9]\|[1-4]\d\|5[0-2])\d{3}$/`; PocketBase patterns are bare regex, so the slashes are matched literally and every real zip fails. The other two copies of this province-aware pattern (`user_addresses` l. 2030, `user_fiscal_profiles` l. 3211) are stored without slashes and work. Fix: drop the slashes. **Blocks** ACFG-08 (eco-admin TASKS 4.5); the tenant-isolation suite lifts the pattern in its `WORKAROUNDS`, so the SEC-10 pin test does not wait on it. B-10, BUG-011 and SEC-10 all touch `tenant_addresses`: read together |
| **BUG-012** | `x-bypass-hooks` guard is inert in `normalize_user_name` / `on_create_order` — fix with a superuser gate | SHOULD | `123kjkdp22x` | Both hooks read `e.httpContext` (`normalize_user_name.pb.js:5`, `:29`; `on_create_order.pb.js:8`), which does not exist, so the header is silently ignored. Fix: read `e.requestEvent.request` and honour the header only when `e.requestEvent.hasSuperuserAuth()`, as `validate_fiscal_profile.pb.js` does. A path-only fix opens order-total tampering: see the PRV-04d known follow-up below |
| **BUG-017** | `users.password`: maximum of 25 characters on the server | — | `123kjkdrguc` | Split off BUG-016 (owner, 2026-11-27): the schema has min 8 and no max, and both eco apps write and log in against `users`. Set it through the instance and export. Lands before PRV-05b `/registre` |
| **BUG-040** | Order cycles are stored one or two hours late: the local time of the cooperative is saved as UTC | — | `123kjkdug4e` | See spec below |
| **BUG-043** | An administrator who changes the password is told it failed, although it was saved | — | `123kjkdug4m` | See spec below |
| **BUG-050** | Two sign-ins at once in two tabs: decide which session stays, and cover it with a spec | — | `123kjkdug5z` | `libs/shared/auth/pocketbase/data-access`. The detail is only in the ticket until it is closed: this repository is public |

#### BUG-010 — `orders.tax` capped at 100

**Provenance.** First written 2026-08-15 as "BUG-008" in an unmerged worktree draft (eco-admin round-3 design audit, `apps/eco-admin/DESIGN-REVIEWS.md` § "Our own doc fixes", item 5); the ID was taken by the cart-sort bug in v0.48, so it is renumbered here. Line references re-verified against `develop` on 2026-10-31. **eco-store data-integrity bug — do not bundle with eco-admin design work.**

**The contradiction.** `orders.tax` is declared as a percentage-shaped field but every writer treats it as a currency amount:

| Where | Evidence |
| --- | --- |
| `pb_schema.json` → `orders.tax` | `{"type": "number", "min": 0, "max": 100}` — reads as "a percentage 0–100" |
| `pb_schema.json` → `carts.tax` | `{"type": "number", "min": null, "max": null}` — same quantity, **no cap** |
| `eco-store-cart.store.ts:174` | `const tax = totalWithIva - subtotal;` → euros |
| `eco-store-cart.store.ts:475` | `tax: totalIva - subtotal` (merge path) → euros |
| `eco-store-cart.store.ts:646` | `toOrder()` sends `tax: store.tax()` into `orders` |
| `pb_hooks/on_create_order.pb.js:145,148` | `lineTax = lineTotal - lineSubtotal`; `totalTax += lineTax` → euros |
| `pb_hooks/on_create_order.pb.js:180` | `order.set("tax", totalTax)` then `e.next()` → **PocketBase validates the euro amount** |
| `pb_hooks/on_create_order.pb.js:491` | Confirmation email renders `${tax} €` |

The percentage rate is stored elsewhere and is a **fraction, not a percent**: `products.iva` (unbounded) → `taxRate: cartItem.product.iva` (`order.ts:161`), rendered as `iva: (item.taxRate ?? 0.1) * 100` (`eco-store-orders-detail.component.ts:129`). Nothing in the codebase ever wants a 0–100 value in `orders.tax`.

**Impact — hard checkout failure, not silent corruption.** `on_create_order.pb.js` is an `onRecordCreateRequest` hook: it recomputes totals from DB prices, sets `tax`, then calls `e.next()`, which runs field validation before persisting. Once cart VAT crosses 100 €, the create is rejected and the member sees a generic error toast with no stated cause. Server-side recomputation means the client cannot work around it.

Subtotal at which the cap bites, by blended rate:

| Blended VAT | Subtotal that produces 100 € tax |
| ----------- | -------------------------------- |
| 21%         | ~476 €                           |
| 10%         | 1.000 €                          |
| 4%          | 2.500 €                          |

Spanish food is mostly 4% / 10%, so the ceiling is high — but a cooperative bulk order with meaningful 21% content (non-food, drinks, cleaning) reaches it.

**What was checked** (2026-12-27, on a throwaway PocketBase with the hooks of the repo). An order with 210 € of VAT was **rejected, not clamped**: `400 {"data":{"tax":{"code":"validation_max_number_constraint","message":"Must be less than 100.000000."}}}`. With no `max`, the same order is stored with `subtotal` 1000, `tax` 210 and `total` 1210. The BUG-010 scenario of `yarn eco-store:pb:scenarios` holds it.

**The fix** is in the schema alone: `orders.tax` loses its `max` and keeps `min: 0`. `carts.tax` has no limits and is not part of this bug.

**Not checked:** whether staging refused an order for this. It needs a superuser read of `orders` sorted by `-tax`, and the request logs.

#### BUG-040 — Order cycles are stored one or two hours late

ClickUp `123kjkdug4e`. The weekly cron (`apps/eco-pocketbase/pocketbase/pb_hooks/cycle_cron.pb.js`) saves the opening and closing times of a cooperative as if they were UTC: in Europe/Madrid, one hour late in winter and two in summer. The watcher moves a cycle from `OPEN` to `PROCESSING` that much after the real close, and a close at 23:59 falls on the next day. `startsAt` is wrong too; nothing opens a cycle at that time yet, but B-22 plans to. The storefront is not affected: it works from `tenants.logisticsConfig`.

**Cause.** The JavaScript engine of the hooks has no `Intl`. `getNowInTimezone()` falls back to the server's time, and the `toLocaleString` with a `timeZone` at the end of `getNextDayOfWeek()` does not convert the zone. It does not show on a machine set to Madrid time.

**Evidence (2026-12-25).** Server in UTC, window from Monday 08:00 to Thursday 23:59, same on PocketBase 0.36.7 and PocketOne v0.0.1-alpha.17: `startsAt` is stored as `2026-12-28 08:00:00Z` (Monday 09:00 in Madrid) and `endsAt` as `2026-12-31 23:59:00Z` (Friday 00:59). The cycles stored on staging were not looked at.

**In scope.**

- Compute both dates in `tenants.timezone` (else Europe/Madrid) with Go's time zones, as `on_request_reply.pb.js` does with `new Timezone(name)`, its check for a zone that does not load included.
- A skipped week: the cron runs on Sunday at 23:59 server time, already Monday in Madrid, so a window that opens on Monday would jump seven days ahead.
- The week number: `getWeekNumber()` and the year of the code read the date in the server's zone, so a cycle that opens on Monday at 00:30 in Madrid would get the previous week's code.
- Decide what to do with the cycles already stored: correct the open ones or let them end.
- `on_create_order.pb.js` uses `Intl` in the same way for the day shown in the mail: fix it here or say why not.

**Out of scope.** Opening a cycle at `startsAt` and the other states (B-22), and the unique index on the cycle code (B-23).

**Done when**

- With the server in UTC, that window is stored as 07:00Z and 22:59Z in winter, and as 06:00Z and 21:59Z in summer; the result is the same with the server in Madrid time.
- A week with a clock change gives the right times on both sides, and two cooperatives in different zones each get their own.
- The Sunday run creates the cycle of the week that starts, never the one after it.
- A scenario in `tools/scripts/pb-hook-scenarios.cjs` covers it; there is none for cycles today.

#### BUG-043 — An administrator who changes the password is told it failed, although it was saved

ClickUp `123kjkdug4m`. A user whose role is not `PARTNER` changes the password in eco-store. It is saved, but the app says that the change failed, and the next request closes the session, because the change revoked its token. Found on 2026-12-25 in the audit of BUG-039; read from the code, not reproduced yet.

- **Cause:** `changePassword()` in `pocketbase-auth.service.ts` (`libs/shared/auth/pocketbase/data-access`) updates the password and then signs in with it. `users` has a second factor for `role != 'PARTNER'`, so that sign-in answers 401 with an `mfaId`, and `pocketbase-user-profile.store.ts` takes any rejection as a failed change.
- **In scope:** tell apart «the password was not saved» from «it was saved and the sign-in needs a second factor»; in the second case, say that it has changed and lead to the sign-in, or ask for the code. eco-admin has no such screen today: the fix goes in the shared store.
- **Done when** it was reproduced first with an administrator on a local or throwaway server; that administrator reads that the password was changed and can sign in with the new one; a wrong current password still shows its own message; a partner keeps the session, as today; and unit tests cover the 401 with `mfaId` after the update.

### Security and tenant isolation

| ID | Description | MoSCoW | ClickUp | Notes |
| --- | --- | --- | --- | --- |
| **SEC-09** | `orders` rules (2026-10-31 audit): a member could create a `PAID` order or one for another tenant, and could edit their own `PENDING` orders. In `pb_schema.json`, `orders.createRule` ends with `&& tenant = @request.auth.tenant && @request.body.status = "PENDING" && @request.body.paymentStatus = "UNPAID"`, and `orders.updateRule` has no branch for the member. The tenant-isolation suite holds both. Covers eco-admin B-01 (REQUIREMENTS §5.3); touches B-33 | MUST | `123kjkdp22u` |  |
| **SEC-10** | Pin ownership and platform fields on update rules (2026-10-31 audit): without them a member can move a record to another user or tenant. Add `@request.body.<field>:changed = false` on the non-`GLOBAL_ADMIN` branches for `user_addresses.user`, `user_fiscal_profiles.user`, `carts.user`, `carts.tenant`, `products.tenant`, `product_categories.tenant`, `tags.client`, `tenant_addresses.tenant`, `orders.tenant`, `orders.user` and `tenants.active` (ATNT-03). The tenant-isolation suite tests the `tenant_addresses` pin without BUG-011: its `WORKAROUNDS` lift the zip pattern. Refs B-07, ATNT-03, ACFG-01/02. Branch `fix/eco-store-ownership-pins` | SHOULD | `123kjkdp22v` |  |
| **SEC-11** | Membership check of the cycle in the rules of `orders` and `carts`, and a unique index on `tenants.normalizedName` | — | `123kjkduf28` | Follows SEC-10. The detail is only in the ticket until the fix is deployed: this repository is public |
| **B-07** | GA narrowing pass (rules) + sync eco-store PRV-05b/PRV-08 spec text | MUST | `123kjkdp4mu` | eco-admin AP-5 5.1, 1d. REQUIREMENTS §5.3; coordinated schema PR |
| **B-08** | `users` GA exception (`TENANT_ADMIN`-only management) | MUST | `123kjkdp4mv` | eco-admin AP-5 5.2, 0.5d. AQ-09 |
| **B-02 · B-03** | Per-tenant `normalizedName` index (B-02) · cross-tenant read analysis (B-03) | MUST | `123kjkdp4n0` | eco-admin AP-5 5.7. B-03 is analysis first (storefront impact) |

### Orders and notifications

| ID | Description | MoSCoW | ClickUp | Notes |
| --- | --- | --- | --- | --- |
| **PST-04** | Order status transition on `order_cycles` window change (backend hook). Its «locked» status is `EXPIRED`, so it also writes the state of eco-admin B-21 | SHOULD | `86c9uq9nw` |  |
| **NOT-02** | Order status change email | MUST | `86c9uq9m7` |  |
| **NOT-03** | Restock notification | SHOULD | `123kjkdrgud` |  |
| **NOT-04** | Cycle opened email | SHOULD | `86c9uq9md` |  |
| **NOT-05** | Cycle closing reminder | SHOULD | `86c9uq9mu` |  |
| **NOT-07** | Request reply email (`on_request_reply.pb.js`) | MUST | `123kjkdrgtu` | Not in the PRD: the one hook eco-admin v1 needs. Contract in eco-admin `REQUIREMENTS.md` §5.6 (AREQ-07, AREQ-09). The reply to a request is no optional notification, so PRV-09 does not apply to it |
| **NOT-08** | Reply mail: no second planned-date line when the reply already states it | COULD | `123kjkdrqae` | Not in the PRD. The eco-admin reply dialog writes the planned day into the reply (AREQ-07) and `on_request_reply.pb.js` adds it again in a line of its own, so the default acknowledgment states the date twice in consecutive lines (seen in Mailtrap, 2026-12-06). Leave the hook's line out when the reply holds the same date written the same way, in the HTML and the plain-text part; the line about the date it replaces stays. The eco-admin hints that say the mail states the date apart (`requests.reply.dateHint`, `requests.reply.dayNotInText`) and AREQ-07 change with it |
| **EST-06** | Per-order statistics calculation | SHOULD | `86c9uq9wy` | likely a hook |
| **B-39** | Hook that sends the invitation mail of a tenant administrator | — | `123kjkdrgub` | AQ-09 residual (eco-admin `REQUIREMENTS.md` §9), B-08 family. Hooks run on the shared instance |

### Accessibility (WCAG 2.2 AA)

- **A11Y-013** — Localize skip-link announcer: component already ships in eco-store and eco-admin `app.component` + llecoop `cms-layout`, but the `LiveAnnouncer` message is hardcoded Catalan (`'Has navegat al contingut principal'`) — wrong for es/en users. Translate keys ca/es/en; **no** second instance in `layout.component` (that part of Jules #1206 rejected). Harvest ref **promoted #1206 → #1435** (round 11: same i18n kernel on the current base); dupes #1206/#1365 closed. Fold in the visible link text too: it is hardcoded (`skip-link.html:8`) although `common.a11y.skipToContent` already exists. llecoop defines both keys in its own `ca.json`, so this does not wait for BUG-014. Not tried with a screen reader (merged in #1725) [COULD · ClickUp `86cajqptn`]
- **A11Y-015** — Selection menus expose active state only visually: `mat-theme-toggle.component.html:11`, `sort-selector.component.html:29-31`, `language-switcher.component.html:12` are single-select `mat-menu-item` lists whose active option is conveyed by classes only (`font-bold`/`opacity`/check icon) — no `aria-current`/`aria-checked` (WCAG 1.3.1 + 4.1.2). Fix all three with `[attr.aria-current]` or `role="menuitemradio"` + `aria-checked` (document the choice); `track theme.id` while there. Harvest ref Jules #1330 (only draft covering all three); round-10 dupes #1320/#1322/#1340 closed; round-11 dupes #1368/#1378/#1394/#1419/#1426/#1440/#1458/#1462/#1480/#1496/#1503 closed. **Prefer `role="menuitemradio"` + `[attr.aria-checked]`** (as #1496/#1503 do — `MatMenuItem` takes a `role` input). Drop the deprecated `provideNoopAnimations()` from #1330's specs. ⚠️ the theme toggle renders raw keys in llecoop until BUG-014. Not tried with a screen reader (merged in #1721). **Found and not fixed:** choosing a sort option drops the focus to the page body [SHOULD · ClickUp `123kjkdgyje`]
- **A11Y-034** — Sort menu: choosing an option drops the focus to the page body (WCAG 2.4.3). Found while porting A11Y-015, confirmed on 2026-12-24. [ClickUp `123kjkduf2a`]
  - **`/botiga`:** `eco-store-products-feature.component.ts` makes the whole page `inert` while the list loads, and an inert element cannot keep the focus. `eco-store-orders-list.component.ts` has the same binding.
  - **`/comandes`, 1280 px:** the focus jumps to the «Producte» search field: `eco-store-orders-list.component.html` passes `[autoFocus]="!ordersStore.isLoading()"`, and the shared form focuses its first field every time that turns true.
  - **Fix:** the controls that start a load (sort, paginator, filters) stay outside the inert part; the search field takes the focus on the first load at most; the focus returns to the visible trigger after a choice.
  - **Done when** choosing a sort option with the keyboard leaves the focus on the trigger at 320 and 1280 px, in `/botiga` and `/comandes`; the buttons of the paginator keep it too (not measured: the test data has one page); and a spec checks it with a delayed PocketBase answer.
- **A11Y-040** — Notifications: screen readers get the translation key, and each message is announced more than once (WCAG 4.1.3, AA). One press of «Afegir» wrote `cart.productAdded` in the assertive region of `LiveAnnouncer` and changed the text four times in each of the two regions of the toast (Chrome, 2026-12-24; no real screen reader was used). [ClickUp `123kjkduffd`]
  - **Where:** `store-notification.service.ts` (`libs/shared/notification/data-access`) announces the raw message without its parameters; the hot-toast component puts `role="alert" aria-live="polite"` inside a toast that already is `role="status"`. The cart store, the shared profile store and the page that confirms an email change send keys; llecoop sends finished sentences.
  - **Fix:** each message is announced once, translated and with its parameters. Dropping the `LiveAnnouncer` call and leaving one region in the toast looks like the smallest change; check first what the apps that use the snackbar need.
  - **Done when** adding a product announces «<product> - afegit» once and no live region ever holds a key; an error interrupts (assertive) and a success waits (polite); the other apps still announce their messages; and a test in `apps/eco-a11y-e2e` reads the live regions after adding a product.
- **A11Y-041** — Page changes: move the focus to the heading of the new page, with one `h1` per eco-store page. After a navigation nothing tells a screen reader user that the page changed: the focus stays on the link, or falls to the page body when the link is gone (WCAG 2.4.3, A). eco-store has no `h1` on the five pages checked (2026-12-24), which `documentation/accessibility.md` asks for. [ClickUp `123kjkduffe`]
  - **Fix:** one shared piece for both layouts (`libs/eco-store/core/layout`, `libs/eco-admin/core/layout`) that focuses the `h1` of the new page (`tabindex="-1"`). It reacts only when the path changes, since sorting, paging and filtering navigate too, and skips the first load, so that the skip link stays the first stop. A heading inside an inert element cannot take the focus, so A11Y-034 goes first. Decide which wins on `/comandes`, whose search field takes the focus as the page loads.
  - **Not an option:** `focusReset` of the router, experimental in 22.3 and only with the browser's Navigation API, which no app here enables.
  - **Done when** opening a product, a category, the cart and an order with the keyboard leaves the focus on the `h1` at 320 and 1280 px, and the same for the sections of eco-admin; sorting, paging and filtering leave it where it was; and every eco-store page has exactly one `h1`, checked in `apps/eco-a11y-e2e`.
- **A11Y-042** — The page language does not follow the language switch (WCAG 3.1.1, A): `<html lang>` keeps the first language. eco-store has `lang="ca"` in `index.html` and no code changes it; eco-admin sets it once at start (`app.config.ts`). Dates and product names stay in the previous language until the page is opened again, because they are not computed from the current one. [ClickUp `123kjkdufky`]
  - **Fix:** set the attribute in `language-switcher.service.ts` (`libs/shared/translation`) and drop the line of the eco-admin config. On the server, eco-store renders it with the language of the request.
  - **Done when** switching the language changes `<html lang>` at once in both apps and a reload keeps it; dates and product names on the open page change with it; and a test in `apps/eco-a11y-e2e` switches the language and reads the attribute.
- **A11Y-045** — Accessibility suite: cover the screens it never opens. On 2026-12-26 `apps/eco-a11y-e2e` opened 9 of the 22 pages of eco-store, so a green run says nothing about the other 13. [ClickUp `123kjkdugmk`]
  - **eco-store, most important first:** orders (`/cistella/confirmacio`, `/cistella/pendent`, `/comandes`, `/comandes/:id`, `/comandes/nova/:id`; PR #1760 already opens `/cistella/pendent`: check what is left); profile (`/perfil/adreces`, `/perfil/adreces/nova`, `/perfil/adreces/:id`, `/perfil/access-i-seguretat`, `/perfil/dades-fiscals`, `/perfil/avatar`); the rest (`/botiga/:category`, `/confirmar-correu`).
  - **eco-admin:** `/recuperar-contrasenya`. The other sections get their test with the feature that fills them.
  - **How:** one test per screen, plus the states with controls of their own (a dialog, an error, an empty list), not one per variation of the records: each test runs three times (320 px light, 320 px dark, 1280 px). Records in `src/support/records.ts`; the orders need new ones. One PR per group.
  - **Done when** every screen above is audited in the three formats with no gap in the fixtures; each violation found is fixed, or listed in `known-violations.ts` with its own task; `documentation/accessibility.md` lists the new screens; and the time of the suite before and after is in the PR. Expect A11Y-036, and BUG-041 (`/cistella/confirmacio` never opens when the address is typed).

### Shared libraries, tech debt and tooling

| ID | Description | MoSCoW | ClickUp | Notes |
| --- | --- | --- | --- | --- |
| **AREF-02** | Breadcrumbs → `libs/shared/breadcrumbs/ui` | SHOULD | `123kjkdp4kp` | eco-admin AP-0 0.4, 0.5d. eco-store-side PR. **Deferred to 0.7 (Carlos, 2026-11-11):** the frozen top bar (`Top bar.dc.html`, round 32) asks for `title / crumb`, so the shell is the first admin consumer and decides the shape the promoted component needs. Promote it with 0.7, not ahead of it. **Still deferred after 0.7 part 2 (2026-11-20):** the shell's top bar has no crumb yet; the first admin detail view is its first consumer |
| **AREF-07** | Utils promotion → `libs/eco/util` | MUST | `123kjkdp4md` | eco-admin AP-3 3.1, 0.5d. eco-store-side PR |
| **TECH-01** | Shared util to get string from `string \| LocalizedField` | SHOULD | `86c9uq9rf` |  |
| **TECH-26** | `eco-page-check` opens an eco page with mocked answers, without the local PocketBase: a mode for eco-store and eco-admin, signed in and out, that reuses `apps/eco-a11y-e2e/src/support/records.ts`. A request with no mocked answer fails and is listed. The real PocketBase stays for API rules and hooks. | — | `123kjkdug6w` |  |
| **TECH-27** | Eco type scale and breakpoints: about 47 lines with a hand-written font size, down to 9 px, and seven widths (479, 560, 599, 640 and 960 px, 24 and 60 rem). The owner decides the roles and the breakpoints first; then the cases move, and `yarn eco-conventions:check` gains `font-size-literal` and `width-condition`. | — | `123kjkdug6x` |  |

### Ops / Release

| ID | Description | MoSCoW | ClickUp | Notes |
| --- | --- | --- | --- | --- |
| **OPS-05** | Production PocketBase deploy: the instance plus schema and hooks | — | `123kjkdrgtv` | Split out of OPS-01, which is the eco-store front only (owner, 2026-11-11): the instance serves both eco apps. After B-28: no `GLOBAL_ADMIN` credential in production before it. Source: eco-admin `REQUIREMENTS.md` §5.2 |
| **OPS-06** | Align the local PocketBase with the PocketOne of staging | — | `123kjkdu72w` | See spec below |

#### OPS-06 — Align the local PocketBase with staging's PocketOne

ClickUp `123kjkdu72w`. A hook that works on :8090 should also work on staging. When the ticket was written, local ran PocketBase 0.36.7 and staging (`eco-botiga`, since 2026-12-19) PocketOne 0.0.1-dev+11fddcdf, which bundles PocketBase 0.43.3; PocketBase breaks compatibility between minors before 1.0, mostly in the hooks API. Since then META-71 made local, CI and cloud sessions run a pinned PocketOne (`apps/eco-pocketbase/scripts/pocketone-release.json`, 0.0.1-alpha.17 on 2026-12-30), so check first what is left of this scope.

- Read the PocketBase changelog from 0.36.7 to the bundled version for breaking changes in the JSVM (`pb_hooks`), the collection schema and the SDK the apps use.
- Back up the local `pb_data` before an upgrade, which migrates it with no way back. Every worktree shares the PocketBase on :8090, so warn other sessions.
- Export the schema and review the diff of `pb_schema.json`: a format-only diff goes in its own commit.
- Exercise each hook of `pb_hooks/`, cron jobs and record hooks, on the new version, and check that the JS SDK still fits the server.

Out of scope: production (OPS-05), which starts on the version this task settles.

**Done when** the findings of the changelog that touch this repo are listed here with what each one changed; the pin is the version staging runs and the docs that name it agree; `yarn eco-store:local` starts, `yarn eco-store:pb:export` gives a reviewed diff and `yarn eco-store:pb:isolation` passes; and every hook was exercised locally.
