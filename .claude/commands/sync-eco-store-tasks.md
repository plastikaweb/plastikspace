# /sync-eco-store-tasks — task docs ↔ ClickUp check (META-05 Phase 1, META-06, META-07)

Read-only check that every task the repo names has its ClickUp ticket, and the reverse: which open tickets no doc names.

A task is written first in its TASKS doc, with `` `pending-ticket` `` where the ClickUp ID goes, and its ticket is created from that entry (META-89). Its status, priority, order and blocks live only in ClickUp (META-06). The homes live in `tools/scripts/task-homes.json`: each pairs a ClickUp list with the docs that specify its tasks, a TASKS doc (optional) and specs. The file also holds the ID families. Keys today: `eco-store`, `eco-admin`, `eco-shared`, `plastikspace` and `tracker`.

## What it does

1. Reads every doc of every home and collects what defines a task: table rows with the ID in the key column, headings, `- **ID**` bullets, and lines of `ID` + ticket pairs. A ClickUp ID counts inside backticks: `` `86…` `` with 9 characters or `` `123…` `` with 11, so short git SHAs don't count.
2. Fetches every ticket of the lists (paginated, closed tickets and subtasks included), unless `--offline` or `--clickup-fixture` is set.
3. Reports the problems:
   - `no-ticket`: a task row, heading or bullet without a ticket; any row without one in a table with a ClickUp column; a requirement of a spec that neither carries a ticket nor is named in the key cell of a row that does. Resolved decisions and WON'T requirements need none.
   - `cross-home-duplicate`: one task ID defined in the TASKS docs of two homes.
   - `unrecognized-family`: a key cell whose ID family is neither in `idFamilies` nor in `excludedFamilies`.
   - `unknown-ticket` (with ClickUp): a cited ticket in none of the lists.
   - `stale-pending`: `` `pending-ticket` `` left on a task that has its ticket.
4. Lists, without failing, the tasks marked `` `pending-ticket` `` (each still needs its ticket) and the open tickets no doc names (each still needs its entry).

## Prerequisites

- Node 18+ (for global `fetch`).
- Live runs only: `CLICKUP_API_TOKEN` set to a ClickUp personal token (starts with `pk_`). Get one at <https://app.clickup.com/settings/apps>. `--offline` and `--clickup-fixture` need no token.

## Run it

```bash
# Docs only: no token, no network
node tools/scripts/sync-eco-store-tasks.cjs --offline

# Against ClickUp, for what is merged
CLICKUP_API_TOKEN=pk_... node tools/scripts/sync-eco-store-tasks.cjs --ref origin/develop

# Saved ClickUp data ({"<listId>": [tickets]}), report as JSON
node tools/scripts/sync-eco-store-tasks.cjs --clickup-fixture tickets.json --json
```

`--help` lists the options. Exit codes: `0` clean, `1` problems, `2` usage, config, token or doc error, `3` ClickUp fetch failed, `99` unexpected error.

`yarn tasks:check` runs `tools/scripts/check-task-docs.cjs` (table rules MD055/MD056/MD058, blank lines between rows, and no workflow state in a TASKS doc) and then this script with `--offline`. The pre-commit runs it when a TASKS or REQUIREMENTS doc changes; CI runs it on every push.

Tests: `yarn tasks:test` (`tools/scripts/test-sync-tasks.sh`, also run in CI) exercises both scripts and `task.cjs` on throwaway repos, and checks that every TASKS doc is registered in the three places below.

## Adding a home

1. Add the entry to `tools/scripts/task-homes.json` (`key`, `name`, `listId`, and `tasks` or `specs` if it has docs). Add any new ID family to `idFamilies`.
2. Register its TASKS doc in `.prettierrc` (the `proseWrap: "never"` override), in the `ignores` of `.markdownlint-cli2.yaml`, and in the `TASK_DOCS` regex of `.husky/pre-commit`. `yarn tasks:test` fails until all three are done. A bare basename in `.prettierrc` matches at any depth, so a repo-root doc needs `./TASKS.md`.

## Ground rules

- **No writes.** This command never changes anything on ClickUp or in the docs.
- **Don't act on the report inside this slash command.** Show it to the user and let them decide what to reconcile.
- **Look before creating a ticket.** A task without one may have it under another name: search the ticket names first.

## Source of truth

- Script: `tools/scripts/sync-eco-store-tasks.cjs`
- Homes: `tools/scripts/task-homes.json`
- Task specs: META-05 in `apps/eco-store/TASKS.md` (ClickUp `86c9uwmzf`); META-06 and META-07 in the root `TASKS.md`
