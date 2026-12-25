# Eco Shared — TASKS

> **Specifications of the tasks that both eco-store and eco-admin need.**
>
> - Home `eco-shared` in `tools/scripts/task-homes.json`; ClickUp list «Eco Shared» `1200240000011187`.
> - Read one task with `yarn task <ID>`; check the docs with `yarn tasks:check`.
> - ClickUp alone says which tasks exist, their status, priority, order and blocks. This file holds what each task specifies or found, with its ClickUp ID.

---

## How to use this document

- A task goes here when its change serves both eco apps. One app only: that app's `TASKS.md`. Workspace tooling: the root `TASKS.md`.
- Backend gaps that the eco-admin requirements define (the `B-NN` rows with no row here) stay in `apps/eco-admin/REQUIREMENTS.md` §5.3, which is their specification. `yarn task <ID>` finds a task wherever it is.
- One row per task, with its ClickUp ID and no state. The ID takes the next free number of its family across every home.
- Escape `|` inside cells as `\|`, even inside backticks, and never leave a blank line between table rows.

## Tasks

### Bugs

| ID | Description | MoSCoW | ClickUp | Notes |
| --- | --- | --- | --- | --- |
| **BUG-010** | `orders.tax` capped at 100 — blocks large orders | — | `123kjkdp1wa` | `orders.tax` is declared `{min: 0, max: 100}` but stores a currency **amount**, not a rate → checkout is rejected once cart VAT exceeds 100 € (~476 € subtotal at 21%). `carts.tax` is unbounded. Schema-only fix: drop `max`, keep `min: 0`. See spec below |
| **BUG-011** | `tenant_addresses.zip` pattern has literal slashes — valid zips rejected | MUST | `123kjkdp22w` | `pb_schema.json:2466` stores `/^(0[1-9]\|[1-4]\d\|5[0-2])\d{3}$/`; PocketBase patterns are bare regex, so the slashes are matched literally and every real zip fails. The other two copies of this province-aware pattern (`user_addresses` l. 2030, `user_fiscal_profiles` l. 3211) are stored without slashes and work. Fix: drop the slashes. **Blocks** ACFG-08 (eco-admin TASKS 4.5); the tenant-isolation suite lifts the pattern in its `WORKAROUNDS`, so the SEC-10 pin test does not wait on it. B-10, BUG-011 and SEC-10 all touch `tenant_addresses`: read together |
| **BUG-012** | `x-bypass-hooks` guard is inert in `normalize_user_name` / `on_create_order` — fix with a superuser gate | SHOULD | `123kjkdp22x` | Both hooks read `e.httpContext` (`normalize_user_name.pb.js:5`, `:29`; `on_create_order.pb.js:8`), which does not exist, so the header is silently ignored. Fix: read `e.requestEvent.request` and honour the header only when `e.requestEvent.hasSuperuserAuth()`, as `validate_fiscal_profile.pb.js` does. A path-only fix opens order-total tampering: see the PRV-04d known follow-up below |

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

**Open verification — not done.**

- [ ] `orders` sorted `-tax`, `perPage=1` on staging/prod → record the max `tax` ever written (needs superuser read)
- [ ] If any order sits near 100 €, raise priority and check for silently failed checkouts in the PocketBase request logs
- [ ] Confirm the failure mode is a **400 rejection**, not a silent clamp to 100 (inferred from the schema reference, not executed against a running instance). A clamp would be worse: `subtotal + tax ≠ total` in the email and order history.

**Proposed fix** (schema-only; no application code changes):

1. Admin UI → `orders` → `tax` → **remove `max`**, **keep `min: 0`** (`carts.tax` should arguably gain the same `min: 0` for symmetry).
2. `yarn eco-store:pb:export` → `yarn eco-store:pb:diff` → commit `pb_schema.json`.
3. Merge to `develop` triggers `.github/workflows/pocketbase-schema.yml`, which syncs staging.

Do **not** hand-edit `pb_schema.json` — the pre-commit hook re-exports it from the live instance and would revert the edit.

### Security and tenant isolation

