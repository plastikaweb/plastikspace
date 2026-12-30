# Eco Store — TASKS

> **Specifications of the eco-store tasks.** A task is written here first, and its ClickUp ticket is created from its entry (META-89). Its status, priority, order and blocks live only in ClickUp: the «Eco Store» list (`901521018763`), and «Eco Shared» (`1200240000011187`) for work both eco apps need, whose tasks are specified in [`libs/eco/TASKS.md`](../../libs/eco/TASKS.md).
>
> Companion to:
>
> - **PRD v1.8** (the master) — lives at `/Volumes/Feina/Projects-modeling/eco/eco-store/ecostoreprdv1_8ca.pdf`
> - **`apps/eco-pocketbase/POCKETBASE.md`** — backend workflow & scripts
> - **`apps/eco-store/CLAUDE.md`** — app-specific guidance for AI agents

---

## How to use this document

- **One task per PRD ID** (`INI-01`, `BOT-05`, etc.). When a PRD ID is atomized (e.g. `PRV-02a/b/c`, `PRV-04a/b/c/d`), each sub-ID is its own task.
- **No state here**: no status mark, no list of what is next, no version history. `yarn tasks:check` fails on them, and on a task row with neither its ClickUp ID nor `` `pending-ticket` ``, the mark of a task whose ticket does not exist yet. Git keeps the history of this file.
- New non-PRD task families: `BUG-NNN` (bugs), `META-NN` (housekeeping), `OPS-NN` (release ops), `TECH-NN` (tech debt), `SEC-NN` (security), `SEO-NN`, `MKT-research-NN`.

### MoSCoW

The class the PRD gives a requirement (`MUST` · `SHOULD` · `COULD`); «—» where the PRD has none. It is not the priority, which is in ClickUp.

### Module prefixes

`INI` Home · `BOT` Catalog · `SRC` Search · `PRV` Auth/Profile · `TRL` Trial members · `PST` Post-order · `VAL` Reviews · `NOT` Notifications · `MKT` Marketing · `EST` Order history · `UI`/`LGL` UI & Legal · `HLP` AI/Messaging · `RCT` Recipes · `META`/`OPS`/`BUG`/`TECH`/`SEC`/`SEO` Cross-cutting

---

## 🗄 Schema changes (PocketBase)

Workflow: edit in Admin UI → `yarn eco-store:pb:export` → `yarn eco-store:pb:diff` → commit.

### By task

| Collection | Field / Change | Type | For task | Notes |
| --- | --- | --- | --- | --- |
| `users` | `notificationPrefs` | JSON | PRV-09 | ClickUp `86c9uq8md`. 6 boolean toggles (offers, restock, order status, cycle open/close, announcements, social) |
| `orders` | `billing` | JSON (nullable) | invoicing (TBD) | Fiscal tuple snapshot, written at invoice issuance. See PRV-04d spec |
| `tenants` | `heroTitle` | String (i18n JSON) | INI-01 |  |
| `tenants` | `heroSubtitle` | String (i18n JSON) | INI-01 |  |
| `tenants` | `heroImagePreset` | Select | INI-01 | `hort` \| `cistella` \| `mercat` \| `default` |
| `tenants` | `heroImageCustom` | File (Image) | INI-01 | Optional, overrides preset |
| `tenants` | `aboutUsText` | String (HTML, i18n JSON) | INI-06 |  |
| `tenants` | `howItWorksSteps` | JSON (nullable) | INI-03 | If null, derive from `logisticsConfig` |
| `products` | `isFeatured` | Boolean (default `false`) | INI-04 / MKT-03 |  |
| _new collection_ | `wishlists` | — | BOT-07 / BOT-13b | Per-user, per-tenant. Schema TBD (Q-14). ClickUp `86c9uq9hv` |
| _new collection_ | `stock_alerts` | — | BOT-13a / NOT-03 | Email + product subscription |
| _new collection_ | `reviews` | — | VAL-01 | Q-13 pending (collection vs JSON-on-products) |
| _new collection_ | `promo_codes` | — | MKT-02 | Tenant-scoped. ClickUp `86c9uq9vk` |
| `orders` | drop `PAID` from `status` values (+ migrate legacy rows) | Select values change | eco-admin AQ-07 | Dead value: no writer, frontend `ORDER_STATUSES` already excludes it. Check live data → migrate any legacy rows to `DELIVERED` + `paymentStatus=PAID` → drop |
| `orders` | `statusHistory` (or minimal `admin_audit` collection) | JSON (append on transition) | eco-admin B-20 | Per-transition time + author for the admin order timeline; pairs with AQ-03 |
| `users` | `emailVisibility` backfill + create-hook | Hook + data backfill | eco-admin B-11 | A filter by `email` skips the rows without `emailVisibility=true`; the member search of eco-admin needs it |
| `tenants` | `displayConfig` + `hiddenCategories` | JSON + relation list | eco-admin B-16 | `{showOutOfStockProducts, showEmptyCategories}` defaults TRUE; UI lives in eco-admin Botiga (ACFG-10) |
| `products` / `product_categories` | `hidden` | Boolean (default `false`) | eco-admin B-16 | Per-row hide behind the admin bulk/row «Amaga» actions |
| `product_categories_stats` | expose `totalProducts` + `inStockProducts`; stop filtering `inStock = TRUE` | View SQL change | eco-admin B-16 | Today the view silently hides no-stock categories from the storefront |
| `tags` | logical-tag linking field across language rows | Text/relation | eco-admin B-18 | One row per language today, nothing groups translations; gated on Q-06 (fixed vs free) |
| _new view_ | `member_stats` | View collection | eco-admin B-14 | Per-member orders count + last cycle for the Socis columns |
| `order_cycles` | index `idx_order_cycles_code` → UNIQUE (tenant, code) | Index change | eco-admin B-23 | **Live bug fuse:** the cron writes the same `WK33-2026` for every active tenant — the second active tenant breaks Sunday-night generation |
| `order_cycles` / `cycle_cron.pb.js` | DRAFT generation + open-at-`startsAt` + COMPLETED/CLOSED transitions | Hook changes | eco-admin B-22 | Cycles are born OPEN at Sunday 23:59 today; DRAFT/COMPLETED/CLOSED have no writer |
| `orders` / `on_create_order.pb.js` | server-side `orderNumber` (cycle code + per-cycle sequence) | Hook change | eco-admin B-24 | Today client-generated `TENANT-timestamp-random` (cart store); removes client-trust + gives delivery staff a readable code |
| `tenants` | `reopenAt` (nullable date) + watcher reopen branch | Field + hook change | eco-admin B-25 | Scheduled store reopen — today `closed` is a plain bool and nothing reopens it; cures «forgot to reopen» (skip-cycle warning only diagnoses it) |
| `tenants` | `accessModel` select (`MEMBERSHIP`/`OPEN`, default `MEMBERSHIP`) | New field + registration-flow implications | eco-admin B-26 | Invented by eco-admin REQUIREMENTS (ACFG-07) — define or drop; open tenants would skip the allowlist gate |
| `tenants` | «Onboarding» lifecycle state (derivation or field) | Decision + possible field | eco-admin B-27 | Three L2 chip states from two bools (`active`/`closed`) — the third has no source |
| `users`/`orders`/`carts`/`user_addresses`/`user_fiscal_profiles` | strip `GLOBAL_ADMIN` from list/view rules | API-rule change | eco-admin B-28 | **HIGH**: the §2.2 privacy boundary is unenforced — GA can read member PII incl. fiscal profiles today; keep GA on `tenants`/catalogs + the narrow B-08 users exception |
| `tenants` | birth defaults for minimal creation | Required-field + default changes | eco-admin B-29 | `languages ['ca']`, neutral `logisticsConfig`, phone/address un-required, **born `closed=true`** — unblocks the minimal onboarding wizard; pairs with B-27 (handover flips the state) |
| `languages` | open create/update to `GLOBAL_ADMIN` (`Active`/`order` management) | API-rule change | eco-admin AQ-02 | One line; add/remove stays engineering (B-30); no delete rule |
| `tenants.languages` ↔ `languages` | sync or relation decision | Schema decision | eco-admin B-30 | The select values `['ca','es','en']` are hardcoded and disconnected from the catalog; adding a language also needs translation files |

### Already in schema

| Collection | Field | Notes |
| --- | --- | --- |
| `tenants` | `shortName` | Present (text, max 12; PWA `short_name` — BUG-003) |
| `users` | `membershipStatus` | Present (4 valid values after META-02) |
| `users` | `trialEndsAt` | Present (nullable date); 30 days from creation for a new `TRIAL` (eco-admin B-15) |
| `users` | `role` | `PARTNER` / `GLOBAL_ADMIN` / `TENANT_ADMIN` |
| `tenants` | `logisticsConfig`, `languages`, `closed`, `closedReason` |  |
| `products` | `unitType`, `rating`, `reviewsCount` |  |
| `carts.createRule` + `orders.createRule` | API rule | TRL-05 enforced |
| `carts` | `isEditingOrder`, `activeOrderId` | PST-02 ready |
| `tenants` | `fiscalDataEnabled` | Boolean; gates the PRV-04d fiscal profile section + `canMatch` guard |
| _new collection_ | `user_fiscal_profiles` | `user` (relation, **unique**), `fiscalName`, `nif`, `address`, `city`, `zip`; NIF/NIE/CIF checksum enforced server-side by `validate_fiscal_profile.pb.js` |
| `users` create/update/manage/delete rules | API rule | PRV-05b-A + PRV-05b-B (2026-10-31) — create superuser-only (`null`); self/tenant-admin updates can't set `role`/`tenant` (`@request.body.X:isset = false`); tenant-admin manage/update/delete scoped to `role = "PARTNER"` |

### Hooks in `pb_hooks/`

| File | Purpose | Notes |
| --- | --- | --- |
| `cycle_cron.pb.js` | Weekly cycle init & status transitions |  |
| `normalize_user_name.pb.js` | Auto-normalize user names |  |
| `on_create_order.pb.js` | Cycle linking, dedup, cart cleanup, NOT-01 email |  |
| `on_password_reset.pb.js` | PRV-03 support |  |
| `single_default_address.pb.js` | Enforces single default on `user_addresses` | single `default` constraint |
| `validate_fiscal_profile.pb.js` | PRV-04d — NIF/NIE/CIF checksum on `user_fiscal_profiles` create/update |  |
| `tenant_requests.pb.js` | B-35 — the server-owned fields of `tenant_requests` (member link by email, hidden from all but tenant admins; `processedAt`, `repliedAt`) and the AQ-12 purge cron | eco-admin `REQUIREMENTS.md` §5.6 |
| `member_allowlist.pb.js` | B-36 — email trimmed and in lower case; `revokedAt` stamped on revoke, kept on restore | eco-admin `REQUIREMENTS.md` §5.7 |
| `on_request_reply.pb.js` | NOT-07 — mails the reply written on a `tenant_requests` row (or a new planned date alone on a pending account deletion) before the row is saved, and refuses the write when the mail is not accepted | eco-admin `REQUIREMENTS.md` §5.6 |

### Hooks by task

- **NOT-02** — Order status change email
- **NOT-03** — Stock replenishment notification
- **NOT-04** — Cycle opened email
- **NOT-05** — Cycle closing reminder (scheduled)
- **TRL-08** — Trial expiry reminder (scheduled)
- **VAL-01 hook** — Recompute `products.rating` / `reviewsCount` on review write (ClickUp `86c9uq9m0`)
- **PRV-08 hook** — `on_delete_user.pb.js`, built by B-37 (`123kjkdrgtn`): hard delete personal data + anonymize past orders (drop name/email, keep zip for stats) + the AQ-10 masking of `tenant_requests` and `member_allowlist`
- **PST-04 hook** — On `order_cycles.status` change, transition pending orders accordingly

---

## 🐛 Bugs & regressions

BUG-010, BUG-011, BUG-012, BUG-017, BUG-040, BUG-043 and BUG-050 are shared: [`libs/eco/TASKS.md`](../../libs/eco/TASKS.md).

