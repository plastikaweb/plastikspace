# Eco Store — TASKS

> **Specifications of the eco-store tasks.** Which tasks exist, their status, priority, order and blocks live only in ClickUp: the «Eco Store» list (`901521018763`), and «Eco Shared» (`1200240000011187`) for work both eco apps need.
>
> Companion to:
>
> - **PRD v1.8** (the master) — lives at `/Volumes/Feina/Projects-modeling/eco/eco-store/ecostoreprdv1_8ca.pdf`
> - **`apps/eco-pocketbase/POCKETBASE.md`** — backend workflow & scripts
> - **`apps/eco-store/CLAUDE.md`** — app-specific guidance for AI agents

---

## How to use this document

- **One task per PRD ID** (`INI-01`, `BOT-05`, etc.). When a PRD ID is atomized (e.g. `PRV-02a/b/c`, `PRV-04a/b/c/d`), each sub-ID is its own task.
- **No state here**: no status mark, no list of what is next, no version history. `yarn tasks:check` fails on them, and on a task row without its ClickUp ID. Git keeps the history of this file.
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
| `users` | `emailVisibility` backfill + create-hook | Hook + data backfill | eco-admin B-11 | Auth collection hides `email` unless `emailVisibility=true`; the TA member list needs it (or a mirrored field) |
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
| `orders` | `tax` — drop `max` | Number (keep `min: 0`) | **BUG-010** | Field holds a currency amount, not a rate; `max: 100` rejects any order whose VAT exceeds 100 € |

### Already in schema