| ID | Description | MoSCoW | ClickUp | Notes |
| --- | --- | --- | --- | --- |
| **SEC-09** | `orders` rules (2026-10-31 audit): a member can create a `PAID` order or one for another tenant, and can edit their own `PENDING` orders. Fix: append `&& tenant = @request.auth.tenant && @request.body.status = "PENDING" && @request.body.paymentStatus = "UNPAID"` to `orders.createRule` and drop the self branch of `orders.updateRule`. Covers eco-admin B-01 (REQUIREMENTS §5.3); touches B-33. Branch `fix/eco-store-orders-rules` | MUST | `123kjkdp22u` |  |
| **SEC-10** | Pin ownership and platform fields on update rules (2026-10-31 audit): without them a member can move a record to another user or tenant. Add `@request.body.<field>:changed = false` on the non-`GLOBAL_ADMIN` branches for `user_addresses.user`, `user_fiscal_profiles.user`, `carts.user`, `carts.tenant`, `products.tenant`, `product_categories.tenant`, `tags.client`, `tenant_addresses.tenant`, `orders.tenant`, `orders.user` and `tenants.active` (ATNT-03). The tenant-isolation suite tests the `tenant_addresses` pin without BUG-011: its `WORKAROUNDS` lift the zip pattern. Refs B-07, ATNT-03, ACFG-01/02. Branch `fix/eco-store-ownership-pins` | SHOULD | `123kjkdp22v` |  |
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

### Accessibility (WCAG 2.2 AA)

- **A11Y-013** — Localize skip-link announcer: component already ships in eco-store and eco-admin `app.component` + llecoop `cms-layout`, but the `LiveAnnouncer` message is hardcoded Catalan (`'Has navegat al contingut principal'`) — wrong for es/en users. Translate keys ca/es/en; **no** second instance in `layout.component` (that part of Jules #1206 rejected). Harvest ref **promoted #1206 → #1435** (round 11: same i18n kernel on the current base); dupes #1206/#1365 closed. Fold in the visible link text too: it is hardcoded (`skip-link.html:8`) although `common.a11y.skipToContent` already exists. llecoop defines both keys in its own `ca.json`, so this does not wait for BUG-014. Not tried with a screen reader (merged in #1725) [COULD · ClickUp `86cajqptn`]
- **A11Y-015** — Selection menus expose active state only visually: `mat-theme-toggle.component.html:11`, `sort-selector.component.html:29-31`, `language-switcher.component.html:12` are single-select `mat-menu-item` lists whose active option is conveyed by classes only (`font-bold`/`opacity`/check icon) — no `aria-current`/`aria-checked` (WCAG 1.3.1 + 4.1.2). Fix all three with `[attr.aria-current]` or `role="menuitemradio"` + `aria-checked` (document the choice); `track theme.id` while there. Harvest ref Jules #1330 (only draft covering all three); round-10 dupes #1320/#1322/#1340 closed; round-11 dupes #1368/#1378/#1394/#1419/#1426/#1440/#1458/#1462/#1480/#1496/#1503 closed. **Prefer `role="menuitemradio"` + `[attr.aria-checked]`** (as #1496/#1503 do — `MatMenuItem` takes a `role` input). Drop the deprecated `provideNoopAnimations()` from #1330's specs. ⚠️ the theme toggle renders raw keys in llecoop until BUG-014. Not tried with a screen reader (merged in #1721). **Found and not fixed:** choosing a sort option drops the focus to the page body [SHOULD · ClickUp `123kjkdgyje`]

### Shared libraries, tech debt and tooling

| ID | Description | MoSCoW | ClickUp | Notes |
| --- | --- | --- | --- | --- |
| **AREF-02** | Breadcrumbs → `libs/shared/breadcrumbs/ui` | SHOULD | `123kjkdp4kp` | eco-admin AP-0 0.4, 0.5d. eco-store-side PR. **Deferred to 0.7 (Carlos, 2026-11-11):** the frozen top bar (`Top bar.dc.html`, round 32) asks for `title / crumb`, so the shell is the first admin consumer and decides the shape the promoted component needs. Promote it with 0.7, not ahead of it. **Still deferred after 0.7 part 2 (2026-11-20):** the shell's top bar has no crumb yet; the first admin detail view is its first consumer |
| **AREF-07** | Utils promotion → `libs/eco/util` | MUST | `123kjkdp4md` | eco-admin AP-3 3.1, 0.5d. eco-store-side PR |
| **TECH-01** | Shared util to get string from `string \| LocalizedField` | SHOULD | `86c9uq9rf` |  |
| **TECH-26** | `eco-page-check` opens an eco page with mocked answers, without the local PocketBase: a mode for eco-store and eco-admin, signed in and out, that reuses `apps/eco-a11y-e2e/src/support/records.ts`. A request with no mocked answer fails and is listed. The real PocketBase stays for API rules and hooks. | — | `123kjkdug6w` |  |
| **TECH-27** | Eco type scale and breakpoints: about 47 lines with a hand-written font size, down to 9 px, and seven widths (479, 560, 599, 640 and 960 px, 24 and 60 rem). The owner decides the roles and the breakpoints first; then the cases move, and `yarn eco-conventions:check` gains `font-size-literal` and `width-condition`. | — | `123kjkdug6x` |  |
