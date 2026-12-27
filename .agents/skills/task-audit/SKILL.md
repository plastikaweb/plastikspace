---
name: task-audit
description: Use when a task branch is finished and about to become a PR, and it is feature-sized (10 or more touched code files: `.ts`, `.html`, `.scss`, `public/i18n/*.json`) or changes a `.ts`, `.html` or PocketBase file in risk lane 2 or 3 (`node tools/scripts/risk-lanes.mjs --base <base>`). Runs the repo's checks once, then up to five read-only review lenses, picked by the touched files (PocketBase and tenants, security, tests, code, accessibility, i18n) and one triaged report. Not for other small branches, docs-only or tooling-only ones; review those inline.
metadata:
  version: '1.1'
  origin: NewWebSite task-audit 2.0, cut from eight lenses to three (META-23); tests, security and i18n added after a replay (META-77)
---

# Task audit: review of a finished branch before its PR

Audits only what the branch touched. Principle: **tools prove, agents interpret.** Everything with a yes-or-no answer runs as a script first (Step 0.5); the lens agents get those results as facts and spend their tokens on judgement. The audit ends with findings triaged by the user, approved fixes committed and the checks green.

Do not run it on small branches outside risk lanes 2 and 3: every lens is an agent that loads the repo's instructions again, about 100,000 tokens each.

In a worktree, `unset NX_WORKSPACE_ROOT_PATH` before any `yarn nx` command, or Nx reads the main checkout. Nx writes a lock file and its cache, so `yarn nx` runs outside the Bash sandbox.

## Step 0: scope

```sh
BASE=$(git merge-base HEAD origin/develop)
yarn lint:delta --scope-only --base "$BASE"
node tools/scripts/risk-lanes.mjs --base "$BASE"
```

`--scope-only` lists the touched files (commits since the base, staged, unstaged and untracked; deleted files dropped) under `ts`, `html`, `scss`, `i18n`, `docs` and `other`. Deleted files are not reviewed, but what they leave behind is (unused i18n keys, docs that still name them). `risk-lanes.mjs` gives each changed file its risk lane (META-48, `tools/risk-lanes.json`) and says what lanes 2 and 3 ask for.

- **Stacked branch** (its base is another open PR): use the parent's tip, `BASE=$(git rev-parse <parent-branch>)`, and say so. The parent's code is the parent PR's job.
- **Fewer than 10 code files** (`ts` + `html` + `scss` + `i18n`) and no `.ts`, `.html` or `apps/eco-pocketbase/pocketbase/` file in lane 2 or 3: stop and review inline.

Before dispatching anything, show the user the base, the file count per group and the lenses that will run or be skipped (Step 1), with the reason for each. A lens left out by the maximum is named as such, so that the user can ask for it.

## Step 0.5: checks (main thread, once)

Run each check whose condition holds and keep its output: it goes to the lenses verbatim.

| Check                                                                                             | Command                                                                                | Runs when                                              |
| ------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| Nx tags (every library has `scope:*` and `type:*`)                                                | `yarn nx-tags:check`                                                                   | always (under a second)                                |
| ESLint errors over the affected projects, module boundaries included                              | `yarn nx affected -t lint --base="$BASE" --output-style=static`                        | `ts` or `html` not empty                               |
| ESLint warnings that grew in touched files                                                        | `yarn lint:delta --base "$BASE"`                                                       | `ts` or `html` not empty                               |
| Eco templates and styles (bare form control, raw hex, `--mat-sys-*` declared, `::ng-deep` listed) | `node tools/scripts/check-eco-conventions.cjs --files <touched eco .ts/.html/.scss>`   | a touched file under `apps/eco-*` or `libs/eco*`       |
| i18n keys the code names, wherever it writes them                                                 | `yarn i18n:validate`                                                                   | `ts`, `html` or `i18n` not empty                       |
| PocketBase: who reaches each collection, what the hooks do                                        | `yarn pb-hooks:check`, `yarn eco-store:pb:isolation` and `yarn eco-store:pb:scenarios` | a touched file under `apps/eco-pocketbase/pocketbase/` |
| Task docs                                                                                         | `yarn tasks:check`                                                                     | a `TASKS`, `BACKLOG` or `REQUIREMENTS` doc touched     |
| Markdown                                                                                          | `node_modules/.bin/markdownlint-cli2 <touched .md>`                                    | `docs` not empty                                       |