| ID | Title | MoSCoW | ClickUp | Notes |
| --- | --- | --- | --- | --- |
| **BUG-001** | Cart merge on login (BOT-05) — verification | MUST | `86c9uq8k8` | Verified 2026-07-04 — 5/5 manual tests pass on local (anonymous merge, qty sum 2+1→3, stale-price dialog + badge, logout/login clean, `el-llevat-cart-v1` storage key) |
| **BUG-002** | Deep-link `/cistella/resum` redirects to `/botiga` | MUST | `86c9uq8kb` | Fixed — empty-cart guard no-ops during SSR; deep-links keep cart items |
| **BUG-003** | PWA manifest doesn't use tenant name as default | MUST | `86c9uq8kj` | Fixed — Android via decoupled name patch; iOS via per-tenant manifest + `apple-mobile-web-app-title` served by the SSR worker (`run_worker_first` + `HTMLRewriter`), client blob swap retired |
| **BUG-004** | Rationalize cart toasts on add/change/remove qty | SHOULD | `86c9uq92h` | Done 2026-06-24 — debounce removed; cart shares `cart:<id>` groupKey via TECH-10 (add/update/remove collapse to one toast). i18n `cart.productUpdated` added |
| **BUG-005** | Profile routes accessible without login | — | `86c9uq8jq` | Shared `ecoStoreAuthGuard` on `/perfil` (also reused for `/comandes`); preserves `returnUrl` |
| **BUG-006** | All hot-toasts invisible (popover container) | MUST | `86cajqnp1` | Fixed 2026-07-04 — hot-toast v6 mounts as native `popover="manual"` and its single `showPopover()` (afterNextRender) never lands under zoneless CD; `usePopover: false` in eco-store config |
| **BUG-007** | `passwordMatch` validator inert on reset-password | SHOULD | `86cajvh93` | Shared validator destructures `newPassword`/`confirmPassword` but PRV-03's form uses `password`/`confirmPassword` → match validation never fires; mismatch only surfaces as PocketBase error |
| **BUG-008** | user-order cart store sorts state array in place | SHOULD | `123kjkdgyjj` | `user-order-cart.store.ts:33` — `getOrderedCartItems: computed(() => cart().sort(…))` mutates the signal-store array in place (sort returns the same ref), and the reorder leaks into `persistCartData`'s localStorage write + `addItem`'s filter. Fix `[...cart()].sort(…)` + spec. Do NOT bundle the draft's `getCartTotalPrice` rounding change (display-only, can shift the shown cent). Harvest ref **promoted #1312 → #1348** (round 11: mutation fix + specs only, no rounding change; runner-up #1388). Round-11 dupes closed: #1312/#1388/#1401/#1404/#1411/#1456/#1526 (several re-bundle the rejected rounding change) |
| **BUG-009** | `imageKitLoader` appends transforms with `&` on query-less src | COULD | `123kjkdgyjk` | `image-kit-loader.util.ts:34` unconditionally emits `&${transform}` → `image.jpg&tr=…`, an invalid URL, whenever `src` has no query string. Latent: both NgOptimizedImage call sites appear to trip the loaderParams/width guards first — verifying reachability is step 1 (if `shared-img-container` truly never reaches URL building, the loader is inert there, a separate question). Found while rejecting #1315; implement fresh |
| **BUG-013** | `areObjectEntriesEqual` treats different keys as equal when the values are `undefined` | COULD | `123kjkdp4uy` | `libs/shared/util/objects/src/util-objects.ts:179` compares `prev[key] !== curr[key]` and the key counts, but never checks that `key` is an own key of `curr` → `areObjectEntriesEqual({ a: undefined }, { b: undefined })` is `true`. Consumers: `with-pocketbase-params.store.ts:138-140`, `pocketbase.features.ts:96`, `store-firebase-crud-feature.ts:486` (worst case: a reload skipped on a filter swap between two `undefined` keys — both mean "no filter", hence COULD). Fix: `hasOwnProperty` check on `curr` inside the loop + spec. Harvest ref Jules #1427 |
| **BUG-014** | llecoop translates only the shared table's control keys — every other shared `\| translate` renders raw keys | SHOULD | `123kjkdp4wy` | `apps/llecoop/src/app/app.config.ts:87-93` wires `TranslateHttpLoader` (`/i18n/`, lang/fallback `ca`), and `apps/llecoop/public/i18n/ca.json` holds only the four `common.*` keys of the shared table (A11Y-012) and the two of the skip link (A11Y-013) → every other `\| translate` inside llecoop returns the key. Visible on the cms-layout theme toggle (likely — not checked in a browser). **Blocks** the hardcoded-string → i18n-key moves in shared libs (A11Y-015/018) unless their keys go into that file: today those strings show in Catalan, after the move they would show as raw keys. Options: (a) add the remaining shared `common.*` keys to that `ca.json`; (b) drop ngx-translate from llecoop and pass labels via inputs. Step 1: confirm on staging. No Jules draft covers it |
| **BUG-015** | `phoneValidator` rejects `+34` / spaced numbers and non-Spanish mobiles | SHOULD | `123kjkdpxvy` | The shared `phoneValidator` (`libs/shared/form/util`) is `/^[6-9]\d{8}$/`; the schema has no pattern. Blocks `user_addresses.phone` (schema 9–14) and the basic-profile `users.phone` (schema unbounded, form required). Form `maxLength: 15` ≠ schema max 14 → strip spaces before persisting or move the schema max. Shared with llecoop (`validation: ['phone']`): cross-app pass. See the 2026-07-21 audit note below |
| **BUG-016** | Password fields truncate silently past 25; make 25 the one visible limit, server included | SHOULD | `123kjkdpxvz` | **Ruled 2026-11-20 (Carlos): 25 characters is the limit everywhere, forms and server**; raising it is out (NIST's 64 weighed and not taken). `input-password-with-visibility-type.component.html` binds `[maxLength]="props.maxLength \|\| 25"`, so the browser cuts a longer paste with no message. Fix: drop the `maxlength` attribute and keep the Formly `maxLength: 25` validator, so a longer value shows `common.form.error.maxLength`; set `users.password` max 25 through the instance and export (schema has min 8, no max). A password longer than 25 set outside the forms cannot log in and goes through `/recuperar-contrasenya`, which eco-admin also has since AP-0 0.7b; the admin login reads the same config. Lands before PRV-05b's `/registre`. llecoop: discontinued, out of scope |
| **BUG-019** | `/cistella` never finishes its server render when PocketBase does not answer | — | `123kjkdt84t` | See spec below |
| **BUG-020** | `/cistella/enviament` and `/cistella/confirmacio` never finish their server render | — | `123kjkdufay` | See spec below |
| **BUG-021** | Home delivery is stored as free: the order hook reads a delivery setting that no longer exists | — | `123kjkdufm2` | See spec below |
| **BUG-023** | Orders list in Spanish: error notifications and no dates | — | `123kjkdufm4` | See spec below |
| **BUG-024** | Shop address: a category opened directly lists every product, and an unknown query parameter empties the list | — | `123kjkdufm3` | See spec below |
| **BUG-025** | Order detail: the product links lead to `/botiga//` | — | `123kjkdufm5` | See spec below |
| **BUG-026** | Orders: wrong texts in the list, the paginator and the tab title | — | `123kjkdufm6` | See spec below |
| **BUG-027** | New address: the «default» checkbox starts half-selected | — | `123kjkdufm7` | See spec below |
| **BUG-028** | One order per cycle: the server check has been off since March | — | `123kjkdufnd` | See spec below |
| **BUG-029** | Delivery step: the method card shows a fixed cost as the limit for free delivery | — | `123kjkdufne` | See spec below |
| **BUG-030** | Checkout accepts a delivery method the cooperative does not offer | — | `123kjkdufnf` | See spec below |
| **BUG-031** | Confirm order: pressing Enter twice may place the order twice | — | `123kjkdufng` | See spec below |
| **BUG-032** | Cart: a change made while the previous save is on its way never reaches the account | — | `123kjkdufuj` | See spec below |
| **BUG-033** | Cart, first step: the summary always says store pickup, 0.00 € | — | `123kjkdufuh` | See spec below |
| **BUG-034** | Delivery step: with no saved address, home delivery leaves the member stuck without a message | — | `123kjkdufuk` | See spec below |
| **BUG-036** | Cart merge at sign-in: quantities with a long tail, and a price change that keeps the old VAT | — | `123kjkdufun` | See spec below |
| **BUG-037** | Orders store: tie its contents and its requests to the signed-in user | — | `123kjkdufy9` | The detail is only in the ticket until the fix is deployed: this repository is public |
| **BUG-038** | Cart store: the reset at sign-out and the merge at sign-in, each tied to the signed-in member | — | `123kjkdufya` | The detail is only in the ticket until the fix is deployed: this repository is public |
| **BUG-042** | A session that expires with a private page open leaves the page empty with an error | — | `123kjkdug4j` | See spec below |
| **BUG-046** | «Les meves comandes» shows an administrator the orders of every member | — | `123kjkdug5w` | See spec below |
| **BUG-047** | List filters: build them with `pb.filter()`, so that a search with an apostrophe works | — | `123kjkdug5v` | The detail is only in the ticket until the fix is deployed: this repository is public |
| **BUG-049** | The tab title keeps the order number of the previous member | — | `123kjkdug5x` | See spec below |
| **BUG-051** | Three translation keys that no language file has, and 16 that nobody seems to use | — | `123kjkdug6y` | Read from the code, not seen in the browser: `cart.shipping.unavailable.headTitle` (tab title of the cart's `pendent` page), `common.notification.close` (button of the notification when the categories fail to load) and `auth.confirmEmailChange.loading` (a loading text, if it ever shows). The ticket lists the 16 candidates; search each one as a dynamic key too before removing it. META-73 makes the validator catch them |
| **BUG-053** | The error of the product categories is shown in PocketBase's English | — | `123kjkdugmg` | See spec below |

### BUG-001 — Cart merge on login (BOT-05)

Manual test checklist (run on local, `el-llevat.test` tenant, throwaway user):

- [x] Anonymous adds 2 products → login → both appear in `/cistella` and PocketBase
- [x] Anonymous A x2 → login (user has A x1) → final quantity is 3 (single line, no dup)
- [x] Stale price → login → "Avís de canvi de preu" dialog + cart banner + "Pujada de preu" badge with previous price; totals recomputed
- [x] Add → logout → login → clean state, no doubling
- [x] Storage key uses `${tenant.normalizedName}-cart-v1` format (`el-llevat-cart-v1`); cleared after merge and on logout

### BUG-019 — `/cistella` never finishes its server render when PocketBase does not answer

ClickUp `123kjkdt84t`. Found in META-52 (2026-12-09) with the local worker (`yarn nx run eco-store:build-cf:local`, then `wrangler dev -c apps/eco-store/wrangler.jsonc`) and PocketBase stopped. `GET /cistella` (render mode `Server` in `app.routes.server.ts`) gives no answer in 40 s; the worker logs «Application did not stabilize within 9 seconds» and a task-tracking error from `markForCheck` inside an RxJS subscriber, so something keeps adding pending tasks. `/botiga/fruita`, also `Server`, answers 200 in under a second in the same state. Same on Angular 21.2.9 and 21.2.27. In production, a PocketBase that is down or slow holds a worker on every request to the cart until Cloudflare cuts it.

- **Find out first:** whether it also hangs with PocketBase up and no session (the guest cart), and which subscription keeps calling `markForCheck` (a retry or a polling timer in the cart or auth state).
- **Fix:** a bounded server render for this route (no retry on the server, or a timeout that hands over to the client), and the same check on `/comandes` and `/perfil`.

### BUG-020 — `/cistella/enviament` and `/cistella/confirmacio` never finish their server render

ClickUp `123kjkdufay`. Found in TECH-20 (2026-12-24) with the local PocketBase up: a direct load of either page never answers, while `/cistella/resum`, `/comandes` and `/perfil/adreces` answer in about 25 ms. Reached from the cart, both work. Same on Angular 21.2.27.

- **Cause** (from the code): `ecoStoreNotLoggedShippingGuard` (`libs/eco-store/cart/feature/src/lib/guards/not-logged-shipping.guard.ts`) has no platform check. The server knows no session, so it opens `SharedConfirmDialogService.confirm()`, whose observable never emits there. `/cistella/confirmacio` has the same guard, plus `shippingInfoGuard`. `trial-expired.guard.ts` has the same pattern and would hang as soon as the server knew the user.
- **Fix:** return `true` early in both guards outside the browser (`isPlatformBrowser`), as `emptyCartGuard` does (BUG-002): the client runs them again after hydration. Specs on the server platform for both, like `empty-cart.guard.spec.ts`.
- **Check with the fix:** whether `shippingInfoGuard`, which waits for `tenantStore.addressesLoaded` and the cart sync, also holds the render of `/cistella/confirmacio`.

BUG-019 is a different cause on a neighbouring route.

### BUG-021 — Home delivery is stored as free: the order hook reads a delivery setting that no longer exists

ClickUp `123kjkdufm2`. The cart shows 10.00 € of delivery and a total of 20.23 €; PocketBase stores 0 and 10.23 € (local order, 2026-12-24). Two causes, and correcting only the first still stores 0:

- `on_create_order.pb.js` (`apps/eco-pocketbase/pocketbase/pb_hooks/`) reads `logisticsConfig.shipping`, a key that is gone since `94e700b7b` (2026-03-12): the settings are in `options[]`.
- `tenant.get("logisticsConfig")` returns the raw bytes of the field, never an object (since `9610baea2`, 2026-03-03). `cycle_cron.pb.js` reads it right, with `getString` and `JSON.parse`. The same read keeps the check of one order per cycle off: that is BUG-028, and this task leaves it as it is, with a comment that names it.

It waits for the deploy of BUG-022, not only its merge: the hooks reach PocketHost with the push to `develop`, the store only after a green CI.

**Fix.**

- The hook computes the amounts as the page does since BUG-022 (`cartAmounts` in `libs/eco-store/cart/data-access`): each line with VAT is rounded to cents, the rounded lines are added, and that amount decides the delivery cost with the rule of `libs/eco-store/core/tenant`. It stores them in cents, the `lineTotal` of each line included. A badly written setting never refuses an order: it counts as 0 and leaves a warning in the log.
- Scenarios in `tools/scripts/pb-hook-scenarios.cjs` (none creates an order today) read the JSON table of BUG-022 and compare the stored amounts with the ones of the page, products sold by weight included. `.husky/pre-push` and `.github/workflows/pb-schema-guard.yml` run them when that table or the rule changes.
- `apps/eco-pocketbase/POCKETBASE.md` stops saying that the one-order check works.

**Done when**

- BUG-022 is deployed before the merge, and any store deployed by hand against that PocketBase is up to date.
- An order with delivery stores the subtotal, tax, delivery cost and total the member saw, below and above each tier; an order with pickup stores 0, or the cost of its option.
- Scenarios cover both, and that a second order in the same cycle is still accepted.
- After the deploy, the owner places a test order with home delivery; if it fails, the PR is reverted.
- The owner has looked at the orders already saved (filter `deliveryMethod = "delivery" && shipping = 0`, which also lists the free deliveries) and decided what to do.

### BUG-023 — Orders list in Spanish: error notifications and no dates

ClickUp `123kjkdufm4`. With the shop in Spanish, `/comandes` shows two error notifications (NG02100, missing locale data for `es`) and no order date. With several orders the list stops at the first card (read in the code, not tried). There since `e9e4721dd` (2026-04-08), confirmed in the browser on 2026-12-24.

- **Where:** `order-card.component.html` (`libs/eco-store/orders/feature/list`) passes `currentLanguage` to the date pipe; `apps/eco-store/src/app/app.config.ts` registers only `localeCa`, and `LOCALE_ID` is `ca`.
- **Fix:** register `localeEs` and `localeEn` (measure the bundle first: TECH-21), or drop the locale argument of the pipe, which leaves the dates in Catalan.
- **Done when** every order shows its date in ca, es and en with no error notification, and a spec renders the card in Spanish.

### BUG-024 — Shop address: a category opened directly lists every product, and an unknown query parameter empties the list

ClickUp `123kjkdufm3`. Confirmed on Angular 21 and 22 (2026-12-24). `/botiga/envasats` opened from a link, or reloaded, lists the 19 products of five categories. `/botiga?utm_source=…` lists none, so a newsletter link with a campaign tag opens an empty shop.

- **Where:** `eco-store-products-feature.resolver.ts` (`libs/eco-store/products/feature/list`). `findCategoryBySlug` runs before the categories are loaded, finds nothing and leaves the list unfiltered; and `setParams({...queryParams, …})` passes every query parameter to the filter.
- **Fix:** wait for the categories before resolving the slug, and pass on only the parameters that the shop knows.
- **Done when** a category address lists only its products on first load, on reload and in the server render; an unknown slug has a decided answer, not the full list; `utm_*` and any other unknown parameter are ignored; and specs of the resolver cover the three.

### BUG-025 — Order detail: the product links lead to `/botiga//`

ClickUp `123kjkdufm5`. In the code since `2b9f3c3d8` (2026-04-22), found on 2026-12-24.

- **Where:** `eco-store-orders-detail.component.ts` sets `categorySlug` and `normalizedName` to an empty string, because the snapshot of the order does not hold them; `cart-product-card.component.html` builds the link with both.
- **Fix:** save both values in the snapshot (`libs/eco-store/cart/data-access/src/order-item-snapshot.ts`) and check that the order hook keeps them. Show no link when they are missing.
- **Done when** each product of a new order links to its page, and an older order shows its products without a link.

### BUG-026 — Orders: wrong texts in the list, the paginator and the tab title

ClickUp `123kjkdufm6`. Five text defects found on 2026-12-24. The message keys and parameters that differ between languages are META-68. Done when:

- The Catalan date has one «de»: it reads «24 de de desembre, 2026», because `order-card.component.html` adds `'de'` before a month that already carries it.
- The accessible names have one «#», not «##»: the template adds it, and so do the messages (`viewDetailOf` in the three languages).
- The Catalan paginator says «Pàgina anterior», not «Página anterior» (`apps/eco-store/public/i18n/ca.json`).
- The Spanish tab title of an order has its number: `orders.detail.title` in `es.json` lacks `{orderNumber}`.
- The tab title follows a change of language (`libs/eco-store/core/layout/src/layout.routes.ts`).

### BUG-027 — New address: the «default» checkbox starts half-selected

ClickUp `123kjkdufm7`. In the form for a new address the checkbox starts in the mixed state, and a screen reader says «mixed». Read in the code on 2026-12-24, not tried in the browser.

- **Where:** `eco-store-profile-addresses-feature-form.config.ts`, key `default`, sets no `defaultValue`; the Formly checkbox has `indeterminate: true` by default and shows it while the value is null.
- **Fix:** `defaultValue: false`, as `eco-admin-requests-form.config.ts` does.
- **Done when** a new address starts with the box unchecked and an existing one with its saved value, with a spec of the initial state.

### BUG-028 — One order per cycle: the server check has been off since March

ClickUp `123kjkdufnd`. The order hook should refuse a second order of the same member in the same cycle. It has not since `9610baea2` (2026-03-03): it reads the settings with `tenant.get("logisticsConfig")`, which returns raw bytes, so `orderWindow.enabled` is never true. The documents describe the check as working (`apps/eco-pocketbase/POCKETBASE.md`, the hooks table of this file and `apps/eco-admin/DESIGN-REVIEWS.md`).

It starts with a decision, not with the read. Repaired as it is, a second order, also after a cancelled one, gets a 400 with an English sentence in a 5-second notification.

- **Decide first:** whether the rule is wanted and for which cooperatives; whether a cancelled order counts; which cycle an order belongs to after the change of Sunday night (`cycle_cron.pb.js` opens the next one at 23:59); how a member corrects a confirmed order.
- **Mind the seeds:** `seed.ts`, `seed-local.js` and `push-to-staging.ts` (`apps/eco-pocketbase/scripts/`) create orders through this hook, and the header they send to skip it does nothing (BUG-012). With the check repaired they may fail, unless BUG-012 goes first. Not tried.
- **Done when** the owner has decided the four points; the hook does it, with a scenario in `tools/scripts/pb-hook-scenarios.cjs`; the page tells the member before they confirm, in their language; and the documents say what the hook does.

### BUG-029 — Delivery step: the method card shows a fixed cost as the limit for free delivery

ClickUp `123kjkdufne`. An option with a fixed cost of 4 € and no free tier shows «GRÀTIS des de 4 €». One with tiers, none of them free, and no cost says that delivery is always free. The card receives one number, the limit of the free tier or else the cost, and prints either with the same text. The strip with the tiers counts up to the tier with the highest limit, free or not. No cooperative of the local database has such settings; the records of `apps/eco-a11y-e2e` do.

- **Where:** the card, in `cart-shipping-form.config.ts` (the number) and `shipping-method-selector-type.component.html` (the text; keys `cart.shipping.freeFrom` and `cart.shipping.freeAlways`); the strip, in `cart-order-price-slots.component.ts` and `.html`. Both print whole euros, so 4.95 € shows as 5 €. The label of the progress bar is a fixed text in English with an unrounded percentage. At 1280 px the label «Enviament» of the strip overlaps the first cost.
- **Fix:** the card receives the cost and the limit for free delivery apart, and says the cost, the limit or both (wanted text: PRD v1.7, BOT-06b `86c9uq8bn`). The strip counts up to the lowest tier with cost 0, and does not show when there is none.
- **Badly written settings:** card and strip read them as `deliveryCost` does since BUG-022 (`libs/eco-store/core/tenant`). Today a `tiers` that is not a list, or an empty tier, throws while the step is built, and an empty limit or cost breaks the currency format. An `options` that is not a list, or holds an empty option, throws in the other readers of `eco-store-tenant.store.ts` and in `cart-shipping-form.config.ts`; only `getTenantDeliveryOption` tolerates both.
- **Comments and docs:** in `libs/eco/entities/src/tenant.ts`, `enabled` is whether the cooperative offers the method, and `cost` is the fixed cost in euros, charged when no tier is reached. The README of `shipping-method-selector` documents `subtitle`, which is never printed, and not `cost`.
- **Done when** a fixed cost shows as a cost; card and strip say free only when it is free; amounts have decimals when they need them, in the three languages; the label of the progress bar is translated; a badly written setting does not stop the step from showing; and specs cover each case.

### BUG-030 — Checkout accepts a delivery method the cooperative does not offer

ClickUp `123kjkdufnf`. A cart saved with home delivery can still be confirmed after the cooperative switches that option off: the page lets it through with 0 € of delivery and the server stores the order. Read in the code, not tried.

- **Where:** `isShippingOk` in `eco-store-cart.store.ts`: for an option that is off, `getTenantDeliveryOptionSlotsDays` returns an empty list, which it takes for «no slots to choose». `shipping-info.guard.ts` asks only for `isShippingOk`. In `on_create_order.pb.js` nothing compares `deliveryMethod` with the options; after BUG-021 it counts 0 and leaves a warning.
- **Fix:** the page sends the member back to the delivery step and says why, and the hook refuses the order.
- **Done when** both happen, with a scenario in `tools/scripts/pb-hook-scenarios.cjs`, and an order with a method on offer is still accepted.

### BUG-031 — Confirm order: pressing Enter twice may place the order twice

ClickUp `123kjkdufng`. Read in the code, not tried. While an order is being created, the loading overlay (`app.component.html`) stops the mouse and touch but not the keyboard, and nothing stops a second call. The server accepts two equal orders (BUG-028).

- **Where:** the button in `cart-confirmation.component.html` and `.ts`; `createOrder` in `eco-store-orders.store.ts` does not check for an order in flight.
- **Fix:** try it first, on a slow connection. Then `createOrder` ignores a second call while one is pending, and the button says that it is busy.
- **Done when** it was tried in a browser with a slow network, noting how many orders two presses create, and two presses create one order, with a spec in the store.

### BUG-032 — Cart: a change made while the previous save is on its way never reaches the account

ClickUp `123kjkdufuj`. The page shows the change, but nothing sends it later, and a reload brings the old cart back. Seen in the browser on 2026-12-24: with saves slowed to 300 ms, two presses on «+» 150 ms apart left 5 units on the page and 4 in the account. An order placed before the reload is right, because it is built from the page.

- **Where:** `saveCartToRemote` in `eco-store-cart.store.ts` returns at once while `isSyncing()` is true, and nothing calls it again when the save ends. A signed-in member has no copy in the browser storage. The cart pages block the pointer while a save is out; the shop does not.
- **Fix:** note that a save was asked for while another one was out, and send the cart once more when that one ends. One pending save is enough: each one sends the whole cart.
- **Done when** several changes in a row with a slow backend leave the same cart on the page and in the account; a change made while the cart is merged at sign-in is kept too; a save that fails does not stop the next one; and specs cover the three.

### BUG-033 — Cart, first step: the summary always says store pickup, 0.00 €

ClickUp `123kjkdufuh`. A member who has chosen home delivery and goes back to the first step reads «Recollida a la botiga 0,00 €» and a total without the delivery. The other two steps are right. Found on 2026-12-24 in the review of BUG-022.

- **Where:** `cart-summary.component.html` passes neither the delivery cost nor the method to `eco-store-price-summary`, whose defaults are 0 and pickup (`eco-store-price-summary.component.ts`), so the row is always printed. `cart-shipping` and `cart-confirmation` pass both.
- **Fix:** with a method chosen, the first step shows its cost and the total with it; without one, no delivery row. The price summary no longer assumes pickup.
- **Done when** the three steps show the same delivery cost and total, the first step shows no delivery row with no method chosen, the page of an order shows the same as today, and specs cover the first two.

### BUG-034 — Delivery step: with no saved address, home delivery leaves the member stuck without a message

ClickUp `123kjkdufuk`. The member sees the title «Tria on vols rebre la teva comanda» with nothing under it, and a «Continuar» button that stays disabled. Found in the browser on 2026-12-24.

- **Where:** `address-selector-type.component.html` (`libs/shared/form/ui/address-selector`) draws the list only when there are addresses and has no other branch; the field is in `cart-shipping-form-fields.ts`. With pickup it lists the addresses of the cooperative, so one with none has the same gap.
- **Fix:** with no addresses, the field says so and links to `/perfil/adreces/nova`. The text and the link come from eco-store: the field is shared. With pickup, it says that the cooperative has no pickup point yet, without the link.
- **Done when** the member reads what is missing and has the link; a screen reader announces the message when the method is chosen; back in the step, the new address is the one chosen (it is today); and specs cover both methods with no addresses.

### BUG-036 — Cart merge at sign-in: quantities with a long tail, and a price change that keeps the old VAT

ClickUp `123kjkdufun`. The total is right in both, and the server recalculates the order. Found on 2026-12-24 in the review of BUG-022.

- **Quantities:** `eco-store-cart.store.ts` adds the two quantities without rounding: 0.2 + 0.1 gives 0.30000000000000004, which is shown, saved and sent (64 of the 400 pairs from 0.1 to 2.0 kg). Fix: `Math.round((existing.quantity + local.quantity) * 100) / 100`.
- **VAT:** it takes the new prices only when `priceWithIva` differs. A product corrected from 10 € + 10 % to 10.58 € + 4 % costs 11 € in both, so the cart keeps a subtotal of 10 and a VAT of 1, instead of 10.58 and 0.42. Fix: copy `price`, `iva` and `priceWithIva` when any of the three differs. The warnings of a changed price stay for a change of `priceWithIva`.
- **Done when** 0.2 + 0.1 gives 0.3 in the cart, in the saved cart and in the order; a change of VAT with the same final price updates subtotal and VAT with no price warning; and specs cover both.

### BUG-042 — A session that expires with a private page open leaves the page empty with an error

ClickUp `123kjkdug4j`. The session lasts 7 days and is never renewed. When it ends with a private page on screen, the page stays there with no data and an error that does not say why. BUG-039 makes the next navigation ask for the sign-in; this is the page already on screen. Tried on 2026-12-25 on PocketBase 0.36.7 and PocketOne v0.0.1-alpha.17:

| Page | Action | Result |
| --- | --- | --- |
| `/perfil/dades-personals` | Save | Error message, and the form is emptied |
| `/cistella/confirmacio` | Confirm the order | No order is stored; «Failed to create record.» in English, and the cart shows 0 € until the next sign-in |
| `/cistella/enviament` | Continue | Works: a dialog asks to sign in, and the member comes back with the cart |

- **In scope:** when a session ends by itself with a private page open, tell the member that it has expired and lead to `/accedir?returnUrl=<current page>`, with no raw message from the server. A sign-out by the member stays as it is. Starting point: `onSessionEnd()` in `pocketbase-auth.service.ts` (`libs/shared/auth/pocketbase/data-access`).
- **Out of scope:** renewing the session, and keeping what the member had typed.
- **Done when** acting with an expired session on the first two pages leads to the sign-in with a message in the member's language, and back afterwards; no order is stored by the failed attempt and the cart is intact; a public page stays where it is; and eco-admin is checked, and fixed here or in its own task.

### BUG-046 — «Les meves comandes» shows an administrator the orders of every member

ClickUp `123kjkdug5w`. A `TENANT_ADMIN` gets the orders of their cooperative and a `GLOBAL_ADMIN` those of all, mixed with their own. They may read them, so nothing leaks, but the page says «my orders». A partner is not affected. Found in the audit of BUG-045 by reading the code.

- **Where:** `getList` in `eco-store-orders-api.service.ts` sends no user filter and relies on the API rule. The role clauses of the `listRule` of `orders` are right for eco-admin and stay.
- **Done when** signed in as either administrator, `/comandes` lists only the orders of that user, with the status and product filters too; it is decided whether an administrator may open the order of another member in eco-store by its URL, and the page does that; and a spec fails without the fix.

### BUG-049 — The tab title keeps the order number of the previous member

ClickUp `123kjkdug5x`. With an order open, when another tab closes or replaces the session, the page empties but the tab still says «Comanda #…» until the next navigation. Seen in Chrome while testing BUG-045.

- **Where:** the title of the order route in `libs/eco-store/core/layout/src/layout.routes.ts` is a string resolved during the navigation, and `PrefixTitleService` (`@plastik/core/page-title`, shared by several apps) writes the title only when a navigation ends.
- **Done when** the title loses the order number when the session ends, with no navigation; the titles of the other pages do not change; and a spec fails without the fix.

### BUG-053 — The error of the product categories is shown in PocketBase's English

ClickUp `123kjkdugmg`. The store uses `error.message ?? 'products.categories.error'`, and a PocketBase error always has a message, so the translated text is never used.

- **Where:** `showErrorNotification()` and the error handler of `getStats` in `eco-store-product-categories.store.ts`.
- **Done when** the notification shows `products.categories.error` in ca, es and en, never the text of the server; the error kept in the state follows the same rule; a unit test covers an error that has its own message; and the other eco-store stores are searched for the same pattern, and what turns up is fixed here or listed.

---

## 4.1 INI — Home page

Root `/` redirects to `/botiga`. No `home` lib exists yet.

| ID         | Description                                    | MoSCoW | ClickUp     |
| ---------- | ---------------------------------------------- | ------ | ----------- |
| **INI-01** | Hero section                                   | MUST   | `86c9uq94x` |
| **INI-02** | "Fes-te sòcia" CTA for anonymous               | MUST   | `86c9uq95d` |
| **INI-03** | "Com funciona" auto-gen from `logisticsConfig` | MUST   | `86c9uq96p` |
| **INI-04** | Featured products showcase                     | SHOULD | `86c9uq972` |
| **INI-05** | Visual category navigation                     | MUST   | `86c9uq960` |
| **INI-06** | "Qui som / impacte" section                    | SHOULD | `86c9uq97m` |
| **INI-07** | Social proof / testimonials                    | COULD  | `86c9uq9xz` |
| **INI-08** | Pre-footer conversion CTA                      | SHOULD | `86c9uq98n` |
| **INI-09** | Scroll reveal animations                       | COULD  | `86c9uq991` |

ClickUp: `86c8cjgkp` is the parent epic. Preparation: the schema fields (`86c9uq93h`, seven in one Admin UI session), the hero assets (`86c9uq93y`, four presets in mobile and desktop, webp and avif) and the `libs/eco-store/home/feature` scaffold with its route at `''` (`86c9uq94m`, which removes the `**` fallback).

- INI-01: `<picture>` and preload; LCP under 2.5 s.
- INI-02: a `MEMBERSHIP` tenant links to PRV-06 (until it lands, the `mailto:` under the store login), an `OPEN` one to `/registre`.
- INI-03: derived from `logisticsConfig` when `howItWorksSteps` is null.
- INI-04: manual mode only (Q-11). INI-05: from the `product_categories_stats` view.
- INI-06: sanitize the `aboutUsText` HTML. INI-09: respect `prefers-reduced-motion`.

---

## 4.2 BOT — Catalog & shop

| ID | Description | MoSCoW | ClickUp | Notes |
| --- | --- | --- | --- | --- |
| **BOT-01** | Paginated product listing (card grid) | — | `86c9uq88h` |  |
| **BOT-02a** | Filter by category (grouped) | — | `86c9uq895` |  |
| **BOT-02d** | Sort listing (date / rating / price) | — | `86c9uq89n` |  |
| **BOT-03** | Product detail page | — | `86c9uq89x` |  |
| **BOT-04** | Dynamic add-to-cart button (quantity stepper) | — | `86c9uq8a6` |  |
| **BOT-05** | Anonymous cart with merge-on-login | — | `86c9uq8ax` |  |
| **BOT-06a** | Checkout step 1 — cart review | — | `86c9uq8bb` |  |
| **BOT-06b** | Checkout step 2 — delivery selection | — | `86c9uq8bn` |  |
| **BOT-06c** | Checkout step 3 — confirmation | — | `86c9uq8c8` |  |
| **BOT-09** | Order cycle info / closed-store banner | — | `86c9uq8dm` |  |
| **BOT-10** | Related products (same category) | — | `86c9uq8dy` |  |
| **BOT-11** | Image fallback (broken-image placeholder) | — | `86c9uq8e5` |  |
| **BOT-12** | HumanizeUnitPipe | — | `86c9uq8ef` |  |
| **BOT-14** | "Qui Som" page (About Us) | — | `86c9uq8en` |  |
| **BOT-15** | Cart items grouped by category at checkout | — | `86c9uq8et` |  |
| **BOT-02b** | Text search input | MUST | `86c9uq8t6` | Query `products.normalizedName` |
| **BOT-02c** | Tag filter chips | MUST | `86c9uq91a` | Multi-select tenant tags |
| **BOT-07** | Wishlist heart icon (auth-gated) | SHOULD | `86c9uq9jx` | Needs schema (Q-14) |
| **BOT-08** | Stock badge + out-of-stock overlay + "Avisa'm" | MUST | `86c9uq91y` | "Avisa'm" CTA stub until BOT-13a |
| **BOT-13a** | "Avisa'm" anonymous email-only | SHOULD | `86c9uq9k6` | Needs `stock_alerts` |
| **BOT-13b** | "Avisa'm" auto for wishlist | SHOULD | `86c9uq9ke` | Depends on BOT-07 |
| **BOT-16** | Sidenav menu for cart | SHOULD | `86c9uq9rk` | Side panel access to cart contents |

---

## 4.3 SRC — Global search

ClickUp parent: `86c8cjgke`.

Persistent header search bar, typeahead, grouped results and accessibility.

| ID         | Description                                            | ClickUp     |
| ---------- | ------------------------------------------------------ | ----------- |
| **SRC-01** | Persistent header search bar (sticky, mobile-collapse) | `86c9uq99j` |
| **SRC-02** | Typeahead dropdown (debounce + grouping)               | `86c9uq9ah` |
| **SRC-03** | Product results in typeahead                           | `86c9uq9at` |
| **SRC-04** | Category results in typeahead                          | `86c9uq9b1` |
| **SRC-05** | Own-orders results (authenticated only)                | `86c9uq9b9` |
| **SRC-07** | Static page results (Qui Som + Legal)                  | `86c9uq9bn` |
| **SRC-08** | Empty state with suggestions                           | `86c9uq9c6` |
| **SRC-09** | A11y combobox pattern (full keyboard nav)              | `86c9uq9cb` |

---

## 4.4 PRV — Auth & profile

PRV-05a is eco-admin work: AMBR-04 and AMBR-05 (rows 1.4 and 1.5) of `apps/eco-admin/TASKS.md`.

| ID | Description | MoSCoW | ClickUp | Notes |
| --- | --- | --- | --- | --- |
| **PRV-01** | Login/logout (JWT, 7-day) | — | `86c9uq87m` | `libs/eco-store/auth/login` |
| **PRV-02a** | Personal data (name, phone, **avatar**) | — | `86c9uq87q` | `libs/eco-store/profile/{basic,avatar}` |
| **PRV-03** | Forgot-password flow | — | `86c9uq87v` | `libs/eco-store/auth/{forgot-password,*-sent,reset-password}` |
| **PRV-04a** | Address list | — | `86c9uq87z` | `libs/eco-store/profile/addresses` |
| **PRV-04b** | Address CRUD | — | `86c9uq882` |  |
| **PRV-04c** | Default address | — | `86c9uq88e` |  |
| **PRV-02b** | Email change with async verification | — | `86c9uq8mt` | `libs/eco-store/profile/access-security` + `auth/feature/confirm-email-change` |
| **PRV-02c** | In-session password change | — | `86c9uq8n9` | `libs/eco-store/profile/access-security` + `shared/auth/pocketbase/data-access` |
| **PRV-04d** | Fiscal profile capture (NIF/NIE/CIF, server-checksummed; opt-in behind tenant flag) | — | `86c9uq8nt` | `libs/eco-store/profile/fiscal-data` + `apps/eco-pocketbase/pocketbase/pb_hooks/validate_fiscal_profile.pb.js` |
| **PRV-05b-A** | Close `users` role/tenant privilege escalation (eco-admin gate G-01) | — | `123kjkdp1w7` | `users` rules in `pb_schema.json` |
| **PRV-05b-B** | Scope tenant-admin `users` manage/update/delete to `PARTNER` | — | `123kjkdp22r` | `users` rules in `pb_schema.json` |
| **PRV-05b** | Registration with pre-auth email | MUST | `86c9uq9vb` | Gated by tenant admin allow-list: `member_allowlist` (B-36, eco-admin `REQUIREMENTS.md` §5.7). The registration hook, as superuser, trims and lowercases the typed email before the lookup, refuses a revoked or used row, stamps `usedAt` and `user` in the transaction that creates the account, and never offers a public pre-check (a census oracle) |
| **PRV-05b-C** | Stop members self-writing `membershipStatus` / `trialEndsAt` | MUST | `123kjkdp22t` | Subtask of PRV-05b. The self branch of `users.updateRule` lets a member set `membershipStatus = ACTIVE` and extend `trialEndsAt`. Allow only TRIAL → ACTIVE with `trialEndsAt` cleared (TRL-03 `convertTrialToActive()`, `pocketbase-auth.service.ts:87`); otherwise pin both with `:changed = false`. Reverses the eco-admin AMBR-03 assumption. Refs TRL-03, TRL-07, TRL-09 |
| **PRV-08** | Self-service account deletion (RGPD) | MUST | `86c9uq8ph` | Hard delete personal fields + anonymize past orders (drop name/email, keep zip for stats) + cascade `user_addresses` + auto logout. In a `MEMBERSHIP` cooperative the button files the request instead: an `ACCOUNT_DELETION` row in `tenant_requests` (a membership exit, `MEMBERSHIP_TERMINATION`), created from the signed-in account with its own email and tenant, `name` required and no server-owned field (eco-admin `REQUIREMENTS.md` §5.6); the tenant admin executes it (AMBR-07). Direct self-delete only for `OPEN` tenants (AQ-10, B-26) |
| **PRV-09** | Notification preferences panel | SHOULD | `86c9uq8p6` | 6 toggles → `users.notificationPrefs` JSON |
| **PRV-06** | Membership request form (anonymous) | SHOULD | `86c9uq9um` | Public form. Normal priority (Carlos, 2026-11-20): nobody can answer a request before the eco-admin inbox (AP-1 1.1); until then non-members write to `tenants.email`, offered under the store login since eco-admin AP-0 0.7b |
| **PRV-07** | Contact form (anonymous) | SHOULD | `86c9uq9v5` | Public form |

### PRV-08 — Account deletion (RGPD) spec

- Section "Seguretat i Accés" → "Eliminar compte"
- Confirmation `MatDialog` with explicit consequences
- `MEMBERSHIP` cooperatives file a `tenant_requests` row instead (PRV-08 row above); the hook runs when the tenant admin executes it
- PocketBase hook (`on_delete_user.pb.js`, B-37):
  - Hard delete: `users.name`, `email`, `phone`, `avatar`
  - Cascade delete: `user_addresses` for this user
  - Anonymize past `orders`: drop `address.fullName`, `address.email`, keep `address.zip` + everything else (preserves tenant statistics)
  - Wishlist + stock_alerts: cascade delete
- After success: auto logout + redirect to home
- A11y: clear destructive language, focus management, screen-reader announcement

### PRV-09 — Notification preferences spec

6 toggles persisted to `users.notificationPrefs` (JSON):

1. Ofertes i promocions (email)
2. Reposició d'estoc de productes a la wishlist
3. Notificacions d'estat de comanda
4. Avisos d'obertura/tancament de cicles
5. Comunicats generals (tancaments, vacances)
6. Interaccions socials (respostes a comentaris/valoracions)

Each PocketBase hook (NOT-02..05, NOT-03 restock) consults this JSON before sending.

### PRV-04d — Fiscal identity spec

**The original typology design (`addressType: SHIPPING | BILLING | BOTH` + per-address `nif` + `defaultBilling`) was implemented and then rejected on review.** It is documented here as a rejected alternative so it is not re-proposed.

Why it was rejected:

1. **Role vs. property.** `addressType` froze onto master data a role that belongs to the transaction. The same flat is the delivery destination of order #1 and the fiscal domicile of order #2; `orders.address` already proves the role is decided per order at checkout.
2. **Wrong entity for the NIF.** A tax ID identifies the person, never the postal point. Storing it per address duplicates it across N rows (BCNF/3NF violation: `user → nif` has a non-key determinant) and permits divergent values, with no tie-break rule for which one an invoice would use.
3. **Incomplete recipient.** A full Spanish invoice needs the recipient's name/razón social **and** NIF **and** domicilio as one unit. The schema stored only the NIF, while the field copy offered "DNI, NIE o CIF" — a CIF with nowhere to put the company name can never produce a valid invoice.
4. **`BOTH` is an unsound discriminator.** One enum value denoting the union of the other two does not partition, so no consumer can switch on it — the repo already held three different encodings of the same union rule across four call sites.
5. **Front-loaded friction.** Making fiscal taxonomy the first field of the address form imposed a decision on 100% of members to serve a need affecting a handful, and produced a checkout dead end: billing-only addresses were filtered out of the selector, which could silently return no address at all.

**Target design.** Three separate concerns:

- `user_addresses` — plain delivery locations. Single `default`. No type, no NIF. Every address is shippable.
- `user_fiscal_profiles` _(new collection)_ shipped 2026-07-20 — the fiscal identity as one unit: `user` (relation, **unique**), `fiscalName`, `nif`, `address`, `city`, `zip`. Cardinality is **0..1**; if a tenant ever serves legal entities, opening it to 0..N is dropping the unique index, not a data migration. A separate collection rather than fields on `users` because `users` is an auth collection and widening its update rules is security-critical.
- `orders.billing` _(JSON, nullable, deferred to invoicing)_ — snapshot of the fiscal tuple, written **at invoice issuance**, not at order creation, so a NIF corrected in between still yields a correct invoice and an issued document is never retroactively mutated.

**UI.** Fiscal capture is opt-in and gated behind the `tenants.fiscalDataEnabled` flag: profile gets a separate "Dades fiscals" section (`libs/eco-store/profile/fiscal-data`, `canMatch`-guarded), form fields `fiscalName`/`nif`/`address`/`city`/`zip`. A member who does not request an invoice sees zero added fields. **Deferred to invoicing:** checkout's "necessito factura" toggle and `orders.billing`.

**Shipped 2026-07-20 (this branch, capture scope):** `user_fiscal_profiles` collection (0..1 via unique FK) + `tenants.fiscalDataEnabled`; server-side NIF/NIE/CIF checksum hook `validate_fiscal_profile.pb.js` (client-side `nifValidator`, DNI/NIE/CIF with checksum, 18 tests, is UX only — the hook is the actual control, rejecting invalid checksums with a 400 on create/update); the opt-in "Dades fiscals" profile section behind the `canMatch` tenant guard, with sidenav entry + ca/es/en i18n. Also from the earlier redesign on this branch: the address book reverted to its plain shape, and the checkout picker fixed (no type filter; resolves on initial load without clobbering an existing selection). `single_default_address.pb.js` stays on the single-`default` constraint.

**Form-vs-schema constraint audit (2026-07-21).** All nine PocketBase-backed eco-store form configs were compared field-by-field against `pb_schema.json`. Two findings were fixed on this branch (see the `[2026-07-21]` CHANGELOG entry): `city` min 5 → 2 on both collections and both forms plus the address book's client/schema mismatch (2/25 vs 5/50 → 2/50 everywhere), and `user_addresses.address` maxLength 50 → 100 against an unbounded schema (Formly binds `maxLength` natively, so longer addresses were truncated silently while typing). **Two confirmed findings remain unfixed → BUG-015 (`123kjkdpxvy`) and BUG-016 (`123kjkdpxvz`):**

- **BUG-015.** `user_addresses.phone` — the shared `phoneValidator` is `/^[6-9]\d{8}$/`, so `+34600123456` and the invoice-style `600 123 456` are rejected client-side even though the schema has no pattern and accepts both (min 9, max 14). Non-Spanish mobiles are unusable, so such a member can never create a delivery address. The same validator blocks the basic-profile `users.phone`, which the form requires and the schema leaves unbounded. Note the fix is not regex-only: `props.maxLength: 15` signals intent to allow `+34 600 123 456`, which the schema's max of 14 would reject — so either the value is normalized (spaces stripped) before persisting, or the schema max moves in step. `phoneValidator` is shared with llecoop, so the change needs a cross-app pass.
- **BUG-016.** `users.password` (profile "Accés i seguretat", and the reset-password form) — `input-password-with-visibility-type.component.html` binds `[maxLength]="props.maxLength || 25"`, so a longer password-manager value is **silently truncated by the browser** before the control ever sees it; no validator fires. _Corrected 2026-11-07:_ register, login, reset and `newPassword` all set `maxLength: 25`, so the truncation is consistent and does not lock members out in general (this note first said the change locks the member out at next login). The real risks: a password over 25 characters set outside the store forms (PocketBase admin, llecoop) cannot be typed at login; `oldPassword` and confirm-email-change declare no maxLength and get the 25 fallback; and raising the cap needs a transition plan, because a member who pasted a longer password today stored only its first 25 characters. The schema has no upper bound. Shared component — affects llecoop too. _Ruled 2026-11-20:_ the limit stays 25 everywhere, server included; see the BUG-016 row.

**Known follow-up → BUG-012 (`123kjkdp22x`):** the `x-bypass-hooks` header escape hatch is inert in `normalize_user_name.pb.js` and `on_create_order.pb.js` — both read `e.httpContext.request()`, which does not exist on `RecordRequestEvent` in PocketBase 0.36.7 (confirmed empirically: `Object.keys(e)` has no `httpContext` key). The actual request lives at `e.requestEvent.request`, the path `validate_fiscal_profile.pb.js` uses (see its inline comment for the reproduction). **Correcting the path alone is not the fix, and would open an order-total tampering vector:** `on_create_order.pb.js` recomputes `subtotal`/`tax`/`shipping`/`total` from database prices (lines 70-182) as checkout's anti-price-tampering control, and its bypass check is gated on the header alone with no auth check — so a path-only correction would let any authenticated member send `x-bypass-hooks: true`, skip total recomputation and set their own order total. Today only the broken `e.httpContext` read keeps that control on. The fix must gate the bypass on superuser authentication (`e.requestEvent.hasSuperuserAuth()`, verified on 0.36.7 and already adopted by `validate_fiscal_profile.pb.js`); the seed/staging scripts that send the header (`seed-local.js`, `seed.ts`, `push-to-staging.ts`) authenticate as superuser first, so the gate preserves them. The two sibling hooks were left untouched as out of scope for PRV-04d.

---

## 4.5 TRL — Trial members

TRL-07 and TRL-09 are eco-admin work: AMBR-03 (row 1.3) and AMBR-01 (row 1.2) of `apps/eco-admin/TASKS.md`.

| ID | Description | MoSCoW | ClickUp | Notes |
| --- | --- | --- | --- | --- |
| **TRL-01** | Trial user schema | — | `86c9uq8ex` |  |
| **TRL-02** | Header trial badge | — | `86c9uq8f5` |  |
| **TRL-05** | Backend checkout block (PocketBase API rules) | — | `86c9uq8fe` |  |
| **TRL-06** | Data preservation on trial expiry | — | `86c9uq8fm` |  |
| **TRL-03** | Conversion CTA in `/perfil` | MUST | `86c9uq8q0` | `TrialBannerComponent` and a dialog; PATCH, then `authRefresh()` |
| **TRL-04** | Frontend checkout block + upsell dialog | MUST | `86c9uq8qz` | UX mirror of TRL-05 |
| **TRL-08** | Trial expiry reminder email | SHOULD | `86c9uq9n4` | New scheduled hook |

---

## 4.6 PST — Post-order management

PST-04 is shared: [`libs/eco/TASKS.md`](../../libs/eco/TASKS.md).

Schema ready. ClickUp has both cycle and 24/7 mode tasks.

| ID | Description | MoSCoW | ClickUp |
| --- | --- | --- | --- |
| **PST-01a** | Cancel — cycle mode | SHOULD | `86c9uq9tu` |
| **PST-01b** | Cancel — 24/7 mode | SHOULD | `86c9uq9tx` |
| **PST-02** | Modify items in active order | SHOULD | `86c9uq9u6` (modify order subtask of EST-03) |
| **PST-03** | Return / exchange request | COULD | `86c9uqa06` |

---

## 4.7 VAL — Reviews

| ID         | Description              | MoSCoW | ClickUp     | Notes      |
| ---------- | ------------------------ | ------ | ----------- | ---------- |
| **VAL-01** | Publish rating + comment | SHOULD | `86c9uq9kq` | Needs Q-13 |
| **VAL-02** | Read reviews             | SHOULD | `86c9uq8hu` |            |
| **VAL-03** | Reactions to reviews     | COULD  | `86c9uq9yv` | Q-01       |

---

## 4.8 NOT — Notifications

NOT-02 to NOT-05, NOT-07 and NOT-08 are shared: [`libs/eco/TASKS.md`](../../libs/eco/TASKS.md).

| ID | Description | MoSCoW | ClickUp | Notes |
| --- | --- | --- | --- | --- |
| **NOT-01** | Order confirmation email | MUST | `86c9uq8h3` |  |
| **NOT-06** | Channel preferences | COULD | `86c9uq9z2` | Q-07; superseded by PRV-09 for email |

---

## 4.9 MKT — Discounts & promotions

| ID         | Description                  | MoSCoW | ClickUp     | Notes             |
| ---------- | ---------------------------- | ------ | ----------- | ----------------- |
| **MKT-01** | Volume discounts             | SHOULD | `86c9uq9vr` |                   |
| **MKT-02** | Promo codes at checkout      | SHOULD | `86c9uq9vz` |                   |
| **MKT-03** | Featured / on-sale highlight | SHOULD | `86c9uq9w2` | Depends on INI-04 |

---

## 4.10 EST — Order history

EST-06 is shared: [`libs/eco/TASKS.md`](../../libs/eco/TASKS.md).

| ID | Description | MoSCoW | Where | ClickUp |
| --- | --- | --- | --- | --- |
| **EST-01** | Paginated history | MUST | `libs/eco-store/orders/feature/list` | `86c9uq8g5` |
| **EST-02** | Filter & sort (status + product name) | MUST |  | `86c9uq8gf` |
| **EST-03** | Order detail page | MUST | `libs/eco-store/orders/feature/detail` | `86c9uq8gh` |
| **EST-04** | PDF export | SHOULD | Q-08 | `86c9uq9ye` |
| **EST-05** | Personal consumption stats | COULD |  | `86c9uq9yk` |

---

## 4.11 UI / LGL

| ID | Description | MoSCoW | ClickUp | Notes |
| --- | --- | --- | --- | --- |
| **UI-01** | Dark/light/system mode | SHOULD | `86c9uq8h8` |  |
| **UI-02** | Language selector | MUST | `86c9uq8hf` |  |
| **UI-03** | Per-tenant color theme | COULD | `86c9uq9ru` |  |
| **UI-04** | Footer view — the `eco-footer` shell exists (tenant name/logo, credit, ©); legal links (LGL-01), contact and tenant social links are missing | MUST | `86c9uq9pg` |  |
| **LGL-01** | Legal pages | MUST | `86c9uq9q1` |  |
| **LGL-02** | Cookie consent banner | MUST | `86c9uq9qt` | Q-10 |
| **SEO-01** | Dynamic SEO titles per page | SHOULD | `86c9uq9r5` |  |

---

## 4.12 HLP — AI assistant & messaging

| ID         | Description      | MoSCoW | ClickUp     |
| ---------- | ---------------- | ------ | ----------- |
| **HLP-01** | AI chatbot       | COULD  | `86c9uq9za` |
| **HLP-02** | Direct messaging | COULD  | `86c9uq9zf` |

---

## 4.13 RCT — Recipes

All `COULD`; discovery first. **RCT-01..04**: ClickUp `86c9uq9zt`.

---

## 🔀 Cross-cutting

### Accessibility (WCAG 2.2 AA)

A11Y-013, A11Y-015, A11Y-034, A11Y-040, A11Y-041, A11Y-042 and A11Y-045 are shared: [`libs/eco/TASKS.md`](../../libs/eco/TASKS.md).

- **A11Y-001** — 200% zoom breakage [MUST · ClickUp `86c9uq8kt`]
- **A11Y-002** — Tenant button on mobile a11y issue [MUST · ClickUp `86c9uq8kt`]
- **A11Y-003** — Password visibility toggle: tooltip + `aria-pressed` fix + label i18n [SHOULD · ClickUp `86ca59u4d`]
- **A11Y-004** — Tooltips + consistent labels on eco-store quantity/cart icon buttons [SHOULD · ClickUp `86ca59u4x`]
- **A11Y-005** — Header sidenav + tenant-link tooltips/aria-label [SHOULD · ClickUp `86ca59u73`]
- **A11Y-006** — Password visibility toggle keyboard-focusable: removed `tabindex="-1"` from the show/hide `matIconButton` (A11Y-003 left it unreachable via Tab; WCAG 2.1.1). Native button now Tab-reachable + Enter/Space-activatable; Material focus indicator applies. Spec asserts `tabIndex === 0`. [SHOULD · ClickUp `86ca5gpxj`]
- **A11Y-007** — Search input (`libs/shared/form/ui/input-search`): `matTooltip` mirroring `aria-label` on the search/clear icon buttons (sibling to A11Y-004/005), repointed to new `common.form.search`/`clear` keys (ca/es/en), Clear button disabled state decoupled from the search `minLength` gate (1-char terms now clearable), `aria-hidden` on clear icon. Sole consumer is eco-store. [SHOULD · ClickUp `86cac31mt`]
- **A11Y-008** — `SharedAlertUiComponent` (`libs/shared/alert/ui`): added `MatTooltipModule` + `[matTooltip]` on the close icon button mirroring its `common.close` `aria-label` (sibling to A11Y-004/005/007; the button had the label but no hover hint). Spec asserts tooltip↔aria-label sync. Supersedes Jules draft #1182. [SHOULD · ClickUp `86cadtkh7`]
- **A11Y-009** — `textarea-with-counter` (`libs/shared/form/ui/textarea-with-counter`): added `aria-live="polite"` to the character-count hint (SR announces updates) + a `text-warning` state at ≥90% of `maxLength` before the existing `text-error` at the limit; both class bindings unified on `props.maxLength` (drops the `ta.maxLength === -1`-when-unset wart). Shared Formly type consumed by eco-store + llecoop (additive). Spec asserts aria-live + 90%/100% thresholds (5 tests). Harvest from Jules #1185. [SHOULD · ClickUp `86cadtkvb`]
- **A11Y-010** — Search input keyboard support (`libs/shared/form/ui/input-search`): **Enter** triggers a full search via `(keydown.enter)`; **Escape** clears (when `resetSearch` on) + restores focus via a `viewChild` ref. The `keyup` handler moved into `onKeyup()` that **skips Enter**, so a single Enter can't fire two searches — both live consumers run `noButton: true`, where `keyup` already searched, so the naive add would have doubled every fetch. Specs assert Enter→search, Escape→reset+focus, single-fire on Enter (14 tests). Sole consumer is eco-store. Harvest from Jules #1193; supersedes PR #1199. [SHOULD · ClickUp `86caf5zxh`]
- **A11Y-011** — Tooltips on icon-only back buttons (`libs/eco-store/shared/breadcrumbs` + `libs/eco-store/auth/feature/container`): the two remaining icon-only back buttons had an `aria-label` but no `matTooltip` (sibling to A11Y-004/005/007/008). Added `MatTooltipModule` + `[matTooltip]` mirroring each button's `aria-label` (`backAriaLabel()`; auth `auth.common.back`). Specs assert tooltip↔aria-label sync (the auth-container test drives the PWA-standalone branch via a signal-backed `isStandalone` mock). Consolidates Jules #1195 (breadcrumbs + spec) + #1196 (auth container). [SHOULD · ClickUp `86caf5zy4`]
- **A11Y-012** — Contextual expand-row labels + actions header i18n in `SharedTableUiComponent`: expand button has hardcoded English `aria-label="expand row"` (no row context, no tooltip), expand header a confusing `aria-label="row"`/`aria-hidden`/`.invisible` combo, actions header hardcoded `Accions`. Dynamic translatable `aria-label` + `matTooltip` with row name; `common.actions` key (ca/es/en). Sibling to A11Y-004…011. Harvest ref **promoted #1216 → #1296** (round 10: contextual `aria-label` + `aria-expanded` + `matTooltip` with `{name}` param, `common.a11y.expandRow/collapseRow` keys ca/es/en, and the spec #1216 lacked). ⚠️ #1296 does NOT cover the expand-header `.invisible` combo nor the `Accions` header i18n — harvest that half from closed #1216. Round-10 dupe #1303 closed; round-9 #1233/#1241/#1250; round-7 #1208/#1213. **Round 11:** #1296 stays, no new dupes. Scope grows: more hardcoded mixed-language strings in `shared-table-ui.component.html` (`:10` "tabular data", `:19` `sortActionDescription`, `:196` "No data available", `:207` "Accions", `:344` "loading data..."), the `:278` button lacks `type="button"`, and `shared-table-ui.component.ts:315-316` announces the column key instead of its title. The table's control texts are translation keys (`common.*`), replaceable through its `controlTexts` input: every app that draws the expand or actions column has them in its translation files (`{name}` with the message format compiler, `{{name}}` without it, as in llecoop — BUG-014). The table's other texts stay in Catalan, not keys [SHOULD · ClickUp `86cajqptj`]
- **A11Y-014** — Clear button in `input-search` is disabled exactly when it's needed: `[disabled]="formStatus() === 'INVALID' && !props.buttonEnabledIfValue"` (`input-search-type.component.html:40`). The button only renders inside `@if (props.resetSearch && formControl.value)` — i.e. only when there **is** a value to clear — so the disabled state can never prevent a no-op, only block a legitimate reset. **Live in the orders filter**: `eco-store-orders-filter-form.config.ts` sets `resetSearch: true` + `minLength: 2` and no `buttonEnabledIfValue`, so one typed character greys the button out and the user must clear with backspace. The header search (`app.search-form.config.ts`) sets `buttonEnabledIfValue: true` and is unaffected. Fix: drop the binding; leave the **search** button's `isDisabled()` alone. Sibling to A11Y-007/010 (same component). Harvest ref Jules #1266 (dupe #1273 closed — same change plus a stray `palette.md`). Round 11: #1266 stays; #1399 closed (false premise — the sr-only `mat-label` already names the search input) [SHOULD · ClickUp `86cazpfv6`]
- **A11Y-016** — Image-cropper icon-only controls had no accessible name (WCAG 4.1.2/2.4.4). Zoom out, zoom in, the error close button and the new pan buttons get an i18n `aria-label` with a matching `matTooltip`; the zoom slider thumb and the pan group are named too (`common.image.crop.*`, ca/es/en). The avatar button's hardcoded Catalan label (WCAG 2.5.3) is now `profile.avatar.upload`, which starts with the button's visible hover text in each language («Puja una imatge per al teu perfil»), and that text also shows on keyboard focus. The zoom buttons stop at the slider's 1–4 range. axe on the crop step: 0 violations. Harvest refs #1357/#1493 used as references only [SHOULD · ClickUp `123kjkdgyjf`]
- **A11Y-017** — `AddressCardComponent` keyboard/disabled semantics: Enter-only activation (no Space — WCAG 2.1.1), no `role`, and `disabled()` is mouse-only — `pointer-events-none` blocks the pointer but `tabindex="0"` survives, so a disabled card stays focusable and Enter-activatable with no `aria-disabled`. Reachable via `address-selector-type.component.html:17`. Add role + Space (preventDefault only when interactive) + `aria-disabled`/`tabindex` gating (`null` when enabled). Harvest ref Jules #1325 — incomplete (no role, unconditional preventDefault), close both gaps; round-11 dupes #1391/#1402 closed. **Scope extended by round 11:** `address-selector-type.component.html` — `:19-25` hides a native radio (use `role="radio"` + `aria-checked` when interactive, no role when `interactive=false`), `:27-37` nests the Edit button inside the interactive card, and `fullAriaLabel` omits the phone and the default flag. `shipping-method-selector` repeats the pattern: static `tabindex` survives disabled (`:14-15`), Enter-only (`:30-31`), the label hides the cost (`:29`), `role="status"` on a static span (`:40`), hidden native radio (`:58-61`). Not tried with a screen reader (merged in #1719) [SHOULD · ClickUp `123kjkdgyjg`]
- **A11Y-018** — Mini-cart remove buttons share one static label: `user-order-mini-cart.html:37` repeats `aria-label="Eliminar producte"` on every row → N indistinguishable buttons for SR users (WCAG 2.4.4/4.1.2, low). Per-item name (`Eliminar producte: {name}`) + `matTooltip` + missing `MatTooltipModule`; keep the template's Catalan strings — **not** i18n keys: llecoop's `ca.json` holds only the shared table's keys, so any other key renders raw unless it goes into that file (BUG-014). Harvest ref **promoted #1316 → #1373** (round 11: also drops the invalid host `role: 'listbox'` and a duplicate `MatDividerModule` import, adds a `vitest-axe` spec); dupes #1316/#1353 closed. Round-11 findings: the quantity input (`:21-27`) has no accessible name (level A — consider COULD → SHOULD); the "Anar al Cistell" button (`:54-57`) has no handler; `cart-preview.component.html:1-11` — `aria-label="Cistell"` overrides the visible total (WCAG 2.5.3) and the trigger lacks `aria-expanded`/`aria-haspopup` [COULD · ClickUp `123kjkdgyjh`]
- **A11Y-019** — Product-detail thumbnails expose the active image only through CSS: the thumbnail `<button>`s in `eco-store-product-feature.component.html:76-90` mark the active one with classes only (`border-primary-400!`, `opacity-100`/`opacity-70`), and each is named `${name} thumbnail ${i}` (`:87`) — English in a Catalan store, counting from 0 (WCAG 1.3.1/4.1.2). Fix: `[attr.aria-current]` on the active button (**not** `aria-pressed` — a thumbnail selects, it doesn't toggle) + `products.selectThumbnail` key counting from 1 (ca/es/en) + spec + `vitest-axe`. Harvest ref Jules #1385 (swap its `aria-pressed` for `aria-current`); dupes #1405/#1528 closed. Related, not in scope: `plastik-shared-chip`'s `role` input defaults to `'status'` (`shared-chip.component.ts:37`), and the static `role="listitem"` on the tag chips (`:27-34`) lands on host and inner span → a listitem nested in a listitem. Not tried with a screen reader (merged in #1722). **Found and not fixed:** `activeThumbnailIndex` is a plain `signal(0)`, so the chosen thumbnail is not reset when the page moves to a related product (from reading the code) [SHOULD · ClickUp `123kjkdp4wv`]
- **A11Y-020** — Breadcrumb nav has no name and doesn't mark the current page: the `<nav>` in `eco-store-breadcrumbs.component.html:1` is a second anonymous navigation landmark, and the last item never carries `aria-current="page"` in either render branch (span `:42`, link `:26-29`). Fix: `common.a11y.breadcrumbsNavigation` key (ca/es/en) + `aria-current="page"` in both branches + spec/axe. Harvest ref Jules #1425 (check it covers the `routerLink` branch). Not tried with a screen reader (merged in #1724) [COULD · ClickUp `123kjkdp4ww`]
- **A11Y-021** — Mobile bottom nav (`libs/eco-store/core/layout/src/mobile-nav/`): the logged-in account menu (`mobile-nav.component.html:42-46`) is not keyboard-reachable — `matMenuTriggerFor` sits on the host and the inner `<a matButton>` has no `href`/`tabindex`, so below `md` (and at 400% zoom) profile/orders/logout are out of reach (WCAG 2.1.1/1.4.10, level A); render a real `<button>` when there is no `routerLink`. Cart (`:23-29`): the icon's `aria-hidden="false"` + `aria-label` make it read "Cistella Cistella", and nothing announces the count of the `matBadge`. Say it in an `sr-only` text next to the icon, not with `matBadgeDescription`: the badge sits on a `<span>` that takes no focus, and there Material puts the description inside the badge, which is `aria-hidden`. The `<nav>` has no name (`common.a11y.mobileNavigation`, key from closed #1457). Each link item is two tab stops: `RouterLink` also matches the `eco-mobile-nav-item` host and gives it a `tabindex` while `EcoMobileNavComponent` imports `RouterModule`. Minor: `type="button"` on an `<a>`, unused `active` input. Harvest ref Jules #1509 [SHOULD · ClickUp `123kjkdp4wx`]
- **A11Y-022** — Store-window chip on a closed store: its icon fell to 1.12:1 and Pa11y on `/botiga` blocked eco-store pushes in the evening. The cause was the OS dark mode, not the hour: the icon's `light-dark()` colour follows `color-scheme`, which the default «system» theme takes from the OS, while the chip's `dark:` classes need the `.dark` class, and macOS turns dark at night, when the store is closed. The chip icon now inherits the text colour and the `tertiary` type uses Material roles; Pa11y in dark mode with the store closed went from 2 of 2 failing to 0 of 2. Found by META-21 [SHOULD · ClickUp `123kjkdr15y`]
- **A11Y-023** — Focused control hidden under the fixed header and the mobile bottom bar (WCAG 2.4.11, AA): the shell scrolls inside `mat-sidenav-content`, which had no scroll padding, and the `scroll-padding-top: 120px` on `html` protected nothing. The scroller now has `scroll-pt-28` and, below `md`, `scroll-pb-24`, the room `main` and the footer already leave for the bars; the `html` rule is gone. A control placed under either bar and focused with Tab is scrolled clear at 1280, 640 and 320 px (it stayed covered before). Found by META-39 [MUST · ClickUp `123kjkdr25w`]
- **A11Y-024** — Avatar cropper positioned the crop area only by dragging (WCAG 2.5.7, AA). Left, up, down and right buttons move the image a twentieth of its zoomed size and stop, `aria-disabled` with focus kept, where its edge meets the crop area's edge. The transform is now in px and bound both ways (`transformChange`): a 30 px drag moved the image 95.6 px before and 30 px after, and a zoom no longer recentres a dragged image. Chrome, 600 × 400 image, 1280 and 360 px: bounds and the cropper's output match [MUST · ClickUp `123kjkdr25x`]
- **A11Y-025** — Profile name and phone turned autofill off (WCAG 1.3.5, AA). `eco-store-profile-feature-form.config.ts` now sets `autocomplete` `name` and `tel`, and the name's minimum drops from 8 to 2 characters, as the address form's recipient name («Ana Gil» was rejected). Specs fail on the old configuration and pass on the new one. Not covered: the new-email field of the email change form also has `autocomplete: 'off'`, possibly on purpose, left to the owner [SHOULD · ClickUp `123kjkdr261`]
- **A11Y-026** — In OS dark mode, text on fixed palette shades fell to 1.2 to 1.4:1 (WCAG 1.4.3): the cart summary's category label, the quantity unit «kg», the avatar initials. The `dark:` variant matched only `html.dark`; it now also matches the OS dark mode when `html` has no `.light`, and the avatar uses primary-container roles. 6.3, 8.48 and 6.68:1 in dark; `DARK_FIXED_SHADES` left the spec. [ClickUp `123kjkdr4vu`]
- **A11Y-027** — The terms note under the sign-in forms was 3.79:1 light, 4.46:1 dark (WCAG 1.4.3) because of `opacity-70`. Both footer notes of `auth-feature.component.html` drop the opacity: 8.46:1 light, 6.81:1 dark. `LEGAL_NOTE` left the suite, which passes 33 of 33. [ClickUp `123kjkdr4vv`]
- **A11Y-028** — Desktop header logo, cart and user buttons, and the rating link: their names leave out the visible text (WCAG 2.5.3): `tenant-link.component.ts:17`, `menu.component.html:92,101`, `menu.component.html:54`. Each name must start with its visible text. Found by META-40's suite (`HEADER_NAMES`, `RATING_LINK`). [ClickUp `123kjkdr4vw`]
- **A11Y-029** — The product chips nested two list items: the static `role="listitem"` set the chip's `role` input and also stayed on its host, so the inner span's `listitem` sat under another `listitem`, not under the `list` (WCAG 1.3.1). `eco-store-product-feature.component.html` binds `[role]` instead: only the span is a list item. `PRODUCT_CHIPS` left the suite, which passes 33 of 33. [ClickUp `123kjkdr4vx`]
- **A11Y-032** — Every product card of the catalogue adds to the cart with a button named «Afegir» (`products.quantity.add`), with no product in its name (WCAG 2.4.6, 4.1.2): `eco-store-product-quantity.component.html:1-9`. The name must start with «Afegir» and add the product. Found by META-66's suite (`CATALOGUE_ADD`). [ClickUp `123kjkduf1w`]
- **A11Y-033** — Every line of the cart has a remove button named «Eliminar element de la cistella» (`cart.summary.removeItem`), as A11Y-018 had in llecoop (WCAG 2.4.6, 4.1.2): `cart-product-card.component.html:77-78`. Fix: a key with the product name. Found by META-66's suite (`CART_REMOVE`). [ClickUp `123kjkduf1x`]
- **A11Y-035** — Product detail: the selected thumbnail is not reset when the page moves to a related product (read in the code while porting A11Y-019, not reproduced). The component keeps the index of the image, so the new product opens on the image at that index, or on none if it has fewer, and `aria-current` marks a thumbnail that is not the first. Fix: reset the selected image when the product changes. Done when it was reproduced first (third image, then a related product with one image), the related product opens on its first image with `aria-current` on its first thumbnail, and a spec checks it. [ClickUp `123kjkduf2b`]
- **A11Y-036** — Profile addresses: every address has the same «default», «edit» and «delete» button names (`profile.addresses.{setDefault,edit,delete}.label` in `eco-store-profile-addresses-feature.component.html`; WCAG 2.4.6, 4.1.2). The suite does not fail because its fixture shows one address. Fix: each name carries the alias or first line of the address, as an ICU parameter. Done when the fixture of `apps/eco-a11y-e2e` shows two addresses, `repeated-name` passes with no known entry, and a spec checks a name with the address in it. Found by META-66. [ClickUp `123kjkduf2c`]
- **A11Y-037** — Categories: the list cannot be used with the keyboard and its entries are not links (WCAG 2.1.1, 4.1.2, level A). The entries take the focus, but only a click opens `/botiga/<category>`; after it the focus falls to the page body. Measured in Chrome at 320 and 1280 px, 2026-12-24. [ClickUp `123kjkduffa`]
  - **Cause:** in `eco-store-products-sidenav-feature.component.html` every entry is a `<mat-list-item role="listitem" routerLink>`, and on an element that is no anchor `RouterLink` only adds `tabindex="0"` and a click listener.
  - **Fix:** real links, `<a mat-list-item [routerLink]>`, inside a valid list, such as the `<ul><li><a>` of `eco-admin-nav-panel.component.html`. The link must not keep `role="listitem"`; the active entry keeps its `aria-current`.
  - **Done when** Enter opens a category at both widths and the browser can open one in a new tab; each entry is a link with its name in the accessibility tree; the focus does not end on the body; a test in `apps/eco-a11y-e2e` opens a category with the keyboard; and no other template has a `routerLink` on an element that is not `<a>` or `<button>` (not searched yet), ideally with a rule in `yarn eco-conventions:check`.
- **A11Y-038** — Mobile side menu: the focus is lost on opening and closing, and Escape fails right after opening (WCAG 2.4.3, 4.1.2, level A). At 320 px opening it leaves the focus on the page body, Escape does nothing until the user presses Tab, and closing it leaves the focus on the body again. The open menu has no role and no name. Measured in Chrome, 2026-12-24. [ClickUp `123kjkduffb`]
  - **Cause** (`libs/eco-store/core/layout/src/layout.component.html`): the sidenav has `[autoFocus]="false"`; and the header is drawn outside the container while the menu is closed and inside `mat-sidenav-content` while it is open, so opening the menu destroys the button that opened it.
  - **Fix:** let the menu take the focus as it opens, keep the same header element in both states, and make the menu a dialog with a translated name while it covers the page, as `eco-admin-layout.component.html` does. The name needs a new key in the three languages. In the same change, «Página» becomes «Pàgina» in the two paginator names of `ca.json`.
  - **Done when** at 320 px Enter opens the menu with the focus inside, Escape closes it at once and the focus goes back to the button; the open menu is a dialog with a name; at 1280 px nothing changes; and a test in `apps/eco-a11y-e2e` covers it.
- **A11Y-039** — «Afegir»: the focus is lost when the button turns into the quantity selector (WCAG 2.4.3, A): it falls to the page body until the next Tab. Measured in Chrome at 320 and 1280 px, 2026-12-24. Same component as A11Y-032, worth doing together. [ClickUp `123kjkduffc`]
  - **Fix** (`eco-store-product-quantity.component.html`): when the button that disappears had the focus, move it to the control that takes its place, and back to «Afegir» when the quantity returns to 0.
  - **Done when** Enter on «Afegir» leaves the focus on a control of the same product at both widths; taking the quantity back to 0 leaves it on «Afegir» (not measured yet); the focus does not move when the quantity changes from somewhere else, such as the cart; and a spec covers both directions.
- **A11Y-043** — Change password: no field names the account, so a password manager may save the new password without its username, or on another account. Browsers advise the field; WCAG does not require it. Fix in `access-security-password-form.config.ts`: a hidden input with `autocomplete="username"` and the email of the account, with the documented exception of `yarn eco-conventions:check`. Done when a password manager offers to update the entry of the account that is signed in. [ClickUp `123kjkdufm8`]
- **A11Y-044** — Cart: nothing announces that it is loading, and the category titles are not headings. The skeletons of the first two steps are hidden from screen readers with no polite region, and the title of each category is a `span`. Found in the review of BUG-022, 2026-12-24. [ClickUp `123kjkdufum`]
  - **Where:** `cart-shipping.component.html` and `cart-summary.component.html`. 13 templates of `libs/eco-store` have a skeleton (`animate-pulse`): look for the same gap in the others. Pattern: `eco-admin-allowlist.component.html`.
  - **Fix:** outside the `@if` blocks, a `sr-only` paragraph with `role="status"` that holds `common.a11y.loading` (already in the three languages) during the first load and nothing afterwards; the title of a category becomes an `h3` with the same classes.
  - **Done when** a screen reader announces the first load once in each of the two steps; the categories are headings and no level is skipped; and the other skeletons of eco-store announce their load, or a task covers them.
- Pending findings of the Phase 0 audit (A11Y-001 and A11Y-002: 200% zoom and the mobile tenant button), to fix once that audit is done [ClickUp `86c9uq9r0`]
- Playwright and axe suite: `yarn eco-a11y:e2e` (`apps/eco-a11y-e2e`, META-40), run by the pre-push and `eco-a11y.yml`

### i18n

- `LOCALE_ID` hardcoded to `'ca'` — register `localeEs` / `localeEn` if formatting in those needed
- **I18N-001**: hardcoded string audit; `yarn i18n:validate` [ClickUp `86c9uq8kx`]

### Tech debt

TECH-01, TECH-26 and TECH-27 are shared: [`libs/eco/TASKS.md`](../../libs/eco/TASKS.md).

| ID | Description | MoSCoW | ClickUp |
| --- | --- | --- | --- |
| **TECH-02** | Modernize `libs/shared/*` to Angular 21 (already on develop; residual cleanup landed) | SHOULD | `86c9y6upw` |
| **TECH-03** | Optimize `libs/shared/util/objects` (O(N²)→O(N) `reduce`, drop O(N) alloc in `isEmpty`, native `Object.values()`) | SHOULD | `86ca226tz` |
| **TECH-04** | Optimize `libs/shared/util/latinize`: ASCII-only regex (`/[^\x00-\x7F]/g`) + fix Cyrillic `А` casing bug + add spec | SHOULD | `86ca59u10` |
| **TECH-05** | TECH-03 follow-up: convert remaining `libs/shared/util/objects` `reduce` fns to `for…in` | COULD | `86ca59u6d` |
| **TECH-06** | TECH-03/05 follow-up: optimize `areObjectEntriesEqual` (`libs/shared/util/objects`) — `Object.keys().every()` → two `for…in` loops guarded by `hasOwnProperty`, dropping the key-array allocations + closure per call; behaviour-preserving | COULD | `86ca5gpy1` |
| **TECH-07** | Cache system timezone in `SharedUtilFormattersService`: the 3 date formatters recomputed `Intl…resolvedOptions().timeZone` inline per call; now cached once as a `readonly #timezone` field. Behaviour-identical. PR #1198 supersedes Jules drafts #1192/#1194/#1197. Done 2026-06-27 | COULD | `86ca8m6aj` |
| **TECH-08** | Optimize `BytesToSizePipe` (`libs/shared/util/bytes-to-size`) — cached `Math.log(1024)` as `LOG1024`, dropped `parseInt(String(…))` round-trip, precomputed `POWERS` table for Bytes…TB. Behaviour-identical (PR #1155). Done 2026-06-21 | COULD | `86cac31nm` |
| **TECH-09** | `latinize()` ASCII fast-path early-return (`libs/shared/util/latinize`) — skips `.replace()` + map lookup for pure-ASCII input; **distinct** from TECH-04's regex narrowing. Behaviour-identical (PR #1163). Done 2026-06-21 | COULD | `86cac31p6` |
| **TECH-10** | Centralize notification dedup + max-concurrent + array-leak fix in the shared layer (`libs/shared/notification/*`); add a `provideNotificationConfig` surface (per-type duration, position, `maxConcurrent`) honoured by both hot-toast and mat-snackbar. `notificationStore.show()` dedups by `groupKey`, caps + moves an updated group to the top (in place only when newest **and** same type). Reordered `create()` to `(message, type, options?, parameters?)`. Migrated generic PocketBase/Firebase CRUD + llecoop `order-list` callers to `groupKey`s. Per-app config: eco-store 3 + `provideHotToastConfig`, llecoop + nasa-images 1. Supersedes the BUG-004 debounce. Done 2026-06-24 | SHOULD | `86cadqxva` |
| **TECH-11** | Optimize `deepClone` + `escapeHtml` in `libs/shared/util/objects` — `deepClone` swaps `obj.map()`/`Object.keys().forEach()` for a manual indexed `for` loop + `for…in` guarded by `hasOwnProperty` (and drops the redundant trailing `typeof === 'object'` guard); `escapeHtml` (SEC-01 escaper) hoists its `map`+regex to module scope and adds a non-global `RegExp.test()` fast-path (return input unchanged when no special chars). Behaviour-identical (kept `escapeHtml` strict — no `typeof` guard). Distinct from TECH-03/05/06. PR #1202 supersedes Jules #1183. Done 2026-06-27 | COULD | `86cadtm4h` |
| **TECH-12** | Do not boot PocketBase in the pre-commit for commits with no eco code: `.husky/pre-commit` skips the boot and `eco-store:pb:export` when the commit stages no file its `ECO_FILES` matches (Markdown aside) and `pb_schema.json` is not staged, because the export never joins such a commit. Accepted cost: that commit does not warn that the live schema differs from the branch. A commit with eco code exports as before, and a schema-only change needs a manual `yarn eco-store:pb:export` and `ALLOW_SCHEMA_ONLY=1`. Out of scope since 2026-12-16: the lint half, done by META-12 (PR #1568), and a self-hosted remote cache. | COULD | `86caf7c8y` |
| **TECH-13** | Optimize `libs/shared/util/formatters` hot path: `#getValueFromRow` runs `split('.').reduce()` per table cell — add a fast-path for simple keys, a `Map` cache for split nested paths and a manual loop; drop the per-call config-object spreads in `SharedUtilFormattersService` (direct access + nullish coalescing). Behaviour-identical; sibling to TECH-07/11. Harvest ref Jules #1217 — still the only draft touching **both** files (round-9 dupes #1261/#1265/#1268/#1270/#1272/#1274 closed; round-7 #1203/#1205/#1211/#1214/#1223 closed). **Round 11:** #1217 now ships specs for both files, but its blobs are stale — port by hand: code from closed #1379 (current base, module-level `PATH_CACHE`), specs from #1217; drop #1217's `TASKS.md` hunk and fix the spec's `null as any` and the `customFormatter` type gap. Round-11 dupes closed: #1345/#1379/#1392/#1417/#1423/#1438/#1468/#1483/#1485/#1491/#1505/#1516/#1517 (#1516's guards change behaviour). Optional extras, not done in #1715: the `sortingDataAccessor` dotted-path split from #1491 (keep today's result when an intermediate segment is a primitive) and a pre-sanitized icon cache in `booleanWithIconFormatter` (as in #1438/#1468). Most-regenerated cluster in the repo (28 dupes closed over 4 rounds) | COULD | `86cajqpt6` |
| **TECH-14** | Adopt `isEmpty` (`shared/util/objects`) at the emptiness checks that still allocate a full key/entry array. **The `isEmpty` rewrite itself already landed with TECH-03/05** — only adoption remains. 6 original sites (`eco-store-tenant.store:409,423`, `eco-store-tenant.utils:164,167,174`, `with-pocketbase-params.store:108`) **+ 7 more added by round-9 triage**: every llecoop `getFilterConditions` does `Object.entries(filter).length > 0` (`category`/`order-list`/`user-order`/`product`/`cart user-order`/`user-order-product`/`user` fire services) — 13 in total. Optional hardening: `Array.isArray()` O(1) path (also cross-realm correct) + prototype guard so `Object.create(null)` reports empty. ⚠️ **Class instances must keep returning `false`** — several closed drafts (#1249, #1263) dropped the constructor guard for a bare `typeof obj === 'object'`, which makes `isEmpty(new Date())` return `true`; reject that. Sibling to TECH-03/11. Harvest ref **promoted #1219 → #1247** (#1219 covers only 6 of 13 sites; #1247 covers all 13, keeps the prototype guard, adds a spec). Dupes closed: #1219/#1229/#1231/#1234/#1237/#1240/#1242/#1249/#1252/#1255/#1256/#1260/#1263 (round 7: #1210). Round 11: #1247 stays, no new dupes; line refs re-verified on `develop`. **Found and not fixed:** `libs/llecoop/user-order/cart/data-access/src/user-order-fire.service.ts`, one of the 13, is dead code: its `index.ts` does not export it, nothing imports it and it does not compile (`tsc` on the `tsconfig.lib.json` of the library, 2026-12-25) | COULD | `86cajqptd` |
| **TECH-15** | `SharedButtonUiComponent` follows its own contract: `disabled?: boolean \| Observable<boolean>` (`button.ts`) is unwrapped with `\| returnAsObservable \| ngrxPush`, like every other observable-typed field of the template (bound raw, an Observable is a truthy object and disables the button for good). `type: 'link'` has real disabled semantics (`<a>` has no `disabled`): no `href`, `aria-disabled`, `tabindex="-1"`, `role="link"` so it stays a link with an allowed `aria-label`, and a visual affordance, all absent when enabled. The decorative `svg-icon` carries `aria-hidden` (angular-svg-icon 19.1.1 sets it only when `svgAriaLabel === ''`; `MatIcon` already does by default). The nasa-images header button declares no `doAction`: `ButtonConfigAsLink` has none, only the `<button>` branch calls it, and the `<a>` already opens the link with `rel="noopener noreferrer"`. ⚠️ **No live consumer** of `disabled`: the only workspace user is that header button, a static link. **Rejected:** `aria-hidden="true"` on the text `<span>`: `aria-label` already overrides that text, and with an empty `ariaLabel` the button would be left with no accessible name | COULD | `86cazpfwd` |
| **TECH-16** | `EcoStoreProductPriceComponent` builds its `Intl.NumberFormat('ca-ES', …)` once, as a module constant (locale and options are fixed, so there is no risk), and its seven members (`priceParts`, `containerClass`, `contentClass`, `priceClass`, `unityTypeClass`, `priceContainerClass`, `chipClass`) are `readonly computed()` signals, so a change detection pass of a product grid, a cart card or the detail page allocates nothing. Optional guarded extra, not done: a module-level `HumanizeUnitPipe` formatter cache keyed `${lang}_${int\|dec}` (#1495). It must not be an instance-level `Map` (a pure pipe gets one instance per binding and never re-runs on unchanged input, so it can't hit), nor carry the drafts' `\|\| 'en-US'` fallback (a locale regression in a ca-ES app). Drafts #1333, #1355, #1406, #1409, #1449, #1488, #1495, #1520, #1286, #1292 and #1294 were closed: #1409 adds a stray `coverage-summary.json`, #1520 makes the members public and renders `NaN` as "0,00 €", and their specs spy on `Map.prototype.get/set` globally, so none of them is harvested. The spec spies on `Intl.NumberFormat` and checks that a change of price or size builds none | COULD | `123kjkdgyjm` |
| **TECH-17** | Replace the impure `WithCartQuantityPipe` (llecoop user-order product list) with a facade `computed()`: `pure: false` makes it re-run on every CD pass returning `products.map(p => ({ ...p, quantity }))` — fresh identities feed `input.required` on OnPush `ui-user-order-product-card`, whose `Object.is` check then fails every pass → all N cards re-render + `totalPrice` re-evaluates on every keystroke/pagination/cart update (N ≤ 50/page). Memoized `computed()` in `llecoop-user-order-product-list-feature-facade.service.ts` with stable identities (only quantity-changed products get new refs); remove the pipe. First harvest ref **#1398** (round 11: facade `productsWithQuantity` `computed()`, deletes the pipe). Gaps: identities are not yet stable — use a `linkedSignal` over the previous value or a `WeakMap`, and assert with `toBe`; its spec imports a nonexistent `LlecoopUserOrderCartItem` (type-only). Closed: round 10 #1300/#1324, round 11 #1366/#1479/#1502/#1512 (a `Map` lookup inside the pipe — noise at this N, keeps the per-pass reallocation) and #1443 (memo inside the pipe). Sibling of BUG-008 | COULD | `123kjkdgyjn` |
| **TECH-18** | Done in PR #1629 (`9815b625`): the build asked the production PocketBase 7 times for a tenant named `localhost`; `injectIsBuildTimeRender()` stops it (0 requests, same prerendered HTML). Was: the production build sometimes times out prerendering an auth route on CI (`/accedir` in `ci.yml` 2026-11-23, `/recuperar-contrasenya` in `eco-a11y.yml` 2026-11-24): `AbortError` … `TimeoutError`. It fails every job that builds eco-store. Find what the render waits on (hypothesis: a remote call at build time, as `botiga/:category` had), then render without it or move those routes off `Prerender`; 10 clean builds in a row. | SHOULD | `123kjkdr4w5` |
| **TECH-21** | eco-store initial load: 3 kB left of its 900 kB budget. See the spec below | — | `123kjkdufm9` |
| **TECH-28** | Shipping form: the address and slot labels start from a translation key that does not exist. See the spec below | — | `123kjkdugm9` |
| **TECH-29** | Shop page titles: fallback keys that no language file has. See the spec below | — | `123kjkdugn1` |
| **TECH-30** | Remove 13 translation keys that nothing seems to use, and keep three of the BUG-051 list. See the spec below | — | `123kjkdugn2` |
| **TECH-31** | Hydrate on viewport for the footer and the product page: no `@defer` of the app has a `hydrate` trigger, so the server sends only their placeholders. Add it to the footer (`layout.component.html`) and to the technical information and related products (`eco-store-product-feature.component.html`); the opinions stay out, because they are sample reviews that search engines would index. The shop scrolls inside `mat-sidenav-content`, so try `scrollMargin` too. Measured on 2026-12-28 with mocked answers: with the trigger, those blocks are in the server HTML and the console shows no hydration error | — | `123kjkdujng` |
| **TECH-32** | The browser repeats the PocketBase requests that the server has just made: 3 on a category and 4 on a product (2026-12-28, mocked answers). `withHttpTransferCacheOptions` covers only `HttpClient`, and the PocketBase SDK uses `fetch`. Pass the public reads with `TransferState`: no record of a member, no key that could mix two cooperatives, and a test for both. Only the first read uses the transferred answer | — | `123kjkdujnh` |
| **AREF-12** | Remove the re-export shim of AREF-01: point the 43 eco-store imports of `@plastik/eco-store/entities` at `@plastik/eco/entities` and delete it. Only eco-store code changes. Its own low-priority task (owner, 2026-11-11); source: AP-0 row 0.3 of `apps/eco-admin/TASKS.md` | — | `123kjkdrgum` |

### TECH-21 — Initial load of eco-store

ClickUp `123kjkdufm9`. The initial load is 897.03 kB and the build fails at 900 kB (main 677.94 kB, styles 219.09 kB; branch of TECH-20, 2026-12-24). The warning is at 700 kB. On 2026-12-28 it was 878.2 kB (`f07bec0`).

- **Where to look:** `pocketbase-user-profile.store.ts`, 14.4 kB; the parser of ICU messages, about 43 kB; the global styles, 219 kB; the images of the shop (warning NG02961, more than 5 images with priority: `lcpImage` of `libs/shared/img-container/ui`).
- **eco-admin:** `MAT_FORM_FIELD_DEFAULT_OPTIONS` in `apps/eco-admin/src/app/app.config.ts` brings the form-field module into its initial load. Measured without it on 2026-12-28: 824.4 kB instead of 933.3 kB.
- **Done when** the initial load is at least 30 kB under the limit, or the budget is changed on purpose with its reason in the PR; and only the images of the first screen have priority, with NG02961 gone.

### TECH-28 — Shipping form: two labels start from a translation key that does not exist

ClickUp `123kjkdugm9`. When a cooperative offers both pickup and delivery, the form builds `cart.shipping.address.all.description` and `cart.shipping.slot.all.description`, and no language file has them; only `cart.shipping.method.all` exists. Read from the code on 2026-12-26: no member should see the key, because `setCustomLabelValue` replaces both texts in their `onInit` hook. The raw key would appear only if that hook stopped running.

- **Where** (`libs/eco-store/cart/feature/src/lib/eco-store-cart-steps/shipping/form/`): `getShippingLabel` and `setCustomLabelValue` in `cart-shipping-form.utils.ts`; the address and slot labels in `cart-shipping-form-fields.ts`. The method label does use `getShippingLabel`, and its key exists.
- **Fix:** give the two labels their first value from the same rule that updates them, and keep `getShippingLabel` for the method label only. Adding the two missing texts would hide the problem with texts that nobody reads.
- **Done when** no code path builds a `cart.shipping.<field>.all.*` key that the files lack, with a unit test for a cooperative with both methods; the three labels read the same as before with pickup only, delivery only and both, before and after changing the method; and the description texts that nothing uses after the change are gone from the three files. META-73 does not cover it: the key is built at runtime.

### TECH-29 — Shop page titles: fallback keys that no language file has

ClickUp `123kjkdugn1`. `EcoStoreCategoryRouteTitleService` (`libs/eco-store/core/router/src/lib/eco-store-category-route-title.service.ts`) returns `products.category` with no category in the route, and no language file has that key. No member should see it: the two routes that call it (`botiga/:category` and `botiga/:category/:slug`) always carry one. The ticket also names a second service, `EcoStoreCategoryProductTitleService`, which nothing used: its file was already gone from the library on 2026-12-30.

- **Fix:** give the service a fallback that exists, or none. Adding the text would hide the problem with a text that nobody reads.
- **Done when** no code in `libs/eco-store/core/router` returns a key that the files lack, the tab titles of a category and of a product read the same as before, and the README names only what the library exports.

### TECH-30 — Translation keys that nothing seems to use

ClickUp `123kjkdugn2`. BUG-051 listed 16 keys of eco-store that seemed unused and closed without removing any (`apps/eco-store/public/i18n/{ca,es,en}.json`).

- **Keep three**, built at runtime from `featureName: 'orders'` in `eco-store-orders.store.ts`: `orders.delete.success`, `orders.getOne.notFound` and `orders.delete.error`.
- **Candidates to remove (13):** `common.edit`, `common.add`, `common.remove`, `common.submit`, `common.update`, `common.address.default`, `common.error.image`, `store.pageTitle`, `products.total`, `products.storeClosed`, `shared.language.ca`, `shared.language.es`, `shared.language.en`. On 2026-12-26 a text search found none of them written whole nor in a template string; it does not see a key joined with `+` or one that comes from PocketBase, so confirm each by hand.
- **Done when** each of the 13 was searched for as a dynamic key too, and removed from the three files or kept with its reason in the PR; the three `orders.*` keys are still there; and `yarn i18n:validate` passes. The report of unused keys of META-73 can confirm the list; this task does not wait for it.

### Security

SEC-09, SEC-10 and SEC-11 are shared: [`libs/eco/TASKS.md`](../../libs/eco/TASKS.md).

| ID | Description | MoSCoW | ClickUp |
| --- | --- | --- | --- |
| **SEC-01** | XSS: `escapeHtml` in `SharedUtilFormattersService` (`defaultFormatter` + `booleanWithIconFormatter`) — HIGH | — | `86ca59u6g` |
| **SEC-02** | Reverse-tabnabbing: `rel="noopener noreferrer"` on all `target="_blank"` links (workspace-wide) — MEDIUM | SHOULD | `86ca59u43` |
| **SEC-03** | XSS: `SharedConfirmFeatureComponent` (`shared-confirm-feature.component.ts`) — escape user-controlled `translate` params via `escapeHtml` before `bypassSecurityTrustHtml`; template markup stays trusted — HIGH | — | `86ca5gpx8` |
| **SEC-04** | Harden `NotificationUiMatSnackbar` — swap `[innerHTML]="data.message"` for `{{ }}` interpolation, removing the HTML sink. **Defense-in-depth only** (Angular auto-sanitizes plain `[innerHTML]`; render path applies no `translate` pipe, so `message` is _not_ pre-translated; consumers are nasa-images + llecoop, eco-store uses the separate `hot-toast` UI). LOW. Supersedes Jules draft #1161 | COULD | `86cac31md` |
| **SEC-05** | Escape dynamic content before `bypassSecurityTrustHtml` in **llecoop** `order-list` table/dialog configs (`order-list.util.ts` delivery labels, `order-list-feature-list-table` activate/pause/cancel dialogs on `order.name`, the 3 resume/detail `${name}${info}…` configs). Unlike SEC-04, `bypassSecurityTrustHtml` **disables** sanitization → real sink; data is admin-controlled (order/product names) so MEDIUM not HIGH. **Done 2026-06-24** — applied `escapeHtml` (SEC-01) to every dynamic value, null-guarded (`?? ''`, `String()` where `name` is `string \| LocalizedFields`) so escaping can't throw; markup stays trusted. Also hardened **2 sibling order-name `LINK` cells** the enumeration missed (`order-list-user-order-feature-list-table`, `user-order-feature-table`) — same `[innerHTML]` render path. Added an `<img onerror>` escaping spec. Harvest from Jules #1184 (superset; #1181 closed as subset) | SHOULD | `86cadtkav` |
| **SEC-06** | XSS: escape dynamic values in **llecoop** list-facade `.confirm()` dialog **messages** — 6 facades (category/order-list ×3/product/user + `user-feature-table.config`) interpolate record data (names, user **emails**) into the message string; `SharedConfirmFeatureComponent` passes it through `translate.instant()` + `bypassSecurityTrustHtml`, and SEC-03 only escaped the _params_, never the message. A registered user controls their own email → executes in the admin's session — HIGH. **Done 2026-07-04** — `escapeHtml` (SEC-01) at all 7 call sites, `String()` where `name` is `string \| LocalizedFields`; escaped at call sites (the message param intentionally accepts trusted HTML). 7 specs: `<img onerror>` escaped + delete/setAdmin gated on confirm. Adversarial sweep: no other unescaped `.confirm()` message; residuals routed to SEC-07 (SafeHtml `translate.instant` TypeError) + SEC-08 (re-rated MEDIUM). Harvest ref Jules #1207 (dupes #1204/#1209 closed; #1207 closed 2026-07-05 post-merge) | MUST | `86cajqprd` |
| **SEC-07** | XSS: `SharedConfirmFeatureComponent` non-string translate params (SEC-03 residual) — the `typeof value === 'string'` guard lets object/array params through unescaped; ngx-translate stringifies them into the `bypassSecurityTrustHtml` output. Fix: `escapeHtml(String(value ?? ''))` for all params, drop the guard; spec with an array-wrapped payload — MEDIUM. **Scope extended by SEC-06 review (2026-07-04):** the same component calls `translate.instant(this.data.message)` with no type check — a `SafeHtml` message throws `TypeError: key.split is not a function` (verified vs ngx-translate 17 + empirically), breaking the 3 admin dialogs that pass `bypassSecurityTrustHtml` messages ('Iniciar nova comanda', activate/pause, cancel); introduced in `cebf0ec1`, not SEC-03. Fix: skip `instant()` for non-string messages. Harvest ref **promoted #1218 → #1262** by round-9 triage: #1218 (`+1/-4`) implements only the params half and would have shipped the task incomplete; #1262 covers both halves with a 40-line spec. Dupes closed: #1218/#1227/#1232/#1239/#1243/#1251/#1253/#1271 (round 7: #1212). #1251/#1253 also mixed in SEC-08's config files — implement those there. **Round 11:** #1262 stays (reword its inaccurate "ICU" comment on harvest); 11 closed — dupes #1359/#1455/#1478/#1486/#1489/#1500/#1504/#1527, plus #1441/#1476/#1498, which re-wrap a `SafeHtml` message in `bypassSecurityTrustHtml` and render the "SafeValue must use [property]=binding" text. Don't trust dupe specs built on fake `SafeHtml` objects | SHOULD | `86cajqprk` |
| **SEC-08** | Escape `LlecoopProductBaseUnitTextPipe` output before `bypassSecurityTrustHtml` in `user-order-detail-table-form.config:84` + `user-order-feature-resume-table.config:36→48` (SEC-05 residual — its spec listed `${unit}` as a sink but the shipped fix left the pipe output raw; pipe interpolates `unit.base` unvalidated, `number` typing is compile-time only). ~~LOW~~ **Re-rated MEDIUM by SEC-06 review (2026-07-04)**: verified end-to-end — the resume sink renders order-cart records **any authenticated user can write** via direct Firestore call (rules validate no field types) and admins can read any order → stored XSS in admin context. Fix at both call sites, NOT inside the pipe (also used as a plain-text binding in `ui-user-order-product-card` — would double-encode). Harvest ref **promoted #1220 → #1259** by round-9 triage: identical config changes at both sinks but adds the two spec files (+58/+55) the acceptance criteria require (ignore its stray `sentinel.md`). Dupes closed: #1220/#1235/#1236/#1248/#1254/#1257/#1264/#1269 (round 7: #1224); #1235/#1248/#1269 patch only one of the two sinks. **Round 11:** #1259 stays; 23 closed — 20 identical copies, #1510/#1511 (out-of-scope `DEFAULT_TABLE_CONFIG` hoist), #1519 (escapes inside the pipe → double-encodes `ui-user-order-product-card.component.html:31`). No other unescaped llecoop sink found | SHOULD | `86cajqprw` |

### Ops / Release

OPS-05 and OPS-06 are shared: [`libs/eco/TASKS.md`](../../libs/eco/TASKS.md).

| ID | Description | MoSCoW | ClickUp |
| --- | --- | --- | --- |
| **OPS-01** | Setup production deploy pipeline | MUST | `86c9uq9rd` |
| **OPS-02** | Grant `pull-requests: write` to `claude-code-review.yml` workflow | — | `86c9y6xyb` |
| **OPS-03** | Migrate PocketBase staging hooks deploy (`pocketbase-schema.yml`) from FTP to SFTP | — | `123kjkdp4ht` |
| **META-03** | Fix repo coverage badge update | — | `86c9uqa1j` |
| **META-05** | Phase 1: read-only `/sync-eco-store-tasks` diff command (ClickUp ↔ TASKS.md automation foundation) | — | `86c9uwmzf` |

### Research / Marketing (not dev)

| ID                  | Description                                    | Notes     | ClickUp     |
| ------------------- | ---------------------------------------------- | --------- | ----------- |
| **MKT-research-01** | Estudi de cooperatives de consum (competitors) | Discovery | `86c9uqa10` |

### Multi-tenancy

- Storage keys tenant-scoped: cart uses `${tenant.normalizedName}-cart-v1`
- Tenant resolution at app init via `ecoStoreTenantStore` + `provideAppInitializer`

---

## Open decisions

| ID | Question | Owner | ClickUp | Notes |
| --- | --- | --- | --- | --- |
| **Q-01** | Reactions on reviews (VAL-03) in v1? | PO | `86c9uq9yv` | Decided in VAL-03 |
| **Q-04** | LLM provider for HLP-01 | PO + Tech Lead | `86c9uq9za` | Decided in HLP-01 |
| **Q-05** | Direct messaging: in-house vs third-party | PO | `86c9uq9zf` | Decided in HLP-02 |
| **Q-06** | Tags: fixed list per tenant vs free-form | PO + Superadmin | `123kjkdrguq` | Decided in B-18 (eco-admin `REQUIREMENTS.md` §5.3) |
| **Q-07** | SMS provider for NOT-06 | PO | `86c9uq9z2` | Decided in NOT-06 |
| **Q-08** | PDF export: client-side or PocketBase hook | Tech Lead | `86c9uq9ye` | Decided in EST-04 |
| **Q-10** | Cookie consent: CMP vs in-house | Tech Lead + Legal | `86c9uq9qk` |  |
| **Q-11** | Featured products: manual / dynamic / both | PO | `86c9uq972` | Decided in INI-04, which starts with the manual mode |
| **Q-13** | Reviews data model: dedicated collection or JSON on `products`? | Tech Lead | `86c9uq9h3` | VAL-01. Recommendation: a dedicated `reviews` collection |
| **Q-14** | Wishlist data model: dedicated `wishlists` collection or JSON on `users`? | Tech Lead | `86c9uq9gx` | BOT-07. Recommendation: a dedicated `wishlists` collection |
| **Q-15** | Clarify scope of `86c8cjgj6` "add tags store" | PO | `86c9uqa1w` |  |

---

## 🧭 META — Meta-tasks

### META-02 — Remove `NOT_REGISTERED` enum value (`86c9uq8k3`)

`users.membershipStatus` now has 4 values (`TRIAL`, `ACTIVE`, `INACTIVE`, `SUSPENDED`), matching `PocketBaseMembershipStatus` and CLAUDE.md. Verified 0 staging users held `NOT_REGISTERED` before removal. Applied on the local PB instance; `pb_schema.json` syncs to staging via `pocketbase-schema.yml` on merge to `develop`.

### META-03 — Coverage badge fix

ClickUp `86c9uqa1j`. Workflow at `.github/workflows/ci.yml` writes to a Gist; badge endpoint not updating. Investigate.

### META-05 — ClickUp ↔ TASKS.md automation (Phase 1 of 4)

ClickUp `86c9uwmzf`. Internal tooling — first slice of a multi-phase workflow that keeps `TASKS.md` and ClickUp in sync. Phase 1 is a **read-only** slash command `/sync-eco-store-tasks` that diffs both sides (TASKS.md vs ClickUp list `901521018763`) and outputs a three-section report (only-in-TASKS, only-in-ClickUp, status mismatches). No writes. Validates API token, IDs, and the PRD-ID-as-bridge matching assumption before later phases add hooks/Actions that write.

**Later phases (separate tasks):** Phase 2 = PostToolUse hook on TASKS.md edits creates in ClickUp; Phase 3 = GitHub Action on PR merge sets ClickUp status to done; Phase 4 = local `post-merge` git hook reconciles checkboxes on `git pull`.
