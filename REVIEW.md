# REVIEW.md

What a code review of this repo reports, how severe each finding is, and what it leaves alone.
Project rules live in `CLAUDE.md`; this file holds instructions for reviews only. Each rule says why.

## What failure means here

eco-store and eco-admin serve several consumer cooperatives from one PocketBase.
Failure in this repo means one of two things. Both are always **Important**, with or without a working exploit,
because neither can be undone once a member's data has left:

1. **Data crossing between cooperatives.** A change lets a user of one cooperative list, view, create, change or delete another's records:
   an API rule without its `@request.auth.tenant` pin, a client filter built by concatenation instead of `pb.filter()` with parameters,
   a hook whose bypass works for anyone but a superuser.
2. **A member's personal data exposed, or acted on beyond the caller's role.** Name, email, address, fiscal data and orders.
   It includes an API rule that opens a collection (`""` where `null` or a role check was meant), a response field that tells a caller
   whether an email belongs to a member, a create rule that lets one person file a request in another member's name,
   and a field only the server may set (the RGPD dates `processedAt` and `repliedAt`) left writable by the client. #1659 had all four.

`yarn eco-store:pb:isolation` (META-44) tests access per actor and collection in CI, and `yarn eco-store:pb:scenarios` (META-65)
the last three cases above on `tenant_requests`, a resolved request staying final, the default address, the invitation rules and hook,
and the purge of old contact messages.
Read the rest yourself: response fields and server-owned fields of other collections, and the side effects of the other hooks
(mail on a reply or a planned deletion, orders, email and password changes, the order cycle cron).

## Important only with evidence

Report these as **Important** only when the finding shows, at `file:line`, what a user sees or loses and in which flow.
Without that, leave them out: a guess about them costs more review time than it saves.

- **Money and stock.** An order total or tax the client can set, or that differs from what `on_create_order.pb.js` recomputes;
  a product sold while `inStock` is false.
- **A route without its guard.** The route's `guards` and `access` in `tools/feature-map.json` must match who should reach it.
- **A WCAG 2.2 AA regression the axe suite misses.** The ones this repo has shipped: focus lost when a component changes form (#1667);
  text that drops below 4.5:1 during an animation (#1682); a control out of reach or overlapped at 320 px (#1664).
  A violation that `apps/eco-a11y-e2e` or `apps/tracker-a11y-e2e` already reports is CI's, not the review's. Since META-66 that includes repeated
  controls that share one accessible name and toggles without `aria-expanded` (#1688), but only on the screens it visits.

## When this changes, check that

- **`pb_schema.json` rules or `pb_hooks/`**: the isolation suite and the hook scenarios ran (`pb-schema-guard.yml`), and no entry
  was added to `KNOWN` in `tools/scripts/pb-tenant-isolation.policy.cjs` or `tools/scripts/pb-hook-scenarios.cjs` without the task
  that fixes it. A known failure with no task never gets fixed.
- **A library in `libs/shared/` or `libs/core/`**: every app that imports it, not only the one the PR is about.
  #1688 renamed an input of the shared table; #1657 found an app-wide provider missing on two eco-store routes.
- **`libs/core/util/api-*`**: every backend behind the `api-base` interfaces (HTTP, Firebase, PocketBase), since they share one contract.
- **A new or moved route**: its guard, and `tools/feature-map.json` regenerated with `yarn feature-map`.
  CI fails a stale map, not a missing guard.
- **A new lint rule, script, hook or CI step**: the PR says how it was seen to fail (`AGENTS.md`, "Adding a check").
- **`tools/audit-baseline.json` or `apps/eco-a11y-e2e/src/support/known-violations.ts`**: each new entry names its advisory
  or the task that fixes it, and that task exists. An entry with no task silences a failure for good.

## Evidence

- Every finding cites `file:line` and says what goes wrong, for whom. A finding without a line cannot be checked,
  so the reader spends the review looking for it instead of judging it: no line, no finding.
- A pattern that repeats is one finding: report its first place and list the others in it.
  Ten copies of one finding bury the one Important finding next to them.
- Report **Pre-existing** findings only on lines the PR touches. The PR can fix those in passing; the rest of the
  repo has its own tasks, and listing it turns every review into an audit.

## Leave alone

CI or a tool already decides these, or nobody gains from the comment:

- `yarn.lock` and the diff of generated files: `tools/feature-map.json`, `libs/plastikaweb/graphql-models/src/generated/`.
- What CI checks: ESLint, Prettier, markdownlint, translation keys, task docs, eco conventions, module boundaries and tags,
  the audit delta and the axe suite.
- The state or order of tasks in `TASKS.md`, `apps/*/TASKS.md` and `REQUIREMENTS.md`: ClickUp holds it.
- Taste: naming, ordering, comment wording, a refactor the PR did not need.

Report at most five **Nits** per review: the five that would cost most to fix later. One person reviews every PR
here, and a long list of Nits hides the findings that block.