| Collection | Field | Notes |
| --- | --- | --- |
| `tenants` | `shortName` | Present (text, max 12; PWA `short_name` — BUG-003) |
| `users` | `membershipStatus` | Present (4 valid values after META-02) |
| `users` | `trialEndsAt` | Present (nullable date) |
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
| **BUG-010** | `orders.tax` capped at 100 — blocks large orders | — | `123kjkdp1wa` | `orders.tax` is declared `{min: 0, max: 100}` but stores a currency **amount**, not a rate → checkout is rejected once cart VAT exceeds 100 € (~476 € subtotal at 21%). `carts.tax` is unbounded. Schema-only fix: drop `max`, keep `min: 0`. See spec below |
| **BUG-011** | `tenant_addresses.zip` pattern has literal slashes — valid zips rejected | MUST | `123kjkdp22w` | `pb_schema.json:2466` stores `/^(0[1-9]\|[1-4]\d\|5[0-2])\d{3}$/`; PocketBase patterns are bare regex, so the slashes are matched literally and every real zip fails. The other two copies of this province-aware pattern (`user_addresses` l. 2030, `user_fiscal_profiles` l. 3211) are stored without slashes and work. Fix: drop the slashes. **Blocks** ACFG-08 (eco-admin TASKS 4.5); the tenant-isolation suite lifts the pattern in its `WORKAROUNDS`, so the SEC-10 pin test does not wait on it. B-10, BUG-011 and SEC-10 all touch `tenant_addresses`: read together |
| **BUG-012** | `x-bypass-hooks` guard is inert in `normalize_user_name` / `on_create_order` — fix with a superuser gate | SHOULD | `123kjkdp22x` | Both hooks read `e.httpContext` (`normalize_user_name.pb.js:5`, `:29`; `on_create_order.pb.js:8`), which does not exist, so the header is silently ignored. Fix: read `e.requestEvent.request` and honour the header only when `e.requestEvent.hasSuperuserAuth()`, as `validate_fiscal_profile.pb.js` does. A path-only fix opens order-total tampering: see the PRV-04d known follow-up below |
| **BUG-013** | `areObjectEntriesEqual` treats different keys as equal when the values are `undefined` | COULD | `123kjkdp4uy` | `libs/shared/util/objects/src/util-objects.ts:179` compares `prev[key] !== curr[key]` and the key counts, but never checks that `key` is an own key of `curr` → `areObjectEntriesEqual({ a: undefined }, { b: undefined })` is `true`. Consumers: `with-pocketbase-params.store.ts:138-140`, `pocketbase.features.ts:96`, `store-firebase-crud-feature.ts:486` (worst case: a reload skipped on a filter swap between two `undefined` keys — both mean "no filter", hence COULD). Fix: `hasOwnProperty` check on `curr` inside the loop + spec. Harvest ref Jules #1427 |
| **BUG-014** | llecoop translates only the shared table's control keys — every other shared `\| translate` renders raw keys | SHOULD | `123kjkdp4wy` | `apps/llecoop/src/app/app.config.ts:87-93` wires `TranslateHttpLoader` (`/i18n/`, lang/fallback `ca`), and `apps/llecoop/public/i18n/ca.json` holds only the four `common.*` keys of the shared table (A11Y-012) and the two of the skip link (A11Y-013) → every other `\| translate` inside llecoop returns the key. Visible on the cms-layout theme toggle (likely — not checked in a browser). **Blocks** the hardcoded-string → i18n-key moves in shared libs (A11Y-015/018) unless their keys go into that file: today those strings show in Catalan, after the move they would show as raw keys. Options: (a) add the remaining shared `common.*` keys to that `ca.json`; (b) drop ngx-translate from llecoop and pass labels via inputs. Step 1: confirm on staging. No Jules draft covers it |
| **BUG-015** | `phoneValidator` rejects `+34` / spaced numbers and non-Spanish mobiles | SHOULD | `123kjkdpxvy` | The shared `phoneValidator` (`libs/shared/form/util`) is `/^[6-9]\d{8}$/`; the schema has no pattern. Blocks `user_addresses.phone` (schema 9–14) and the basic-profile `users.phone` (schema unbounded, form required). Form `maxLength: 15` ≠ schema max 14 → strip spaces before persisting or move the schema max. Shared with llecoop (`validation: ['phone']`): cross-app pass. See the 2026-07-21 audit note below |
| **BUG-016** | Password fields truncate silently past 25; make 25 the one visible limit, server included | SHOULD | `123kjkdpxvz` | **Ruled 2026-11-20 (Carlos): 25 characters is the limit everywhere, forms and server**; raising it is out (NIST's 64 weighed and not taken). `input-password-with-visibility-type.component.html` binds `[maxLength]="props.maxLength \|\| 25"`, so the browser cuts a longer paste with no message. Fix: drop the `maxlength` attribute and keep the Formly `maxLength: 25` validator, so a longer value shows `common.form.error.maxLength`; set `users.password` max 25 through the instance and export (schema has min 8, no max). A password longer than 25 set outside the forms cannot log in and goes through `/recuperar-contrasenya`, which eco-admin also has since AP-0 0.7b; the admin login reads the same config. Lands before PRV-05b's `/registre`. llecoop: discontinued, out of scope |
| **BUG-051** | Three translation keys that no language file has, and 16 that nobody seems to use | — | `123kjkdug6y` | Read from the code, not seen in the browser: `cart.shipping.unavailable.headTitle` (tab title of the cart's `pendent` page), `common.notification.close` (button of the notification when the categories fail to load) and `auth.confirmEmailChange.loading` (a loading text, if it ever shows). The ticket lists the 16 candidates; search each one as a dynamic key too before removing it. META-73 makes the validator catch them |

### BUG-001 — Cart merge on login (BOT-05)

Manual test checklist (run on local, `el-llevat.test` tenant, throwaway user):

- [x] Anonymous adds 2 products → login → both appear in `/cistella` and PocketBase
- [x] Anonymous A x2 → login (user has A x1) → final quantity is 3 (single line, no dup)
- [x] Stale price → login → "Avís de canvi de preu" dialog + cart banner + "Pujada de preu" badge with previous price; totals recomputed
- [x] Add → logout → login → clean state, no doubling
- [x] Storage key uses `${tenant.normalizedName}-cart-v1` format (`el-llevat-cart-v1`); cleared after merge and on logout

### BUG-010 — `orders.tax` capped at 100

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

**Open verification — not done.**

- [ ] `orders` sorted `-tax`, `perPage=1` on staging/prod → record the max `tax` ever written (needs superuser read)
- [ ] If any order sits near 100 €, raise priority and check for silently failed checkouts in the PocketBase request logs
- [ ] Confirm the failure mode is a **400 rejection**, not a silent clamp to 100 (inferred from the schema reference, not executed against a running instance). A clamp would be worse: `subtotal + tax ≠ total` in the email and order history.

**Proposed fix** (schema-only; no application code changes):

1. Admin UI → `orders` → `tax` → **remove `max`**, **keep `min: 0`** (`carts.tax` should arguably gain the same `min: 0` for symmetry).
2. `yarn eco-store:pb:export` → `yarn eco-store:pb:diff` → commit `pb_schema.json`.
3. Merge to `develop` triggers `.github/workflows/pocketbase-schema.yml`, which syncs staging.

Do **not** hand-edit `pb_schema.json` — the pre-commit hook re-exports it from the live instance and would revert the edit.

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

Schema ready. ClickUp has both cycle and 24/7 mode tasks.

| ID | Description | MoSCoW | ClickUp |
| --- | --- | --- | --- |
| **PST-01a** | Cancel — cycle mode | SHOULD | `86c9uq9tu` |
| **PST-01b** | Cancel — 24/7 mode | SHOULD | `86c9uq9tx` |
| **PST-02** | Modify items in active order | SHOULD | `86c9uq9u6` (modify order subtask of EST-03) |
| **PST-03** | Return / exchange request | COULD | `86c9uqa06` |
| **PST-04** | Order status transition on `order_cycles` window change (backend hook). Its «locked» status is `EXPIRED`, so it also writes the state of eco-admin B-21 | SHOULD | `86c9uq9nw` |

---

## 4.7 VAL — Reviews

| ID         | Description              | MoSCoW | ClickUp     | Notes      |
| ---------- | ------------------------ | ------ | ----------- | ---------- |
| **VAL-01** | Publish rating + comment | SHOULD | `86c9uq9kq` | Needs Q-13 |
| **VAL-02** | Read reviews             | SHOULD | `86c9uq8hu` |            |
| **VAL-03** | Reactions to reviews     | COULD  | `86c9uq9yv` | Q-01       |

---

## 4.8 NOT — Notifications

| ID | Description | MoSCoW | ClickUp | Notes |
| --- | --- | --- | --- | --- |
| **NOT-01** | Order confirmation email | MUST | `86c9uq8h3` |  |
| **NOT-02** | Order status change email | MUST | `86c9uq9m7` |  |
| **NOT-03** | Restock notification | SHOULD | `123kjkdrgud` |  |
| **NOT-04** | Cycle opened email | SHOULD | `86c9uq9md` |  |
| **NOT-05** | Cycle closing reminder | SHOULD | `86c9uq9mu` |  |
| **NOT-06** | Channel preferences | COULD | `86c9uq9z2` | Q-07; superseded by PRV-09 for email |
| **NOT-07** | Request reply email (`on_request_reply.pb.js`) | MUST | `123kjkdrgtu` | Not in the PRD: the one hook eco-admin v1 needs. Contract in eco-admin `REQUIREMENTS.md` §5.6 (AREQ-07, AREQ-09). The reply to a request is no optional notification, so PRV-09 does not apply to it |
| **NOT-08** | Reply mail: no second planned-date line when the reply already states it | COULD | `123kjkdrqae` | Not in the PRD. The eco-admin reply dialog writes the planned day into the reply (AREQ-07) and `on_request_reply.pb.js` adds it again in a line of its own, so the default acknowledgment states the date twice in consecutive lines (seen in Mailtrap, 2026-12-06). Leave the hook's line out when the reply holds the same date written the same way, in the HTML and the plain-text part; the line about the date it replaces stays. The eco-admin hints that say the mail states the date apart (`requests.reply.dateHint`, `requests.reply.dayNotInText`) and AREQ-07 change with it |

---

## 4.9 MKT — Discounts & promotions

| ID         | Description                  | MoSCoW | ClickUp     | Notes             |
| ---------- | ---------------------------- | ------ | ----------- | ----------------- |
| **MKT-01** | Volume discounts             | SHOULD | `86c9uq9vr` |                   |
| **MKT-02** | Promo codes at checkout      | SHOULD | `86c9uq9vz` |                   |
| **MKT-03** | Featured / on-sale highlight | SHOULD | `86c9uq9w2` | Depends on INI-04 |

---

## 4.10 EST — Order history

| ID | Description | MoSCoW | Where | ClickUp |
| --- | --- | --- | --- | --- |
| **EST-01** | Paginated history | MUST | `libs/eco-store/orders/feature/list` | `86c9uq8g5` |
| **EST-02** | Filter & sort (status + product name) | MUST |  | `86c9uq8gf` |
| **EST-03** | Order detail page | MUST | `libs/eco-store/orders/feature/detail` | `86c9uq8gh` |
| **EST-04** | PDF export | SHOULD | Q-08 | `86c9uq9ye` |
| **EST-05** | Personal consumption stats | COULD |  | `86c9uq9yk` |
| **EST-06** | Per-order statistics calculation | SHOULD | likely a hook | `86c9uq9wy` |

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
- **A11Y-013** — Localize skip-link announcer: component already ships in eco-store and eco-admin `app.component` + llecoop `cms-layout`, but the `LiveAnnouncer` message is hardcoded Catalan (`'Has navegat al contingut principal'`) — wrong for es/en users. Translate keys ca/es/en; **no** second instance in `layout.component` (that part of Jules #1206 rejected). Harvest ref **promoted #1206 → #1435** (round 11: same i18n kernel on the current base); dupes #1206/#1365 closed. Fold in the visible link text too: it is hardcoded (`skip-link.html:8`) although `common.a11y.skipToContent` already exists. llecoop defines both keys in its own `ca.json`, so this does not wait for BUG-014. Not tried with a screen reader (merged in #1725) [COULD · ClickUp `86cajqptn`]
- **A11Y-014** — Clear button in `input-search` is disabled exactly when it's needed: `[disabled]="formStatus() === 'INVALID' && !props.buttonEnabledIfValue"` (`input-search-type.component.html:40`). The button only renders inside `@if (props.resetSearch && formControl.value)` — i.e. only when there **is** a value to clear — so the disabled state can never prevent a no-op, only block a legitimate reset. **Live in the orders filter**: `eco-store-orders-filter-form.config.ts` sets `resetSearch: true` + `minLength: 2` and no `buttonEnabledIfValue`, so one typed character greys the button out and the user must clear with backspace. The header search (`app.search-form.config.ts`) sets `buttonEnabledIfValue: true` and is unaffected. Fix: drop the binding; leave the **search** button's `isDisabled()` alone. Sibling to A11Y-007/010 (same component). Harvest ref Jules #1266 (dupe #1273 closed — same change plus a stray `palette.md`). Round 11: #1266 stays; #1399 closed (false premise — the sr-only `mat-label` already names the search input) [SHOULD · ClickUp `86cazpfv6`]
- **A11Y-015** — Selection menus expose active state only visually: `mat-theme-toggle.component.html:11`, `sort-selector.component.html:29-31`, `language-switcher.component.html:12` are single-select `mat-menu-item` lists whose active option is conveyed by classes only (`font-bold`/`opacity`/check icon) — no `aria-current`/`aria-checked` (WCAG 1.3.1 + 4.1.2). Fix all three with `[attr.aria-current]` or `role="menuitemradio"` + `aria-checked` (document the choice); `track theme.id` while there. Harvest ref Jules #1330 (only draft covering all three); round-10 dupes #1320/#1322/#1340 closed; round-11 dupes #1368/#1378/#1394/#1419/#1426/#1440/#1458/#1462/#1480/#1496/#1503 closed. **Prefer `role="menuitemradio"` + `[attr.aria-checked]`** (as #1496/#1503 do — `MatMenuItem` takes a `role` input). Drop the deprecated `provideNoopAnimations()` from #1330's specs. ⚠️ the theme toggle renders raw keys in llecoop until BUG-014. Not tried with a screen reader (merged in #1721). **Found and not fixed:** choosing a sort option drops the focus to the page body [SHOULD · ClickUp `123kjkdgyje`]
- **A11Y-016** — Image-cropper icon-only controls had no accessible name (WCAG 4.1.2/2.4.4). Zoom out, zoom in, the error close button and the new pan buttons get an i18n `aria-label` with a matching `matTooltip`; the zoom slider thumb and the pan group are named too (`common.image.crop.*`, ca/es/en). The avatar button's hardcoded Catalan label (WCAG 2.5.3) is now `profile.avatar.upload`, which starts with the button's visible hover text in each language («Puja una imatge per al teu perfil»), and that text also shows on keyboard focus. The zoom buttons stop at the slider's 1–4 range. axe on the crop step: 0 violations. Harvest refs #1357/#1493 used as references only [SHOULD · ClickUp `123kjkdgyjf`]
- **A11Y-017** — `AddressCardComponent` keyboard/disabled semantics: Enter-only activation (no Space — WCAG 2.1.1), no `role`, and `disabled()` is mouse-only — `pointer-events-none` blocks the pointer but `tabindex="0"` survives, so a disabled card stays focusable and Enter-activatable with no `aria-disabled`. Reachable via `address-selector-type.component.html:17`. Add role + Space (preventDefault only when interactive) + `aria-disabled`/`tabindex` gating (`null` when enabled). Harvest ref Jules #1325 — incomplete (no role, unconditional preventDefault), close both gaps; round-11 dupes #1391/#1402 closed. **Scope extended by round 11:** `address-selector-type.component.html` — `:19-25` hides a native radio (use `role="radio"` + `aria-checked` when interactive, no role when `interactive=false`), `:27-37` nests the Edit button inside the interactive card, and `fullAriaLabel` omits the phone and the default flag. `shipping-method-selector` repeats the pattern: static `tabindex` survives disabled (`:14-15`), Enter-only (`:30-31`), the label hides the cost (`:29`), `role="status"` on a static span (`:40`), hidden native radio (`:58-61`). Not tried with a screen reader (merged in #1719) [SHOULD · ClickUp `123kjkdgyjg`]
- **A11Y-018** — Mini-cart remove buttons share one static label: `user-order-mini-cart.html:37` repeats `aria-label="Eliminar producte"` on every row → N indistinguishable buttons for SR users (WCAG 2.4.4/4.1.2, low). Per-item name (`Eliminar producte: {name}`) + `matTooltip` + missing `MatTooltipModule`; keep the template's Catalan strings — **not** i18n keys: llecoop's `ca.json` holds only the shared table's keys, so any other key renders raw unless it goes into that file (BUG-014). Harvest ref **promoted #1316 → #1373** (round 11: also drops the invalid host `role: 'listbox'` and a duplicate `MatDividerModule` import, adds a `vitest-axe` spec); dupes #1316/#1353 closed. Round-11 findings: the quantity input (`:21-27`) has no accessible name (level A — consider COULD → SHOULD); the "Anar al Cistell" button (`:54-57`) has no handler; `cart-preview.component.html:1-11` — `aria-label="Cistell"` overrides the visible total (WCAG 2.5.3) and the trigger lacks `aria-expanded`/`aria-haspopup` [COULD · ClickUp `123kjkdgyjh`]
- **A11Y-019** — Product-detail thumbnails expose the active image only through CSS: the thumbnail `<button>`s in `eco-store-product-feature.component.html:76-90` mark the active one with classes only (`border-primary-400!`, `opacity-100`/`opacity-70`), and each is named `${name} thumbnail ${i}` (`:87`) — English in a Catalan store, counting from 0 (WCAG 1.3.1/4.1.2). Fix: `[attr.aria-current]` on the active button (**not** `aria-pressed` — a thumbnail selects, it doesn't toggle) + `products.selectThumbnail` key counting from 1 (ca/es/en) + spec + `vitest-axe`. Harvest ref Jules #1385 (swap its `aria-pressed` for `aria-current`); dupes #1405/#1528 closed. Related, not in scope: `plastik-shared-chip`'s `role` input defaults to `'status'` (`shared-chip.component.ts:37`), and the static `role="listitem"` on the tag chips (`:27-34`) lands on host and inner span → a listitem nested in a listitem. Not tried with a screen reader (merged in #1722). **Found and not fixed:** `activeThumbnailIndex` is a plain `signal(0)`, so the chosen thumbnail is not reset when the page moves to a related product (from reading the code) [SHOULD · ClickUp `123kjkdp4wv`]
- **A11Y-020** — Breadcrumb nav has no name and doesn't mark the current page: the `<nav>` in `eco-store-breadcrumbs.component.html:1` is a second anonymous navigation landmark, and the last item never carries `aria-current="page"` in either render branch (span `:42`, link `:26-29`). Fix: `common.a11y.breadcrumbsNavigation` key (ca/es/en) + `aria-current="page"` in both branches + spec/axe. Harvest ref Jules #1425 (check it covers the `routerLink` branch). Not tried with a screen reader (merged in #1724) [COULD · ClickUp `123kjkdp4ww`]
- **A11Y-021** — Mobile bottom nav (`libs/eco-store/core/layout/src/mobile-nav/`): the logged-in account menu (`mobile-nav.component.html:42-46`) is not keyboard-reachable — `matMenuTriggerFor` sits on the host and the inner `<a matButton>` has no `href`/`tabindex`, so below `md` (and at 400% zoom) profile/orders/logout are out of reach (WCAG 2.1.1/1.4.10, level A); render a real `<button>` when there is no `routerLink`. Cart (`:23-29`): the icon's `aria-hidden="false"` + `aria-label` make it read "Cistella Cistella", and the `matBadge` has no `matBadgeDescription`, so the count is silent. The `<nav>` has no name (`common.a11y.mobileNavigation`, key from closed #1457). Minor: `type="button"` on an `<a>`, unused `active` input. Harvest ref Jules #1509. **Not covered by #1509 and #1714** (code read on 2026-12-25): the `matBadge` of the cart still has no `matBadgeDescription`, and the `<nav>` still has no name [SHOULD · ClickUp `123kjkdp4wx`]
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
- Playwright and axe suite: `yarn eco-a11y:e2e` (`apps/eco-a11y-e2e`, META-40), run by the pre-push and `eco-a11y.yml`

### i18n

- `LOCALE_ID` hardcoded to `'ca'` — register `localeEs` / `localeEn` if formatting in those needed
- **I18N-001**: hardcoded string audit; `yarn i18n:validate` [ClickUp `86c9uq8kx`]

### Tech debt

| ID | Description | MoSCoW | ClickUp |
| --- | --- | --- | --- |
| **TECH-01** | Shared util to get string from `string \| LocalizedField` | SHOULD | `86c9uq9rf` |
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
| **TECH-12** | Trim pre-commit hook latency: lint only the directly-changed project(s) via `nx show projects --files` → `run-many` instead of the full `nx affected` (~40 projects on a `shared/util/formatters` one-liner); gate the PocketBase boot + `pb:export` behind a changed `apps/eco-store/`/`libs/eco-store/` file OR a dirty `pb_schema.json` (schema-only edits then need a manual `pb:export`). Pre-push keeps the full affected lint+test+build gate, so no coverage lost (CI excludes `llecoop-firebase` → don't trim pre-push). Stretch: self-hosted remote cache (powerpack) for cross-branch/CI reuse — Nx Cloud is disabled (401); doesn't fix the cold first-run. **2026-11-24:** META-12 (PR #1568) did the first half, lint-staged lints only the staged files; still open: the hook exports the PocketBase schema on every commit that is not Markdown-only. | COULD | `86caf7c8y` |
| **TECH-13** | Optimize `libs/shared/util/formatters` hot path: `#getValueFromRow` runs `split('.').reduce()` per table cell — add a fast-path for simple keys, a `Map` cache for split nested paths and a manual loop; drop the per-call config-object spreads in `SharedUtilFormattersService` (direct access + nullish coalescing). Behaviour-identical; sibling to TECH-07/11. Harvest ref Jules #1217 — still the only draft touching **both** files (round-9 dupes #1261/#1265/#1268/#1270/#1272/#1274 closed; round-7 #1203/#1205/#1211/#1214/#1223 closed). **Round 11:** #1217 now ships specs for both files, but its blobs are stale — port by hand: code from closed #1379 (current base, module-level `PATH_CACHE`), specs from #1217; drop #1217's `TASKS.md` hunk and fix the spec's `null as any` and the `customFormatter` type gap. Round-11 dupes closed: #1345/#1379/#1392/#1417/#1423/#1438/#1468/#1483/#1485/#1491/#1505/#1516/#1517 (#1516's guards change behaviour). Optional extras, not done in #1715: the `sortingDataAccessor` dotted-path split from #1491 (keep today's result when an intermediate segment is a primitive) and a pre-sanitized icon cache in `booleanWithIconFormatter` (as in #1438/#1468). Most-regenerated cluster in the repo (28 dupes closed over 4 rounds) | COULD | `86cajqpt6` |
| **TECH-14** | Adopt `isEmpty` (`shared/util/objects`) at the emptiness checks that still allocate a full key/entry array. **The `isEmpty` rewrite itself already landed with TECH-03/05** — only adoption remains. 6 original sites (`eco-store-tenant.store:409,423`, `eco-store-tenant.utils:164,167,174`, `with-pocketbase-params.store:108`) **+ 7 more added by round-9 triage**: every llecoop `getFilterConditions` does `Object.entries(filter).length > 0` (`category`/`order-list`/`user-order`/`product`/`cart user-order`/`user-order-product`/`user` fire services) — 13 in total. Optional hardening: `Array.isArray()` O(1) path (also cross-realm correct) + prototype guard so `Object.create(null)` reports empty. ⚠️ **Class instances must keep returning `false`** — several closed drafts (#1249, #1263) dropped the constructor guard for a bare `typeof obj === 'object'`, which makes `isEmpty(new Date())` return `true`; reject that. Sibling to TECH-03/11. Harvest ref **promoted #1219 → #1247** (#1219 covers only 6 of 13 sites; #1247 covers all 13, keeps the prototype guard, adds a spec). Dupes closed: #1219/#1229/#1231/#1234/#1237/#1240/#1242/#1249/#1252/#1255/#1256/#1260/#1263 (round 7: #1210). Round 11: #1247 stays, no new dupes; line refs re-verified on `develop`. **Found and not fixed:** `libs/llecoop/user-order/cart/data-access/src/user-order-fire.service.ts`, one of the 13, is dead code: its `index.ts` does not export it, nothing imports it and it does not compile (`tsc` on the `tsconfig.lib.json` of the library, 2026-12-25) | COULD | `86cajqptd` |
| **TECH-15** | `SharedButtonUiComponent` follows its own contract: `disabled?: boolean \| Observable<boolean>` (`button.ts`) is unwrapped with `\| returnAsObservable \| ngrxPush`, like every other observable-typed field of the template (bound raw, an Observable is a truthy object and disables the button for good). `type: 'link'` has real disabled semantics (`<a>` has no `disabled`): no `href`, `aria-disabled`, `tabindex="-1"`, `role="link"` so it stays a link with an allowed `aria-label`, and a visual affordance, all absent when enabled. The decorative `svg-icon` carries `aria-hidden` (angular-svg-icon 19.1.1 sets it only when `svgAriaLabel === ''`; `MatIcon` already does by default). The nasa-images header button declares no `doAction`: `ButtonConfigAsLink` has none, only the `<button>` branch calls it, and the `<a>` already opens the link with `rel="noopener noreferrer"`. ⚠️ **No live consumer** of `disabled`: the only workspace user is that header button, a static link. **Rejected:** `aria-hidden="true"` on the text `<span>`: `aria-label` already overrides that text, and with an empty `ariaLabel` the button would be left with no accessible name | COULD | `86cazpfwd` |
| **TECH-16** | `EcoStoreProductPriceComponent` builds its `Intl.NumberFormat('ca-ES', …)` once, as a module constant (locale and options are fixed, so there is no risk), and its seven members (`priceParts`, `containerClass`, `contentClass`, `priceClass`, `unityTypeClass`, `priceContainerClass`, `chipClass`) are `readonly computed()` signals, so a change detection pass of a product grid, a cart card or the detail page allocates nothing. Optional guarded extra, not done: a module-level `HumanizeUnitPipe` formatter cache keyed `${lang}_${int\|dec}` (#1495). It must not be an instance-level `Map` (a pure pipe gets one instance per binding and never re-runs on unchanged input, so it can't hit), nor carry the drafts' `\|\| 'en-US'` fallback (a locale regression in a ca-ES app). Drafts #1333, #1355, #1406, #1409, #1449, #1488, #1495, #1520, #1286, #1292 and #1294 were closed: #1409 adds a stray `coverage-summary.json`, #1520 makes the members public and renders `NaN` as "0,00 €", and their specs spy on `Map.prototype.get/set` globally, so none of them is harvested. The spec spies on `Intl.NumberFormat` and checks that a change of price or size builds none | COULD | `123kjkdgyjm` |
| **TECH-17** | Replace the impure `WithCartQuantityPipe` (llecoop user-order product list) with a facade `computed()`: `pure: false` makes it re-run on every CD pass returning `products.map(p => ({ ...p, quantity }))` — fresh identities feed `input.required` on OnPush `ui-user-order-product-card`, whose `Object.is` check then fails every pass → all N cards re-render + `totalPrice` re-evaluates on every keystroke/pagination/cart update (N ≤ 50/page). Memoized `computed()` in `llecoop-user-order-product-list-feature-facade.service.ts` with stable identities (only quantity-changed products get new refs); remove the pipe. First harvest ref **#1398** (round 11: facade `productsWithQuantity` `computed()`, deletes the pipe). Gaps: identities are not yet stable — use a `linkedSignal` over the previous value or a `WeakMap`, and assert with `toBe`; its spec imports a nonexistent `LlecoopUserOrderCartItem` (type-only). Closed: round 10 #1300/#1324, round 11 #1366/#1479/#1502/#1512 (a `Map` lookup inside the pipe — noise at this N, keeps the per-pass reallocation) and #1443 (memo inside the pipe). Sibling of BUG-008 | COULD | `123kjkdgyjn` |
| **TECH-18** | Done in PR #1629 (`9815b625`): the build asked the production PocketBase 7 times for a tenant named `localhost`; `injectIsBuildTimeRender()` stops it (0 requests, same prerendered HTML). Was: the production build sometimes times out prerendering an auth route on CI (`/accedir` in `ci.yml` 2026-11-23, `/recuperar-contrasenya` in `eco-a11y.yml` 2026-11-24): `AbortError` … `TimeoutError`. It fails every job that builds eco-store. Find what the render waits on (hypothesis: a remote call at build time, as `botiga/:category` had), then render without it or move those routes off `Prerender`; 10 clean builds in a row. | SHOULD | `123kjkdr4w5` |
| **TECH-26** | `eco-page-check` opens an eco page with mocked answers, without the local PocketBase: a mode for eco-store and eco-admin, signed in and out, that reuses `apps/eco-a11y-e2e/src/support/records.ts`. A request with no mocked answer fails and is listed. The real PocketBase stays for API rules and hooks. In «Eco Shared» | — | `123kjkdug6w` |
| **TECH-27** | Eco type scale and breakpoints: about 47 lines with a hand-written font size, down to 9 px, and seven widths (479, 560, 599, 640 and 960 px, 24 and 60 rem). The owner decides the roles and the breakpoints first; then the cases move, and `yarn eco-conventions:check` gains `font-size-literal` and `width-condition`. In «Eco Shared» | — | `123kjkdug6x` |

### Security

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
| **SEC-09** | `orders` rules (2026-10-31 audit): a member can create a `PAID` order or one for another tenant, and can edit their own `PENDING` orders. Fix: append `&& tenant = @request.auth.tenant && @request.body.status = "PENDING" && @request.body.paymentStatus = "UNPAID"` to `orders.createRule` and drop the self branch of `orders.updateRule`. Covers eco-admin B-01 (REQUIREMENTS §5.3); touches B-33. Branch `fix/eco-store-orders-rules` | MUST | `123kjkdp22u` |
| **SEC-10** | Pin ownership and platform fields on update rules (2026-10-31 audit): without them a member can move a record to another user or tenant. Add `@request.body.<field>:changed = false` on the non-`GLOBAL_ADMIN` branches for `user_addresses.user`, `user_fiscal_profiles.user`, `carts.user`, `carts.tenant`, `products.tenant`, `product_categories.tenant`, `tags.client`, `tenant_addresses.tenant`, `orders.tenant`, `orders.user` and `tenants.active` (ATNT-03). The tenant-isolation suite tests the `tenant_addresses` pin without BUG-011: its `WORKAROUNDS` lift the zip pattern. Refs B-07, ATNT-03, ACFG-01/02. Branch `fix/eco-store-ownership-pins` | SHOULD | `123kjkdp22v` |

### Ops / Release

| ID | Description | MoSCoW | ClickUp |
| --- | --- | --- | --- |
| **OPS-01** | Setup production deploy pipeline | MUST | `86c9uq9rd` |
| **OPS-02** | Grant `pull-requests: write` to `claude-code-review.yml` workflow | — | `86c9y6xyb` |
| **OPS-03** | Migrate PocketBase staging hooks deploy (`pocketbase-schema.yml`) from FTP to SFTP | — | `123kjkdp4ht` |
| **META-03** | Fix repo coverage badge update | — | `86c9uqa1j` |
| **META-04** | Add a SKILL to format readme files | — | `86c9uqa1n` |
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

### META-04 — Format readme SKILL

ClickUp `86c9uqa1n`. Internal tooling — add a Claude Code skill at `.claude/skills/format-readme/` for consistent README formatting across libs.

### META-05 — ClickUp ↔ TASKS.md automation (Phase 1 of 4)

ClickUp `86c9uwmzf`. Internal tooling — first slice of a multi-phase workflow that keeps `TASKS.md` and ClickUp in sync. Phase 1 is a **read-only** slash command `/sync-eco-store-tasks` that diffs both sides (TASKS.md vs ClickUp list `901521018763`) and outputs a three-section report (only-in-TASKS, only-in-ClickUp, status mismatches). No writes. Validates API token, IDs, and the PRD-ID-as-bridge matching assumption before later phases add hooks/Actions that write.

**Later phases (separate tasks):** Phase 2 = PostToolUse hook on TASKS.md edits creates in ClickUp; Phase 3 = GitHub Action on PR merge sets ClickUp status to done; Phase 4 = local `post-merge` git hook reconciles checkboxes on `git pull`.