What these report is settled: the lenses do not check it again and do not restate the rules behind it (`documentation/code-style.md` «Lint rules» lists ESLint's). Every failure is already a finding; carry it into the report with the tool's severity.

**What the checks do not see** (the lenses do): a hand-written reactive form or `<mat-select>` (check-eco-conventions only catches bare `<input>`, `<select>` and `<textarea>`), a translation key built from parts, or one that is not next to the `translate` pipe or the call and starts with a group that no language file of the app has (`documentation/i18n.md` "Validation"), the type-aware ESLint rules (CI only), and the rendered page: the Playwright and axe suite of the eco apps (`yarn eco-a11y:e2e`) runs in the pre-push, on the screens it lists.

## Step 1: dispatch the lenses in parallel

One message, one `audit-lens` agent (`.claude/agents/audit-lens.md`: read-only, Sonnet, medium effort) per lens that applies, **five at most**. When six apply, the last one of the table does not run. Skip the others and say why.

| Lens                                                       | File                   | Dispatch when                                                                                                                                                                                             |
| ---------------------------------------------------------- | ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| PocketBase and tenants: API rules, tenant isolation, hooks | `lenses/pocketbase.md` | a touched file under `apps/eco-pocketbase/pocketbase/`, under an eco `data-access` or `api` library, or one that calls `pb.collection(`, `pb.filter(` or builds a PocketBase `filter`                     |
| Security: sessions, personal data, untrusted input         | `lenses/security.md`   | a touched `.ts` that is not a spec is a guard or a `*.routes.ts`, or names `pocketBaseUserProfileStore`, `authStore`, `localStorage`, `sessionStorage`, `innerHTML`, `bypassSecurityTrust` or `returnUrl` |
| Tests: what the specs of the branch prove                  | `lenses/tests.md`      | a touched `.ts` that is not a spec has logic (not only types, constants or a barrel), or a touched spec                                                                                                   |
| Code: Angular, TypeScript, forms, layering                 | `lenses/code.md`       | `ts` not empty                                                                                                                                                                                            |
| Accessibility: WCAG 2.2 AA beyond the lint and axe         | `lenses/a11y.md`       | `html` not empty, or a touched `.ts` has an inline `template:`                                                                                                                                            |
| i18n: what the texts say, keys built from parts            | `lenses/i18n.md`       | `i18n` not empty                                                                                                                                                                                          |

A lens report that comes back thin on a branch with depth gets one second run with `model: "opus"`; do not raise the effort instead. A rule an agent missed that a script could check belongs in a script, not in a longer lens.

Every agent gets this prompt, brackets filled and nothing else:

> Repository: `<absolute repo path>`. Base commit: `<BASE>`. Work off the working tree: uncommitted changes are in scope.
> Read `<this skill's folder, as an absolute path>/lenses/<lens>.md` first and follow it exactly.
> Files in your scope: `<the files of this lens>`.
> Facts the checks already established (input, not something to re-check): `<the Step 0.5 output this lens needs, or "none">`.
> Report contract: return ONLY this:
>
> ```text
> ## <lens> — <N> findings (high <x> / med <y> / low <z>)
> - `path/file.ext:LINE` — high|med|low — <issue, one sentence> — fix: <one or two concrete sentences>
> …
> Unverified: <`file:line` items you could not confirm in the code, or "none">
> ```
>
> Verify every claim at its `file:line` before reporting it. Do not restate rules ESLint or the checks enforce. Prefer fewer, confirmed findings.

When the fan-out runs as a workflow, pass `agentType: 'audit-lens'`, and work from the value each agent returns, never from its transcript.

**Severity** (agents and triage use the same scale):

| Severity | Means                                                                                                                                                                                                                                                                                                      |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| high     | A defect or regression users see; a silent no-op (a key that renders raw, a field type not registered); an a11y blocker (keyboard trap, unnamed control, lost focus); data of one tenant reachable from another, or an API rule that lets a user act beyond their role; a doc that lies about a public API |
| med      | A convention broken at a maintenance cost (hand-written control or style where a shared or Material one exists, wrong library, duplicated logic, missing spec for real logic); an a11y degradation (a state not announced); an API rule broader than it needs                                              |
| low      | Naming, ordering, small simplifications                                                                                                                                                                                                                                                                    |

A finding is identified by `file:line`: two lenses reporting the same one are one finding.

## Step 2: triage (main thread, no fixes yet)

1. Merge the Step 0.5 failures and every lens report; deduplicate by `file:line`, keeping the higher severity. Two lenses can give different lines for one defect: that is one finding too.
2. Re-verify every high and med finding at its `file:line` yourself: agents overclaim. Drop or downgrade what does not hold in the code. A finding that applies a rule of its lens file keeps its severity when the code matches: general knowledge does not overrule a repo rule.
3. Present ONE report, grouped by file: severity, lens, `file:line`, issue, proposed fix, and fix or skip as your recommendation. For each fix, name its scope (the files it may touch, specs and language files included) and its check (the command that proves it), so that the user approves them too.
4. Wait for the user's triage. Touch no code before it.

## Step 3: apply the approved fixes, one unit at a time

Each approved finding is one unit (META-49): `unit · verdict · reason · evidence (file:line, expected / actual) · scope (files allowed) · check`. The check is the one that found the defect, or one spec (`yarn nx test <project> <file> --passWithNoTests=false`). When no command can prove the fix, it is reading `file:line` again, expected against actual. The CHANGELOG and the task docs belong to the commit, not to a unit.

For each unit, in order:

1. `node tools/scripts/audit-unit.cjs start <unit> --allow <file>...` records the scope and the state of the files.
2. Make the fix and run the unit's own check, nothing else. Three tries at most.
3. Green: `node tools/scripts/audit-unit.cjs check`. It closes the unit, or lists the files changed outside its scope. Undo those edits. If the fix needs them, hand the unit back (next point) and ask the user for the wider scope: never widen it yourself.
4. Still red after three tries: undo the unit's own edits by editing the files back (the git commands that drop changes are denied, and would take earlier work with them), confirm it with `node tools/scripts/audit-unit.cjs check --unchanged`, and hand the unit back to the user with what was tried. The plan is wrong, not the fix. Go on with the next unit.

When HEAD moves while a unit is open (a commit, a merge), neither `check` can close it: show the user the unit's edits, and delete `tmp/audit-unit.json` only with their go-ahead.

After the last unit:

- The checks again, once: `yarn nx affected -t lint,test,build --base="$BASE" --output-style=static`, `yarn lint:delta`, `yarn i18n:validate`, `yarn format:check`, and check-eco-conventions on the touched eco files.
- A unit is not a commit: group the closed units in few coherent commits, never one per tweak. A change to a shared library's public API, or a moved file, needs an explicit go-ahead beyond the triage.

## Step 4: what lasts

For each approved high or med finding, say whether it leaves a check behind. The default is no: a rule needs a repeated failure (META-51). Propose one only when:

- the same mistake happened before: name the earlier commit, PR or task (`git log`, `CHANGELOG.md`, `changelog.d/`, the task docs, `REVIEW.md`); or
- a script can catch it cheaply, with no false alarm on today's code.

Take the first home that can hold it: a script the hooks or CI already run, an ESLint rule, a line in a lens file, a line in the docs. Give the user the list, "none" included, and build nothing from it on this branch: what they accept is its own task.

## Step 5: hand off

Commits go through `commitizen-git-flow` (its commit-msg check wants the ClickUp ID, the task ID on eco code and the changelog fragment). The audit is done when the findings are triaged, the approved fixes committed, the checks green and the user has the summary, with what lasts.

## Red flags: stop and correct

- A lens dispatched with an empty scope, "just in case".
- A lens report that restates ESLint rules or re-checks Step 0.5: send it back with the facts.
- A finding without `file:line`, or a fix naming a token, type or API you have not seen exist.
- Code edited before the user's triage.
- A commit while a unit is open, or `tmp/audit-unit.json` deleted without the user's go-ahead.
- Findings in files the branch did not touch.
