# Plastikspace — TASKS

> **Workspace-wide tasks:** tooling, git hooks, CI, Claude Code setup, and shared or core code used outside eco.
>
> - Home `plastikspace` in `tools/scripts/task-homes.json`; ClickUp list `1200240000011497`.
> - Read one task with `yarn task <ID>`; check the docs with `yarn tasks:check`.
> - A task is written here first, and its ClickUp ticket is created from its entry (META-89). Its status, priority, order and blocks live only in ClickUp.

---

## How to use this document

- One row per task, with its ClickUp ID, or `` `pending-ticket` `` until the ticket exists (`yarn tasks:check` lists those rows). No state: no status mark, no list of what is next, no version history (`yarn tasks:check` fails on them).
- An open security or privacy defect says here only what changes, and its ticket holds the detail until the fix is deployed: this repository is public.
- Escape `|` inside cells as `\|`, even inside backticks, and never leave a blank line between table rows.

## Tasks

### Meta / tooling

| ID | Description | ClickUp |
| --- | --- | --- |
| **META-06** | Task state in ClickUp, specifications in the repo | `123kjkdpqjq` |
| **META-07** | Generalize the TASKS doc ↔ ClickUp sync across the four task homes | `123kjkdpqjp` |
| **META-08** | Standing ticket for task-doc maintenance PRs | `123kjkdpqjr` |
| **META-09** | Claude Code context and guards: trim CLAUDE.md, PreToolUse guards, skill overrides | `123kjkdqcgt` |
| **META-10** | `task.cjs`: single-task reader for the eco task docs | `123kjkdqcmy` |
| **META-11** | `tasks:check`: lint and consistency gate for the task docs | `123kjkdqcqu` |
| **META-12** | Fast git hooks: lint-staged in pre-commit, no duplicate lint in pre-push | `123kjkdqv31` |
| **META-13** | ESLint: keep the type-aware rules out of the hooks | `123kjkdqv32` |
| **META-14** | Claude Code Stop hook: feedback loop before the agent says "done" | `123kjkdqv33` |
| **META-15** | `check-eco-conventions.cjs`: template and style rules for eco | `123kjkdqv34` |
| **META-16** | `check-nx-tags`: every lib carries a `scope:*` and a `type:*` tag | `123kjkdqv35` |
| **META-17** | ESLint: Angular rules that `.claude/CLAUDE.md` asks for in prose become errors | `123kjkdqv36` |
| **META-18** | `lint-delta`: ESLint warnings may not grow on touched files | `123kjkdqv37` |
| **META-19** | eco-lib Nx generator: the shortest path is the correct one | `123kjkdqv38` |
| **META-20** | Feature map for the eco apps + skill to open the app signed in | `123kjkdqv3a` |
| **META-21** | Prune Claude memory: workarounds become fixes, stale entries go | `123kjkdqv3b` |
| **META-22** | Skill evals: measure that the daily skills are actually followed | `123kjkdqv3d` |
| **META-23** | `task-audit` skill: pre-PR review of feature-sized branches | `123kjkdqv3e` |
| **META-24** | Portable setup playbook: config, security and automation, first applied to NewWebSite | `123kjkdqv3f` |
| **META-25** | ESLint 10 with flat config, on the current Nx 22.7 | `123kjkdqv9f` |
| **META-26** | Nx 22.7 → 23 → 24.0.x with `nx migrate`, plus the legacy `nx.json` cleanup | `123kjkdqv9g` |
| **META-27** | Remove Verdaccio: the root `local-registry` target, its config and the dependency | `123kjkdqwqp` |
| **META-28** | Root the Vite cache and coverage paths of the three eco-store orders feature libs | `123kjkdqwrm` |
| **META-29** | ESLint: make the private-fields rule fire (`ClassProperty` → `PropertyDefinition`) | `123kjkdqzv8` |
| **META-30** | Delete the 18 dead `jest.config.cts` files | `123kjkdqzv9` |
| **META-31** | `documentation/code-style.md`: match the ESLint rule list to `eslint.config.mjs` | `123kjkdqzvb` |
| **META-32** | `guard.sh`: commit message limits, temp paths, piped git and quoted PocketBase words checked before they bite | `123kjkdr15p` |
| **META-33** | Claude Code settings: the Nx env for worktrees and a sandbox exclusion list | `123kjkdr15q` |
| **META-34** | Worktree bootstrap and per-worktree hooks | `123kjkdr15t` |
| **META-35** | Long runs survive: SSH keepalive, no idle sleep, no forwarded `--cache` in pre-push | `123kjkdr15u` |
| **META-36** | `eco-admin:watch-scss`: the dev server picks up changed SCSS partials | `123kjkdr15v` |
| **META-37** | `eco-store:pb:sync` refuses to run without `POCKETBASE_ENV` | `123kjkdr15w` |
| **META-38** | Trim root and eco-store `CLAUDE.md`: reference detail moves to the docs it belongs to | `123kjkdr15x` |
| **META-39** | WCAG 2.2 AA in practice: Pa11y checks `target-size`, audit of the new criteria, a new eco-store statement | `123kjkdr177` |
| **META-40** | Per-screen a11y suite in Playwright with axe (WCAG 2.2), replacing Pa11y in eco-store and eco-admin | `123kjkdr20r` |
| **META-41** | `plastikaweb:a11y` points to a `.pa11yci.json` that does not exist | `123kjkdr4vz` |
| **META-42** | Move the eco PocketBase backend out of `apps/eco-store` | `123kjkdrpu6` |
| **META-43** | Cover eco-admin Sol·licituds in the Playwright accessibility suite | `123kjkdrq8p` |
| **META-44** | Tenant-isolation suite: PocketBase API rules checked by a script, SEC-09 and SEC-10 as regressions | `123kjkdrw7a` |
| **META-45** | Supply chain: Dependabot, `yarn npm audit`, pre-commit secret scan, actions pinned by SHA, MCP packages pinned | `123kjkdrw7d` |
| **META-46** | Prune Claude Code permissions: `settings.local.json` one-offs go, recurring rules move to `settings.json` | `123kjkdrw7e` |
| **META-47** | pre-push: test and build in one `nx affected` call | `123kjkdrw7f` |
| **META-48** | Risk lanes: `tools/risk-lanes.json` read by `guard.sh` and `stop-check.mjs` | `123kjkdrw7g` |
| **META-49** | `task-audit`: one unit per fix, three retries at most, `audit-unit.cjs` | `123kjkdrw7h` |
| **META-50** | `task-plan` skill: the Nx project graph as splitter, independent units in parallel worktrees | `123kjkdrw7j` |
| **META-51** | Learning edge: a finding that comes back becomes a check; idle review workflows and unused agent configs go | `123kjkdrw7k` |
| **META-52** | Angular 21.2.9 → 21.2.27: the SSR, router and HTTP advisories | `123kjkdt7jn` |
| **META-53** | Local setup for the Mac mini M5 Pro (48 GB): Nx parallelism, test workers, Claude Code | `123kjkdtf85` |
| **META-54** | The eco a11y suite fails on the Mac mini: axe reads the loading overlay while it fades out | `123kjkdtfb1` |
| **META-55** | The tenant-isolation suite fails at random: a superuser password that starts with a dash | `123kjkdu02n` |
| **META-56** | Claude Code deny rules: deploys, merges, lost work, schema changes through MCP and the staging credentials refused in every mode | `123kjkdu5pv` |
| **META-57** | GitHub protection: deploys only after a push, one `develop` ruleset, a `staging` environment for the deploy secrets | `123kjkdu5pw` |
| **META-58** | `REVIEW.md`: what counts as a failure in this repo, seeded from 50 merged PRs | `123kjkdu5px` |
| **META-59** | Context weight: synced plugins and connectors off in this repo, the `CLAUDE.md` files audited, `/context` before and after | `123kjkdu5py` |
| **META-60** | Cloud sessions: `yarn check`, a cloud environment and a Stop hook that sends Claude back while it fails | `123kjkdu5pz` |
| **META-61** | The Bash sandbox against this repo's tools: Nx daemon sockets and commits in a worktree | `123kjkdu5r4` |
| **META-62** | Repo hygiene: 399 remote branches and leftover worktrees | `123kjkdu5r6` |
| **META-63** | One formatter per file type: the editor's format on save agrees with Prettier | `123kjkdu744` |
| **META-64** | A static check over `pb_hooks`: helpers inside the handler, `e.next()`, no swallowed errors | `123kjkdu757` |
| **META-65** | Committed regression tests for PocketBase hooks and rule branches | `123kjkdu758` |
| **META-66** | The eco a11y suite flags repeated controls that share one accessible name | `123kjkdu759` |
| **META-69** | The eco apps serve their own icon font | `123kjkdufme` |
| **META-70** | PocketBase JS SDK from 0.26.8 to 0.29 | `123kjkdug46` |
| **META-71** | A pinned PocketOne in local development and CI | `123kjkdug4c` |
| **META-72** | TypeScript `strict` in every library, and in the ones `yarn eco-lib` creates | `123kjkdug6g` |
| **META-73** | `yarn i18n:validate`: keys held in constants and route titles, and a report of unused keys | `123kjkdug6h` |
| **META-74** | ESLint: the zero-finding rules as errors, complexity and size limits as warnings | `123kjkdug6j` |
| **META-75** | CSS custom properties that nothing declares: a check, and the ones in use today | `123kjkdug6k` |
| **META-76** | `ci.yml`: cancel the superseded runs of a pull request | `123kjkdug6m` |
| **META-77** | `task-audit`: tests, security, i18n and styles lenses, chosen by what the branch changes | `123kjkdug6n` |
| **META-78** | Changelog fragments: one file per branch instead of the top of `CHANGELOG.md` | `123kjkdug6p` |
| **META-79** | Written rule: a new check is seen to fail before it is trusted | `123kjkdug6q` |
| **META-80** | `cspell` is installed and nothing runs it: use it or remove it | `123kjkdug6r` |
| **META-81** | Signal Store conventions: loading, errors, overlapping reads and where a store splits | `123kjkdug6t` |
| **META-82** | ESLint: warn on comments longer than five lines of prose | `123kjkdug6u` |
| **META-83** | CI: show which tests failed in the pull request | `123kjkdug6v` |
| **META-85** | Claude Code: one task per session, with its ID and title in the window | `123kjkduh27` |
| **META-89** | Tasks are written in the TASKS docs first, and their tickets created from them | `123kjkdunx6` |
| **META-90** | `yarn tracker:serve` takes the first free port and says which checkout it serves | `123kjkdurdj` |
| **META-91** | `yarn tracker:pb:run` works from any worktree | `123kjkdurdr` |
| **META-92** | Claude Code keeps to one worktree per task: the flow written down, and what breaks it stopped or named | `123kjkdut26` |

### Tech debt

| ID | Description | ClickUp |
| --- | --- | --- |
| **TECH-33** | Move the services from `@Injectable` to `@Service`, and keep it with an ESLint rule | `123kjkdujnj` |
| **TECH-34** | Remove `zone.js` and `ng-packagr`, and the zoneless leftovers in the tests | `123kjkdujnk` |
| **TECH-35** | Stricter template checks: unknown elements, `ng-template` bindings and event names | `123kjkdujnn` |
| **TECH-37** | Move `node-forge` to 1.5.0, whose new advisories fail every PR | `123kjkdumcc` |
| **TECH-38** | One copy of the return address, the sign-in redirect and the page title for the three PocketBase apps | `123kjkdunx4` |
| **TECH-39** | One session store and one pair of recovery facades for the three PocketBase apps | `123kjkdunx3` |
| **TECH-40** | One set of scripts for the two local PocketBases | `123kjkdunx5` |
| **TECH-41** | Move `ws` and `js-yaml` to the releases without the new advisories, which fail every PR | `123kjkduq26` |
| **TECH-42** | Move the PocketBase SDK to 0.30 and keep the session ending when its token expires | `123kjkdut3r` |

### Accessibility

| ID | Description | ClickUp |
| --- | --- | --- |
| **A11Y-046** | The focus ring shows when the app moves the focus after a key, inside menus and dialogs, and can be seen in eco-store | `123kjkdurgn` |

### META-06 — Task state in ClickUp, specifications in the repo

ClickUp `123kjkdpqjq`. The first plan (one ClickUp list and one `TASKS.md` per task home, in step by hand) was replaced by the owner on 2026-12-02: keeping the state twice is what drifted. Measured that day: 34 tasks only in the docs, 12 open only in ClickUp, 15 rows blocked in ClickUp and unmarked in the docs. Since then ClickUp alone holds which tasks exist (until META-89), their status, priority, order and blocks; the repo holds requirements, contracts, design decisions and measured causes, each with its ClickUp ID. `apps/eco-store/BACKLOG.md` went (its rows are tickets), the `TASKS.md` files lost their state, and `yarn tasks:check` fails on a state mark and on a task named in the repo without a ticket. The four homes stay as ClickUp lists (`tools/scripts/task-homes.json`); there is no `libs/eco/TASKS.md`: an Eco Shared task is specified where its requirement lives.

### META-08 — Standing ticket for task-doc maintenance PRs

ClickUp `123kjkdpqjr`. Doc-only PRs that fix rows or ClickUp IDs reuse this ticket. Version 0.1 of this file was created under it.

### META-11 — `tasks:check`

ClickUp `123kjkdqcqu`. Merged 2026-11-20 (PR #1562, `b15d12fa`). The pre-commit runs it when a TASKS or REQUIREMENTS doc changes; CI runs it in the lint step. It takes 4-6 s with yarn startup. Since META-12 the pre-commit runs its two scripts with node directly, 1.4–1.7 s (measured 2026-11-21), on a copy of the index: a Markdown-only commit that stages a task doc took 8 s instead of 4 s.

### META-12 — Fast git hooks

ClickUp `123kjkdqv31`. Merged 2026-11-21 (PR #1568, `2ab4b20b`). Wall time of `git commit` with the first version of the hook, before → after: one line in a feature lib 199 s → 63 s, one line in `libs/core/entities` 45 min 14 s → 49 s, Markdown only 20 s → 8 s; the round-3 version took 32–34 s and 4 s on a quiet machine. What remains is ESLint start-up (META-25, META-13). Worktrees run the main checkout's `.husky`, so the new hooks start once the main checkout's branch has them, and need `yarn install` there for lint-staged 16.4.0. The schema PR check (`pb-schema-guard.yml`) has only run on PRs without a schema change; its label and record paths are tested in simulation only. The legacy `nx.json` keys moved to META-26.

### META-13 — ESLint without types in the hooks

ClickUp `123kjkdqv32`. Merged 2026-11-23 (PR #1578, `6d06d675`). By default ESLint builds no TypeScript program: one lint task takes 2.0–2.9 s instead of 6.8–8.2 s (10 projects, one at a time), all 190 tasks 178 s instead of 685 s (3 in parallel), and the pre-commit's ESLint call on one file about 2 s instead of 7 s. `ESLINT_TYPED=1` (CI's lint step, `yarn lint:ci`) adds `no-deprecated`, `prefer-readonly` and the boolean `naming-convention` selector, typed per project through typescript-eslint's project service: the same 675 findings as before, 516 s for the 190 tasks. `yarn lint:profiles` checks both profiles in CI. Left for later: the 18 dead `jest.config.cts` files (META-30), and the `ClassProperty` selector of the private-fields rule, which never fires under typescript-eslint v8 (META-29).

### META-14 — Claude Code Stop hook

ClickUp `123kjkdqv33`. Merged 2026-11-23 (PR #1581, `332d794f`). When Claude ends a turn, `.claude/hooks/stop-check.mjs` checks the files changed since the session started (a `SessionStart` run records those already modified): ESLint with the fast profile (errors only), markdownlint, `prettier --check`, `vitest related` for at most two projects, `tasks:check` when a task doc changed, and new suppression comments in `apps/` and `libs/`. A failure keeps the turn open once; if it is still there at the next stop, the turn ends and the user is told. A turn without new changes adds 0.4 s, a Markdown change 2.5 s, a TypeScript change in one library about 20 s. In a `claude -p` trial the hook blocked a `no-console` error and Claude removed it; in an earlier trial, before the suppression check, Claude had silenced it with `eslint-disable`. A session gets the hook only once the checkout it starts in has it. Left out: subagents (`SubagentStop`), deleted files, and an automated test of the script.

### META-15 — `check-eco-conventions.cjs`

ClickUp `123kjkdqv34`. Merged 2026-11-24 (PR #1595, `8ab386de`). `yarn eco-conventions:check` reads the templates and styles of `libs/eco*` and `apps/eco-*` (specs left out) and fails on an `<input>`, `<select>` or `<textarea>` without `matInput` or `matNativeControl`, and on a hex colour or a `--mat-sys-*` declaration outside the token sources (`_eco_tokens.css` and the eco-store `*-theme.css` files); each `::ng-deep` is listed as info. Comments are blanked first; `/* eco:check allow <rule>: <reason> */` on the line before is an exception, never without a reason. In the pre-commit on the staged eco files (from worktrees once the main checkout's `.husky` has it) and as a failing CI check. Before → after: 4 → 0 errors, all four the hex of `apps/eco-admin/src/styles/_base.scss`, which no Material role matches and which carry allow markers by the owner's choice; 435 files in 0.4 s; 12 test cases, and 18 deliberate bugs in the script each fail them. Not covered: inline `styles:` of components (none in eco), and hex in TypeScript or `index.html` (the pre-paint theme colours).

### META-16 — `check-nx-tags`

ClickUp `123kjkdqv35`. Merged 2026-11-23 (PR #1589, `a3eebc0b`). `yarn nx-tags:check` fails a `libs/**/project.json` without a `scope:*` that a `sourceTag` of the root `eslint.config.mjs` names or without a `type:*` tag (`missing-scope`, `missing-type`, `empty-tag`, `unknown-scope`); it reads the scopes from the config's text in 0.14 s, and `yarn nx-tags:test` checks that they match the imported config. First step of the pre-push and of CI's Lint Affected step; from a worktree the pre-push step runs only once the main checkout's `.husky` has it, CI runs both commands. The four libs that failed (8 errors in 4 of 183) now carry `scope:core` and `type:util`. Not covered: a `type:*` no rule names (`unknown-type`), and the apps without tags.

### META-17 — Angular ESLint rules to errors

ClickUp `123kjkdqv36`. Merged 2026-11-24 (PR #1591, `86654500`). Errors in every project, specs and llecoop included: `prefer-signals` (with `readonly` on signal properties), `prefer-inject`, `prefer-output-emitter-ref`, `prefer-output-readonly`, `template/prefer-control-flow`, `template/button-has-type`, and `no-restricted-syntax` against `standalone: true`, `@HostBinding`/`@HostListener` and `ngClass`/`ngStyle`. Swept in the same commit: 207 `readonly` signals, 21 outputs, 38 button types, 1 `@Input`, 5 `ngStyle`; `yarn lint:all` keeps its 656 warnings. NG1053 is caught at lint time, and the private-fields rule skips fields set by Angular's initializer APIs. The `*.html` block lost its 13 component-class rules (8 owner-approved; 5 that reach Angular TypeScript through `flat/angular` anyway). No rule for an `effect()` that writes a signal: 4 today, no angular-eslint rule, and a selector would also flag `Map.set()`.

### META-18 — `lint-delta`

ClickUp `123kjkdqv37`. Merged 2026-11-24 (PR #1593, `2aca478a`). `yarn lint:delta` lints each touched file on disk and at the merge base with `origin/develop` (or `--base <ref>`), same config, fast profile, and fails when the file has more warnings; the ones it had may stay, and the report lists only the new warning texts. In the pre-push (non-Markdown pushes) and, by the owner's choice, as a failing CI check, since from worktrees the pre-push step waits for the main checkout's `.husky`. `--scope-only` classifies the touched files for META-23. On META-17's 99 files: 110 → 110 warnings in 24 s. The owner's choice (2026-11-23) for the 621 `id-denylist`/`id-length` warnings: they stay warnings, and this keeps them from growing.

### META-19 — eco-lib Nx generator

ClickUp `123kjkdqv38`. Merged 2026-11-24 (PR #1597, `ef076441`). `yarn eco-lib` (`tools/generators/eco-lib`, run by path, so no alias, dependency or Nx project; `yarn new-lib` since BAS-02) asks for app, domain, type and name and wraps `@nx/angular:library`. It writes eco-admin's names (the owner's choice: `libs/<app>/<domain>/<type>[/<name>]`, `core` and `libs/eco` flat; existing libraries keep theirs), both tags, the alias, the configs of the other eco libraries, flat `src/` files and a README stub, and puts back the root `eslint.config.mjs`, `.gitignore` and `nx.json` that the stock generator edits. Five libraries made with it, one per type, passed lint in both profiles, test, `tsc`, `nx-tags:check`, `eco-conventions:check` and `lint:delta` with no manual edit; `yarn eco-lib:test` (27 checks, 17 s) runs in CI. The ticket's `@nx/vitest:test` target was out of date since META-26: the targets are inferred. The root `CLAUDE.md` naming prose became a pointer, 30,439 → 30,129 bytes. Not exercised: the interactive prompts.

### META-20 — Feature map and signed-in app skill

ClickUp `123kjkdqv3a`. Merged 2026-11-24 in two PRs. PR #1599 (`bfcb7fbc`): `yarn feature-map` (`tools/scripts/feature-map.cjs`) follows the eco-store and eco-admin routes with the TypeScript parser into `tools/feature-map.json`, 27 pages with access, roles, needs, guards, project, component, specs, layout and outlets, plus 4 redirects; a guard in neither of its tables, or a route shape it does not know, stops it, and `yarn feature-map:check` fails CI on drift (proven by renaming a route). PR #1600 (`9721cac1`): the `eco-page-check` skill (find the page with `yarn feature-map:find`, ask before PocketBase, serve, sign in as a throwaway user from `tools/scripts/eco-test-user.cjs`, read the page) and a headless `playwright` MCP server through `npx`, the owner's choice over the desktop built-in browser. A fresh Sonnet agent told only that the avatar page fails reproduced a planted fault and named its file and lines in 69 s. Not exercised in a browser: eco-admin pages and pages with `needs`.

### META-21 — Prune Claude memory

ClickUp `123kjkdqv3b`. Done 2026-11-24. The memory, outside the repo, went from 62 entries (301,119 B) to 26 (49,054 B), and `MEMORY.md`, loaded by every session, from 17,149 B to 4,872 B; each workaround left names its fix ticket, META-32…37 or A11Y-022 (eco-store). The inventory, attached to the ticket, also found errors in the Claude docs. PR #1602 (`1d6e56b3`) fixed them, among them the claim that `orders.createRule` pins the tenant (it does not: SEC-09), and the `commitizen-git-flow` advice to amend after a failed hook. PR #1603 (`04b9efc8`) sets WCAG 2.2 AA as every app's target, and META-39 makes the checks follow, the owner's decision. The section trims went to META-38.

### META-22 — Skill evals

ClickUp `123kjkdqv3d`. Done 2026-11-24 (PR #1608, `38b05d14`). The commit rules commitlint cannot see became a script, not an eval: `.husky/commit-msg` runs `tools/scripts/check-commit-refs.cjs` (the branch's ClickUp ID in the header, a task ID on eco code, a CHANGELOG bullet naming the task for a `feat`, `fix` or `perf` with code). Replayed over develop's last 150 PRs it would have refused 2 of the 98 commits since 2026-11-01. The form-field eval (`tools/evals/form-field/`, headless Sonnet, graded by a script) passed 5/5 on develop for 2.59 USD, but its task has a select next to the new one to copy, so it cannot fail; the second batch was not run. Rerun it with the first eco-admin form. The task-doc eval was dropped: `yarn tasks:check` already checks them on every commit and push.

### META-23 — `task-audit` skill

ClickUp `123kjkdqv3e`. Done 2026-11-24 (PR #1610, `4176c74a`). The `task-audit` skill (`.agents/skills/task-audit`) runs three read-only Sonnet lenses (code, a11y, PocketBase and tenants) on a finished branch and triages what they report. Replayed headless on the PR #1558 branch for 3.05 USD, it reported three of the five issues fixed after that merge, folded a fourth into another finding and lost the fifth in its own triage, which now keeps any finding a lens backs with a file and line. The lenses were written from #1558's lessons, so the replay flatters them; the first real branch is the test.

### META-24 — Reusable Claude Code base

ClickUp `123kjkdqv3f`. Redefined by the owner 2026-11-27: not a plugin or a template repo, which would carry only the Claude Code part or tie each piece to Nx, but a playbook of what this repo applies (config, security, automation, performance), each piece with the failure it prevents, its cost and how portable it is (universal, Angular, Nx, this repo only). First target: NewWebSite, a standard Angular repo with no Nx. A kit of copyable files waits for a second repo that uses it; a plugin, for the Claude Code part only, if two repos ever share it. Done 2026-11-27: the playbook is `docs/setup-playbook.md` in NewWebSite (eight items, from security headers to sandbox exclusions); applying it is NewWebSite's work, not this repo's.

### META-25 — ESLint 10 with flat config

ClickUp `123kjkdqv9f`. Merged 2026-11-22 (PR #1570, `95c51bf8`). ESLint 10.15 with 191 flat configs replaced ESLint 8.57; `nx run-many -t lint` gives the same findings per project and rule (2,672 files, 0 errors, 675 warnings) except where ESLint 10 changed `eslint:recommended`, whose nine new findings were fixed. A checkout or worktree that merges develop needs `yarn install` before its next commit, or Nx fails to build the project graph. ESLint 8 and every 9.x release are out of support on npm, and ESLint 10 drops `.eslintrc`. The ticket swaps `eslint-plugin-deprecation` and `eslint-plugin-ngrx`, which break on ESLint 9 and later, converts the 191 configs to flat config and moves to ESLint 10, all on the current Nx 22.7. ESLint 10 also looks the config up per file, which the root `eslint --fix` of the META-12 lint-staged needs. Same findings before and after.

### META-26 — Nx 22.7 → 24.0.x

ClickUp `123kjkdqv9g`. Merged 2026-11-22 in two PRs: #1574 (`2f2306b1`, Nx 23.3.2 and the legacy `nx.json` and script cleanup) and #1575 (`6a8a5019`, Nx 24.0.6). Nx packages only: Angular 21, TypeScript 5.9 and Cypress 15 stay; Nx 23 brought Vite 8.3.8 for Vitest, and Analog 2.9.7 with it. `lint` and `test` are inferred tasks (`eslint .` and `vitest run`), and the 186 `project.json` that used the removed executors lost them. Same targets, same project graph and the same five projects affected by a one-file change. Lint: 0 errors and 675 warnings, 371 fewer, all of them deprecations of the two Nx Vite helpers the PR removed. The same 1,224 tests pass. In an A/B under equal load, a lint task takes 30 % less time and a test task 8 % less. One spec runs with `nx test <project> <file> --passWithNoTests=false`, the path relative to the project. Left open: the Cypress e2e were not checked (out of scope), and the `*:e2e:local` scripts that pass `--watch` fail for all five e2e projects; the lint cache hashes `eslint` but not its plugins.

### META-27 — Remove Verdaccio

ClickUp `123kjkdqwqp`. Merged 2026-11-22 (PR #1572, `e981d4c5`); `yarn.lock` lost exactly the 90 entries only `verdaccio` reached, 3,450 → 3,360. The root project's only target, `local-registry`, runs `@nx/js:verdaccio`, a local npm registry for publishing packages, and nothing in the repo publishes any. The executor points the user-level npm and Yarn configs at `localhost:4873` and restores them only from its exit and signal handlers, so one run killed before they ran, on 2026-11-20, broke every `yarn install` on the machine until 2026-11-22. The ticket removes the target, `.verdaccio/`, the `verdaccio` dependency and the two ignore entries for the folder, and keeps the root project.

### META-28 — Orders feature libs: cache and coverage paths

ClickUp `123kjkdqwrm`. Merged 2026-11-22 (PR #1571, `d6f42b64`); CI then collected the coverage of the three libs for the first time. The `vite.config.mts` of `libs/eco-store/orders/feature/{created,detail,list}` climbed four levels from projects five deep, and the coverage folder of `created` was the parent of those of `detail` and `list`. Vitest empties its coverage folder when it starts, so `created` running beside `detail` deleted the coverage files `detail` was writing, and CI on #1570 failed on `eco-store-orders-detail:test` twice in a row. The ticket points both paths at the root, in each project's own folder.

### META-29 — Private-fields rule selector

ClickUp `123kjkdqzv8`. Merged 2026-11-23 (PR #1585, `483c622c`). The root `no-restricted-syntax` rule now selects `PropertyDefinition[accessibility='private']`; the old `ClassProperty` matched nothing under typescript-eslint v8. It stays on class fields, the owner's choice: private methods and constructor parameter properties keep the modifier (19 and 3 today), and `CLAUDE.md` says so. No class field uses `private`, so the 191 lint tasks pass with no finding from it. `yarn lint:profiles` lints a probe file and fails if the rule stops reporting its `private` field; a check by hand on a real file showed the error in both profiles.

### META-30 — Dead `jest.config.cts` files

ClickUp `123kjkdqzv9`. Merged 2026-11-23 (PR #1583, `590ede94`). The 18 `jest.config.cts` files are gone (Jest is not installed, and the `jest.preset.js` they pointed to did not exist), and so is their `**/jest.config.cts` entry in `TS_UNTYPED` of the root `eslint.config.mjs`. Before and after: the same 197 Nx projects, the same targets for the 18, and the same ESLint findings on them in both profiles (104 warnings fast, 107 typed, no error). The `jest.config.*` excludes in the tsconfigs and in `nx.json` stay: they match nothing, and editing them makes most projects affected.

### META-31 — ESLint rule list in `code-style.md`

ClickUp `123kjkdqzvb`. Merged 2026-11-23 (PR #1587, `edc1c5cf`). The "Lint rules" section of `documentation/code-style.md` no longer lists rules: it points to the list in root `CLAUDE.md`, the one copy every Claude session loads, and gives `yarn eslint --print-config <file>`. That list was checked line by line against the effective config: JSDoc is a warning on `function` declarations only, not "required for public APIs"; `no-console` also covers Cypress files; each rule now gives its severity; template rules also reach inline templates, through the `flat/angular` preset of each Angular project.

### META-32 — `guard.sh` hardening

ClickUp `123kjkdr15p`. From the META-21 inventory. Merged 2026-11-27 (PR #1633). The guard checks five mistakes sessions now avoid from memory: PocketBase words inside quoted text (a hung agent), `eco-store:pocketbase:stop`, a commit message commitlint would reject after the whole pre-commit, `git commit -F` from `$TMPDIR` or a relative path, and `git push` or `git commit` piped into another command (allowed with `PIPESTATUS` or `pipefail`). It reads command words, not quoted text or heredocs. `yarn guard:test`: 46 cases in CI, 18 fail on the old guard; replayed over 6,854 Bash commands of 12 sessions.

### META-33 — Claude Code settings for the repo

ClickUp `123kjkdr15q`. From the META-21 inventory. `NX_WORKSPACE_ROOT_PATH=""` and `NX_DEFAULT_OUTPUT_STYLE=static` in `.claude/settings.json`, and sandbox exclusions for `gh`, SSH git, `git worktree` and the Angular builds; the owner weighs each exclusion's security cost. Merged 2026-11-27 (PR #1635), every item approved. Excluded commands still go through the permission prompts, and a call with `cd`, a redirect to a file or a heredoc stays sandboxed.

### META-34 — Worktree bootstrap and per-worktree hooks

ClickUp `123kjkdr15t`. Done 2026-11-24 (PR #1611, `72d34a3b`; follow-up PR #1613, `f44ac365`). Every checkout runs its own `.husky` through a dispatcher that `tools/scripts/worktree-setup.cjs` writes into the shared git folder, and a checkout without `.husky` cannot commit. In a new worktree, `node tools/scripts/worktree-setup.cjs --branch <type>/<task-id>-<words>` also links the ignored PocketBase files, renames the branch and installs packages (with `node`: Yarn runs no script before an install, which the first real run found). On this repository a fresh worktree was ready in 67 s, its first non-Markdown commit took 12 s, and a line only it had in its pre-commit stopped its commit. Two departures from the ticket: no relative `core.hooksPath` (no worktree has `.husky/_`, so git would have run no hook, silently), and `yarn install` instead of linking the main checkout's older `node_modules`.

### META-35 — Long runs survive

ClickUp `123kjkdr15u`. Done 2026-11-24 (PR #1614, `7c510653`). From the META-21 inventory. `worktree-setup.cjs` sets the shared `core.sshCommand` with a keepalive, a second `SessionStart` hook runs `caffeinate -i -w <session pid>` on macOS, and the pre-push test step no longer forwards `--cache`. Evidence: two GitHub push connections left idle 15 minutes, the one without keepalive closed by the remote (exit 255), the other exit 0. The `--cache` premise was half wrong: Nx cached the test either way, and the flag only reached vitest and changed the task hash, so a test run by hand never served the pre-push. Not waited out: the 40-minute idle session; shown instead that the session holds the idle-sleep assertion while it lives, and only sessions started in a checkout that has the hook get it.

### META-36 — `eco-admin:watch-scss`

ClickUp `123kjkdr15v`. From the META-21 inventory. Done 2026-11-27. `yarn eco-admin:serve` now runs the Nx serve target (`eco-admin:serve:app`) next to `eco-admin:watch-scss`, which touches `apps/eco-admin/src/styles/styles.scss` when a partial changes. It watches the app's partials and the style include paths (`libs/eco/styles/src`, `libs/core/styles/util/{material,tailwind4}/src`, the hot-toast styles): only `_base.scss` lives in the app, and a partial from a library was just as stale. Measured on a dev server: an edit to `_base.scss` or `_eco_auth_card.scss` never reached `styles.css` in 30 s without the watcher, and arrived in 4 to 6 s with it. The Nx target `eco-admin:serve`, which the e2e uses, has no watcher.

### META-37 — `pb:sync` needs `POCKETBASE_ENV`

ClickUp `123kjkdr15w`. Merged 2026-11-24 (PR #1605, `45932c0e`). `sync-pocketbase-schema.js` no longer defaults to staging: it accepts only `development` or `staging`, read before `apps/eco-store/.env`, and exits 2 otherwise, before any network call. The deploy workflow now names `staging`; its run on the merge synced staging as before. `yarn pb-sync:test` in CI: 9 checks on a fixture copy, 7 of 7 mutations caught.

### META-38 — Trim the CLAUDE.md files

ClickUp `123kjkdr15x`. Merged 2026-11-24 (PR #1606, `01e83b2d`). Root `CLAUDE.md` 30,821 → 16,068 B and `apps/eco-store/CLAUDE.md` 26,868 → 18,989 B. The ESLint list moved to `documentation/code-style.md`, the inferred targets to `documentation/nx-architecture.md`, the hooks to `POCKETBASE.md` (now all seven) and the Design Context to eco-store.

### META-39 — WCAG 2.2 AA in practice

ClickUp `123kjkdr177`. Done 2026-11-24. The owner set WCAG 2.2 AA for every app (PR #1603), but Pa11y's `WCAG2AA` means 2.1 AA at most, and axe-core's only 2.2 rule is `target-size`. Add the axe runner with that rule to the eco Pa11y configs (measured first, so the pre-push does not start failing), audit the other five new AA criteria by hand on eco-store and eco-admin, file each failure as an A11Y task, and rewrite eco-store's statement, which still claims full 2.1 AA conformance with A11Y-001 open.

The Pa11y half merged (PR #1616, `64b27e76`): both eco configs list each page a second time, as `<url>#axe`, with the axe runner and `target-size` (HTML_CodeSniffer throws on that rule). No page fails it, and the eco-store gate ran 14 of 14 in 25 s. The runs also showed the gate checks only `/botiga`, `/accedir` and `/recuperar-contrasenya` for real: the cart pages redirect with an empty cart and the product page never leaves its loading screen. META-40 takes that on.

The audit of the other five criteria, by code review and in Chrome at 320, 640 and 1280 px, found three failures, each filed and fixed the same day: 2.4.11, a focused control hidden under eco-store's fixed header and mobile bar (A11Y-023, PR #1620, `f3c8f5cb`); 2.5.7, the avatar cropper moved only by dragging (A11Y-024 with A11Y-016, PR #1621, `6a8de02c`); and, outside the five, 1.3.5 on the profile name and phone (A11Y-025, PR #1622, `4585aff6`). 2.5.8, 3.2.6, 3.3.7 and 3.3.8 pass. The new eco-store statement, partially conformant with WCAG 2.2 AA, is a draft outside the repo for the owner to publish; drop each limitation from it once its fix reaches production.

Left open, for the owner or a later task: the hot-toast notifications against 2.4.11 (manual check); the 25-character password `maxLength` against PocketBase's 71 (3.3.8); the lone password field of `/confirmar-correu`; the new-email field's `autocomplete: 'off'`, possibly on purpose (1.3.5); the eco-admin login inputs that Pa11y's axe flags for contrast and axe run directly does not (META-40); the eco-admin shell, which needs 2.4.11 and 2.5.7 checked once `feat/123kjkdp4kw-admin-shell` merges; and `plastikaweb:a11y:run`, which points to a missing `.pa11yci.json` (META-41, ticket pending).

### META-40 — Per-screen a11y suite in Playwright

ClickUp `123kjkdr20r`. Proposed by the owner during META-39. Check each eco screen in the state a user sees it (cart with products, product loaded, signed in, PWA sheet closed) with `@axe-core/playwright` and the WCAG 2.2 tags, PocketBase answered by fixtures, and assertions for the criteria no rule covers. A prototype on three screens Pa11y cannot reach is measured against Pa11y first; if Playwright wins, it replaces Pa11y and the eco Cypress projects, which hold only the generated spec.

The prototype won: on a loaded product page, a cart with a product and eco-admin signed in, Pa11y saw a blank page, an empty cart or `/botiga`, and the login screen, with a different cart URL from run to run; Playwright reached all three, the same in 3 runs of 3, and found the product chips' `aria-required-parent`. The owner chose two PRs.

PR 1 (#1624, `c23c909d`) adds `apps/eco-a11y-e2e`, next to Pa11y and run by no hook or CI job: 11 screens (the Pa11y pages, a product with a cart, the delivery step and the profile signed in, eco-admin signed in, the PWA install sheet) at 320 px light, 320 px dark and 1280 px, 33 tests in about two minutes, green in 5 runs in a row once it waits for the icon font. Beyond axe with every 2.2 AA rule it checks 2.4.11 with Tab, 3.3.8 on both sign-in screens, 1.3.5 on the profile and 3.3.7 on the delivery step. Its first run found what Pa11y let through, listed in the specs as known violations until their tasks exist (owner to approve): dark-mode text on fixed palette shades at 1.2 to 1.4:1, the terms note at 3.8:1 (1.4.3); the desktop header buttons and the rating link (2.5.3); the product chips (1.3.1). It does not find the eco-admin login contrast that Pa11y's axe reported (META-39 open point), in light or dark.

PR 2 had Cypress leave both eco apps, but `eco-admin-e2e` holds more than the generated spec: a real spec and `cy.loginAs` (AP-0 0.7), and eco-admin `REQUIREMENTS.md` §6 asks for Cypress for AMBR-07 and AORD-03. PR 2 moves the pre-push and the two Pa11y workflows to the suite and drops Pa11y and the generated `eco-store-e2e`; eco-admin's Cypress stays unless the owner changes §6. PR 2 merged (#1625, `a267bc51`).

The owner then changed §6 (eco-admin REQUIREMENTS 0.4.51, TASKS 0.1.155). PR 3 moves `eco-admin-e2e` to Playwright: `cy.loginAs` becomes the `signedInAs` option, still bound to the local PocketBase, and the target is not cached. Its only spec had failed since AP-0 0.7b removed the login field ids it looked for; it now finds them by name. No eco app uses Cypress. PR 3 merged (#1626, `0c263362`); META-40 done on 2026-11-24.

Its findings are eco-store tasks A11Y-026 to A11Y-029, and each known violation (in `src/support/known-violations.ts` since META-48) names its task. The first `eco-a11y.yml` run failed before the suite started: the eco-store production build timed out prerendering `/recuperar-contrasenya`, as `ci.yml` had on `/accedir` the day before; the next run passed in 3m20s.

### META-41 — `plastikaweb:a11y` has no config

ClickUp `123kjkdr4vz`. Found during META-40: `yarn plastikaweb:a11y` runs Pa11y with `apps/plastikaweb/.pa11yci.json`, which does not exist, so it fails before checking anything. Write the config, move plastikaweb to a Playwright and axe check, or remove the script; the docs follow. Merged 2026-11-27 (PR #1634): the owner chose removal; `plastikaweb:http-server` stays.

### META-42 — The eco PocketBase backend out of `apps/eco-store`

ClickUp `123kjkdrpu6`. eco-store and eco-admin use one PocketBase instance, one `users` collection and one mail setup, and the backend lived inside eco-store. It moves to `apps/eco-pocketbase/` in one PR: `pocketbase/` (`pb_schema.json`, `pb_hooks/` and the ignored binary, `pb_data/` and `pb_migrations/`), `scripts/`, `POCKETBASE.md` and `MAILTRAP.md`. The `.env` files stay in `apps/eco-store`, which other tools read them from; `load-environment.js` finds them there. The commands keep their names (`eco-store:pb:*`), because the deny rules of `.claude/settings.json` match on them, and `generate-cf-headers.cjs` stays with the store. The checks that match a path would go quiet, not fail, so they change in the same PR, together with their tests. The owner edits `.claude/hooks/guard.sh` and the `eco-page-check` and `task-audit` skills by hand. The merge runs `pocketbase-schema.yml`, which deploys the same schema and hooks to the instance production also uses. Every checkout keeps its ignored data at the old path: the owner moves it in the main checkout before starting PocketBase, which would otherwise create an empty database, and leaves links at the old path for the worktrees made before the move. Once those worktrees are gone, the old path leaves `.gitignore`, `guard.sh` with its test, and `pb-schema-guard.yml`.

### META-43 — eco-admin Sol·licituds in the accessibility suite

ClickUp `123kjkdrq8p`. `apps/eco-a11y-e2e` checks eco-admin's sign-in, its password recovery and the first screen after signing in; `/sol-licituds` is not in it, because `src/support/records.ts` holds no `tenant_requests`. AP-1 1.1 and 1.1b (PRs #1661 and #1664) were checked with axe in their unit tests and by hand on the real page, and that hand check found at 320 px what no test saw: a request card wider than the screen, with the «×» of a message out of reach, and a hint running into the next field. Add sample requests of each type to `records.ts` (a pending account deletion, one already answered, a signup, an exit, a contact message, a resolved one) and cover, at the three sizes: the two tabs of the list, the side sheet, the reply dialog with and without the date field, the dismiss dialog, the discard confirm, the «Desfés» notice and the failure alert.

### META-44 — Tenant-isolation suite

ClickUp `123kjkdrw7a`. From the "Loops and Graphs" plan (2026-12-06): API rules and tenant isolation are the hardest changes to reverse, and today only the `pocketbase.md` lens of `task-audit`, an agent, reviews them; SEC-09 and SEC-10 came from a manual audit. A script in `tools/scripts/` starts a throwaway PocketBase from `pb_schema.json` and the migrations on a free port and a temporary `pb_data` (never :8090), creates two tenants and a user per role with `eco-test-user.cjs`, and checks list, view, create, update and delete on every collection, own tenant and the other; cross-tenant and cross-user access must be refused. The SEC-09 and SEC-10 cases are its first regressions, listed as known failures with their task until those merge. It runs in `pb-schema-guard.yml` and in the pre-push when the PocketBase folder changes. Fixing the rules stays with SEC-09, SEC-10 and B-28.

`yarn eco-store:pb:isolation` (`tools/scripts/pb-tenant-isolation.cjs`, its matrix in `pb-tenant-isolation.policy.cjs`, its test in `test-pb-tenant-isolation.mjs`) replaces an agent's judgement of API rules with a run: a PocketBase of its own, two cooperatives, and every actor against every collection and action. It builds from `pb_schema.json` and `pb_hooks` alone, because `pb_migrations` is gitignored. Administrators sign in with MFA, so the tokens come from impersonation. BUG-011 leaves `tenant_addresses` unable to hold a record, so the throwaway copy of the schema drops the slashes of its zip pattern.

Measured 2026-12-13: 878 cases in about 14 s; 20 open cases, 5 of SEC-09 and 15 of SEC-10, and no other. The matrix takes as public by design what the rules open to everyone today (products, tenants, tags, pickup points, category groups, languages, the category counts, an open or processing cycle); whether that is right is B-03. It also records that a tenant admin cannot delete an order cycle, because `order_cycles.deleteRule` reads the tenant from the body of a DELETE. Not covered: a member writing their own `membershipStatus` or `trialEndsAt` (PRV-05b-C), which crosses no tenant or user.

### META-45 — Supply chain

ClickUp `123kjkdrw7d`. On 2026-12-06 `.github/` had no Dependabot and no `yarn npm audit`; secrets and code are already scanned outside the repo files (GitGuardian and CodeQL default setup run on every PR), but nothing scans before a commit leaves the machine. Actions are pinned by tag, and `.mcp.json` starts `@fadlee/pocketbase-mcp` and `dotenv-cli` with `npx -y` and no version, with the local admin credentials in their environment (`@playwright/mcp` is already pinned). Add Dependabot for `npm` and `github-actions`, an audit step in `ci.yml`, a local secret scan in the pre-commit (GitGuardian's `ggshield` or gitleaks), `uses:` pinned by SHA with the tag in a comment, and exact versions in `.mcp.json`.

Settled when built (2026-12-09). Dependabot runs monthly, not weekly, grouped by family (Angular, NgRx, Nx, the rest), at most five PRs, majors of Angular, Nx, NgRx and TypeScript left to `nx migrate`. A failing `yarn npm audit --severity high` would have failed every PR (200 high or critical entries that day), so `yarn audit:delta` fails only on an advisory missing from `tools/audit-baseline.json` (169 by package and advisory). The secret scan is gitleaks, which needs no account (`ggshield` calls the GitGuardian API on each commit); the hook stops when it is missing. Its run over the whole history found an expired PocketBase token (2025-11-19), public Firebase web keys of llecoop and 2023 Nx Cloud tokens in `nx.json`: nothing to rotate. Dependabot alerts and security updates are repository settings the owner turns on.

### META-46 — Prune Claude Code permissions

ClickUp `123kjkdrw7e`. The gitignored `.claude/settings.local.json` held 130 `allow` rules on 2026-12-06, many one-offs (exact `curl` commands, some with a test password inside, `rm -f` of temp files), plus broad `gh pr *` and `gh run *`, which allow writes. Recurring safe rules move to `.claude/settings.json`; one-offs and every rule with a credential go; broad `gh` rules narrow to reads. Target: under 20 local rules. The owner edits these files by hand.

### META-47 — pre-push: test and build together

ClickUp `123kjkdrw7f`. `.husky/pre-push` runs the affected tests, then the affected production build, though the build reads nothing the tests produce; only the eco a11y suite needs the build. One `nx affected -t test,build` call lets Nx schedule both. Same tasks, same failures; `time git push` before and after, cold and warm cache, goes here.

Measured 2026-12-09 on the two Nx calls against the one, with `--files`, two at a time (the push's other steps did not change, so `time git push` would add only their noise). Without the Nx cache: a change to one eco-admin library (2 tests, the eco-admin build) 128 s → 87 s; a change to the shared table (23 tests, 3 builds) 316 s → 349 s, then 434 s → 407 s in the opposite order, so inside this machine's run-to-run noise. With the cache warm: 21 s → 10 s, one Nx start fewer. Same 81 tasks in both forms on a 183-file range (`--graph`), none depending on another; `--configuration=production` reaches `build` only, because no `test` target has it.

### META-48 — Risk lanes

ClickUp `123kjkdrw7g`. The gate opens by the cost of being wrong, not by confidence. `tools/risk-lanes.json` maps paths to three lanes: reversible and contained (app sources, UI libraries, i18n, specs, docs) passes on the hooks; reversible but broad (`libs/core`, `libs/shared`, `libs/eco`, `tsconfig.base.json`, `eslint.config.mjs`) also needs `task-audit` whatever the file count; hard to reverse (the PocketBase schema, migrations and hooks, deploy workflows, `yarn.lock`, `.mcp.json`, `.claude/settings*.json`, `.claude/hooks`, `.husky`, the lanes file itself) needs the META-44 suite and the owner's approval. The files that judge Claude's work are lane 3 too, or a session could pass a check by editing it: `tools/audit-baseline.json`, the known-failure lists of `apps/eco-a11y-e2e`, `ci.yml` and the META-44 suite (review of 2026-12-19, META-56 to META-60). `guard.sh` asks on a lane-3 edit and `stop-check.mjs` reports the highest lane a session touched. The owner edits `guard.sh` by hand.

Settled when built (2026-12-19). `tools/risk-lanes.json` is the full list and names paths this spec does not, `.git/config*` (where `core.hooksPath` lives) and `apps/nasa-images/.pa11yci.json` among them; the permission rules of `.claude/settings.json` stay with META-56. Only the PocketBase rule asks for the META-44 suite, which proves nothing about `.husky` or `yarn.lock`: the other lane-3 rules ask for the tests of what changed, when it has any, and the owner's approval. `guard.sh` asks on Edit and Write only; a write from the terminal is reported when the turn ends, not asked about (the owner's choice), so the gate stops carelessness, not a session set on getting round it. The report covers lanes 2 and 3 of the whole branch since `origin/develop`, because following the session alone would miss earlier commits and flag other people's changes. A small branch runs `task-audit` only for a lane-2 or lane-3 `.ts`, `.html` or PocketBase file, the ones a lens reviews: on the last 60 merged pull requests, counted while planning, every lane-2 or lane-3 file meant 37 runs instead of 23. The known violations of `apps/eco-a11y-e2e` moved to one file, `src/support/known-violations.ts`, so that listing one asks.

### META-49 — `task-audit`: return the unit

ClickUp `123kjkdrw7h`. Step 3 of `task-audit` applies the approved fixes together, and a fix can spread to files no finding named. Each approved finding becomes a unit (verdict, reason, evidence at `file:line`, the files it may touch, the check that proves it), re-runs only its own check, and after three failed tries is undone and goes back to the owner. `tools/scripts/audit-unit.cjs`, with its test, records the state of the files when a unit starts and fails when a file outside its scope changed. The owner edits `.claude/skills` by hand.

Left out (owner, 2026-12-25): `merge-findings.cjs`, a script for Step 2's merge and deduplication by `file:line`. That merge does not have one right answer: in the audits of 2026-12-25 two lenses agreed three times, and one of the three gave different lines for the same defect. The largest audit on record had ten findings.

### META-50 — `task-plan` skill

ClickUp `123kjkdrw7j`. From the "Loops and Graphs" plan (2026-12-06), like META-48 and META-49. A new, opt-in skill that implements a task as a graph: independent units run side by side, with an arrow only where one unit reads the output of another. No existing skill is rewritten.

- **Split** one task (`yarn task <ID>`) by Nx library and blast radius: entity, data-access, then feature and ui, with i18n and the PocketBase rules as their own units. An arrow only where `nx graph` or the data contract of the task has one; every other pair runs in parallel, each in its own worktree (`tools/scripts/worktree-setup.cjs`, META-34).
- **Each unit declares its `check_cmd` before it starts** (`yarn nx test <lib> <file> --passWithNoTests=false`, `yarn i18n:validate`…). A unit with no command that exits 0 is not ready.
- **Merge step** in code, then `task-audit` and the lane gate of META-48.
- **Done when** it ran on one real AP task with at least three independent units, its wall time and owner interventions were compared with a serial run of a similar task, and the result is written here. If it does not win, the skill is dropped.

### META-51 — Learning edge

ClickUp `123kjkdrw7k`. Three parts, cut down by the owner on 2026-12-25:

- `task-audit` gets a closing step: an accepted high or med finding becomes a lasting check only when it has happened before or a script can catch it cheaply; script first, then ESLint rule, lens rule or doc line. The default is none, since a rule needs a repeated failure.
- `jules-analysis.yml` and `claude-code-review.yml` go. The Jules API answered with an error in the nine runs read since 2026-11-24, under a green check, and the Claude review left no comment on the last 400 pull requests.
- The configs of the agents nobody uses here go, in their own pull request. The owner uses Claude Code, VS Code and Antigravity.

Dropped: `sync-agent-rules.cjs`, because removing the unused configs leaves too little to keep in step; and the revert metric per library, because only two of the 61 libraries with a `feat` have three or more followed by a `fix` within 30 days, and both are in lane 2 already.

### META-52 — Angular 21.2 patch

ClickUp `123kjkdt7jn`. Found in META-45: on 2026-12-09 the audit reported 33 advisories on `@angular/*` 21.2.9, most of them high. `@angular/platform-server` holds ten (SSRF through the host name and URL resolution, XSS in SSR serialization), and eco-store renders on the server in production; `@angular/common` holds `HttpTransferCache` cache-key collisions and credentialed responses cached by default. Every range closes by 21.2.25. Move every `@angular/*` package (framework, CDK, Material, SSR, build, CLI) to the same 21.2 patch with `yarn up`, drop the closed advisories with `yarn audit:delta --update`, build every app, run the affected tests and the eco a11y suite, and serve eco-store SSR once on `el-llevat.test`. Angular 22 is a major and its own task.

Done 2026-12-09: the framework to 21.2.27, CDK and Material to 21.2.14, the CLI family to 21.2.32 (`architect` 0.2102.32), pinned with `yarn up -E`. The audit closes 25 advisories (all 21 on `@angular/*`, plus `http-proxy-middleware`, `launch-editor`, `pacote` and `vite` with the new CLI) and finds no new one; the baseline goes from 169 to 144. All 192 projects pass `test` and the production `build`. Initial bundles grow about 5 kB (eco-admin 868.9 → 874.3 kB, llecoop 1.49 MB); eco-store (877.9 kB) and eco-admin are now 22 and 26 kB under their 900 kB error budget. The worker (`build-cf:local`, `wrangler dev`) answers `el-llevat.test` with server rendering on `/botiga/:category` and refuses another host with 400, as 21.2.9 did (`server.ts` lists `allowedHosts`). With PocketBase down, `/cistella` never stabilizes on the server («Application did not stabilize within 9 seconds») and the request hangs, on 21.2.9 as on 21.2.27: not this task's.

### META-53 — Local setup for the Mac mini M5 Pro

ClickUp `123kjkdtf85`. The owner moved to a Mac mini M5 Pro (18 cores, 48 GB) on 2026-12-13, but the old machine's limits are in the repo: `nx.json` sets no `parallel` (Nx default 3), `package.json` pins `--max-parallel=3` in `affected:test`, `affected:lint`, `test:all` and `lint:all`, and `.husky/pre-push` runs `test,build` with `--max-parallel=2`. CI shares those scripts on far smaller runners, so the higher numbers stay local: `NX_PARALLEL` (6–8) in the shell profile rather than in `nx.json`, the hard-coded `--max-parallel` gone from the local scripts and the pre-push, the Nx daemon left on, and more Vitest workers locally (`--maxWorkers=50%` or an env-read pool size) with Nx parallelism × workers kept under the core count. The repo stays on the main disk, at `~/Projects/plastikspace`, to make the most of the new Mac's speed (owner, 2026-12-13); it no longer lives on the `Feina` disk. The owner, by hand: add that folder in Claude > Settings > Claude Code > Remote Control, and copy `~/.claude/` (settings, skills, keybindings) after signing in to Claude Code. Claude Code keys project memory and history by folder path, so what sits under `~/.claude/projects/-Volumes-Feina-Projects-plastikspace/` moves to the folder of the new path. `time yarn affected:test` and `time git push`, cold and warm cache, before and after, go here.

Done 2026-12-13: `NX_PARALLEL=8` and `VITEST_MAX_WORKERS=2` live in `.env.local` (ignored by git, loaded by Nx, linked into worktrees by `worktree-setup`), not in the shell profile (owner). The `--max-parallel` pins are gone from the four local scripts and the pre-push, which run 3 tasks at a time without the variable; CI passes `--parallel=3` and is unchanged. The test workers went the other way than written above: in run mode Vitest already starts cores − 1 workers (17) in each project, so they are capped, not raised. With 1 worker the specs fail («Cannot set base providers because it has already been called»). With 2 instead of 17, the two largest projects alone take 0.5–1.3 s more. The Nx daemon stays on.

Timed with Node 22, `NX_NO_CLOUD=true` and `--base=e2770d4f9`, which makes every project affected. `git push` is the whole pre-push hook, run against a temporary upstream with nothing pushed.

| Cold cache           | Before    | After     |
| -------------------- | --------- | --------- |
| `yarn affected:test` | 139–142 s | 86 s      |
| Pre-push hook        | 270–276 s | 140–145 s |

With a warm cache `yarn affected:test` takes 1 s before and after, and the pre-push 40–42 s before and after. Every pre-push run ended with 4–6 of 87 specs of the eco a11y suite failing, before and after alike: the times hold the whole suite, but none of those pushes would have left. Sweep of `test` (Nx parallel × workers): 6×3 88 s, 8×2 76–83 s, 9×2 67 s, 12×2 72 s; `test,build` 90 s at both 8×2 and 12×2.

Not this task's: that suite fails on this Mac in eco-store, mostly at 320 px, also with one Playwright worker. axe reads text at 1.01–2.65:1 while it still fades or pulses (`.text-primary-900`, the loading overlay of `app.component.html`). CI showed the same on `a0c9b1477` and passed on the commits before and after it.

### META-54 — The eco a11y suite fails on the Mac mini

ClickUp `123kjkdtfb1`. Found in META-53 (2026-12-13): on the Mac mini `yarn eco-a11y:e2e` failed in every run, 4 to 8 or more of its 87 tests, all in eco-store, on `color-contrast` of `.text-primary-900`, with and without the META-53 changes. Find which element axe reads and when, and fix the cause: the suite waits for the screen to be at rest, or the app changes if a user sees the low contrast too. No new known violation. The suite passes 5 runs in a row on the Mac, a real contrast failure still fails it, and CI stays green.

Done 2026-12-13: the element is the text of the loading overlay (`app.component.html`). The overlay fades out for 200 ms over content that is already visible, and this machine scanned before it ended. `auditInPlace` now waits for the overlay to leave the page. A user saw low contrast too: halfway through its `animate-pulse` the text read at 3.50:1 in light and 3.82:1 in dark (1.4.3), so it no longer pulses, in the overlay or in the static loader of `index.html`. 5 runs in a row passed 87 of 87; with text and background forced to two greys the audit still fails at the three sizes.

Not this task's: at 1280 px axe cannot judge text over the gradient of `body` (from `md` up) and reports it as incomplete, which the suite does not read.

### META-55 — The tenant-isolation suite fails at random

ClickUp `123kjkdu02n`. Found in CI on PR #1684 (2026-12-16): `PATCH /api/settings: 401` in the self-test, green on the rerun. The random base64url password of the throwaway superuser goes to `pocketbase superuser upsert` as an argument, and one that starts with `-` is read as a flag. The command exits 0 anyway, and the script used the sign-in token without checking the status. The password never starts with a dash, a refused sign-in exits 2 with the status, the answer and what PocketBase printed, and the self-test proves it.

### META-56 — Claude Code deny rules

ClickUp `123kjkdu5pv`. From a review of Anthropic's "Rethinking Claude Code best practices" against this repo (2026-12-19): `.claude/settings.json` has no `deny` list, so some permission mode lets Claude deploy, merge, rewrite shared history, throw away uncommitted work, change the PocketBase schema through the `pocketbase` MCP server or read the staging admin credentials in `apps/eco-store/.env`. Deny is checked before ask, allow and auto mode's classifier, and no allow rule can except from it; without managed settings, a mod whose `tool.check` approves a call is the one way past it. An inventory of every script, Nx `deploy` target and workflow comes first. The rules cover lost work (`--hard`, `git checkout -- <path>`, `git checkout .`, `git restore`, `git clean`, `git stash clear`, a bare `git stash drop`, and `git switch --discard-changes`, the long form of `switch -f`, added by the owner on 2026-12-20), force pushes, pushes that name `main` or `develop` or that mirror, push every branch or prune, deploys and deletes with a leading `*` (llecoop, `wrangler`, `firebase`, `eco-store:cf:deploy`, `eco-store:pb:push-gen`, the Nx `deploy` targets), every route to a PR merge or a workflow dispatch, the four MCP tools that change collections, Edit on the settings, hooks and skills the owner edits by hand, and Read on `.env.staging`, `.secret.local` and `.runtimeconfig.json`. The schema sync asks instead, since the development sync is a normal command; with `POCKETBASE_ENV=staging` in the command it is refused. The force rules also refuse `--force-with-lease` and any command whose text contains them, a `-m` commit message included (a message passed with `-F` and an absolute path is not matched). They stay after META-57 (owner, 2026-12-20): the server refuses force pushes to `develop` (ruleset) and `main` (classic protection) only, and the rules also guard `checkout -f`, `switch -f`, `add -f` and `worktree remove --force`.

The staging credentials move to an ignored `apps/eco-store/.env.staging`, which `loadDotEnv()` loads when it can read it; the owner moves the lines by hand, and Claude opens no `.env` file. A Read rule never names a tracked file: with the sandbox on it binds sandboxed commands too, and git would see the file as deleted. So there is no `Read(**/.env.*)` (META-53's `.env.local`, llecoop's tracked files) and none on `apps/eco-store/.env`, which the pre-commit reads on almost every commit. The pre-commit's advice `git restore --staged` becomes `git reset -q --`. A rule matches the command text, not the program: `.claude/CLAUDE.md` "Guards" names what passes (`git checkout <path>` without `--`, a wrapping script, a push that names no branch, deleting a remote branch other than `main` and `develop`, `git push`, `gh` and the builds that META-33 runs outside the sandbox, the whole pre-push with them, `dangerouslyDisableSandbox`, mods, a session started in a checkout without the list, Projects threads). A new session started in the branch's worktree refuses one harmless vector per group (a throwaway repo under `$TMPDIR`, a script that does not exist, an `echo`) and runs the commands that must pass. Run on 2026-12-19: every vector was refused and every needed command ran; the MCP tools were missing from the session's list rather than refused. The two failures found, Nx's daemon sockets and commits in a worktree, happen without the rules too (META-61).

### META-57 — GitHub protection

ClickUp `123kjkdu5pw`. From the same review. `eco-store-deploy-staging.yml`, `llecoop-deploy-staging.yml` and `nasa-images-deploy-dev.yml` run on `workflow_run` after a successful `CI` run on a branch named `develop`. `ci.yml` runs on every pull request, forks included, and that filter matches the head branch's name, which a fork chooses. Each deploy then checks out `head_sha`, runs `yarn install` with `enableScripts: true` and reaches steps that hold the Cloudflare, PocketBase staging or FTP secrets or a write token: most likely a pull request's code can run with the deploy secrets. First, alone: each deploy's `if:` also requires a `push` event from this repository, and the owner checks the past deploy runs for one a pull request triggered. Then `develop`: its classic rule let the owner skip it (`enforce_admins` off, force pushes allowed), and every session on the owner's credentials with them. It gives way to one ruleset on the default branch with no bypass: no deletion, no force push, a pull request with no approval, the `develop` check, conversations resolved. The owner is the only maintainer, so an approval rule would only add a bypass click to every merge, and the check need not run on an up-to-date branch, since `ci.yml` runs again on each push to `develop` (owner, 2026-12-19). A second ruleset with a repository-admin bypass for pull requests (one code-owner approval, last-push approval, stale approvals dismissed, updates restricted) was tried and dropped for that reason; one ruleset with a bypass would let the owner skip the check too. On `ruleset-test/*` (2026-12-19) the ruleset refused a direct push, a force push and a deletion with GH013, and blocked a merge while CI ran or a review thread was open. It binds the owner too, so it stops what META-56's rules cannot see: a push that names no branch from a checkout on `develop`. It does not stop a merge from the owner's credentials: META-56's deny rules and the auto-mode classifier keep Claude from merging.

The deploy secrets move from the repository to a `staging` environment limited to `develop`. For `workflow_run`, `GITHUB_REF` is the default branch, so that rule scopes the secrets and the `if:` guards them. The staging Worker drops the PocketBase admin secrets it never reads, `export-schema`, which never ran (it targeted the local PocketBase) and pushed to `develop` with a write token, goes, llecoop is discontinued (owner, 2026-12-19), so both its FTP deploys go, with its five `LLECOOP_*` secrets, and twelve unused repository secrets go. Its tracked `.env` files leave the task with the app: META-45's history scan found only public Firebase web keys of llecoop. The three `POCKETBASE_STAGING_SFTP_*` secrets stay in the repository, since their values cannot be read back, until the hooks upload leaves SFTP, which PocketHost retires on 2027-02-06 (a task of its own). Every merge to `develop` deploys staging; the owner accepts that risk rather than approve each deploy as the environment's required reviewer (2026-12-19).

### META-58 — `REVIEW.md`

ClickUp `123kjkdu5px`. From the same review. The built-in `/code-review` and the hosted Code Review read a root `REVIEW.md`, and there is none. `claude-code-review.yml` runs the `code-review` plugin, which reads only `CLAUDE.md` files and skips "general security issues" unless one asks for them, the failures that matter most here. `REVIEW.md`, under 100 lines with a reason per rule, ranks the failures: data crossing between cooperatives and members' personal data exposed, an API rule that opens a collection included, are always Important; wrong totals or stock, a route without its guard and a WCAG 2.2 AA regression need evidence of user impact at `file:line`. It says what to check when an area changes: PocketBase rules → the META-44 suite; `libs/shared` → both eco apps; `libs/core/util/api-*` → every backend; a new route → its guard and `tools/feature-map.json`; a new entry in `tools/audit-baseline.json` or in an eco-a11y known-failure list → its advisory or fixing task. It leaves generated files, what CI checks and taste alone. It is seeded from the review comments, follow-up fixes and reverts of the last 50 merged PRs; each recurring kind becomes a test, a lint rule or, only when neither can catch it, a line. One root `CLAUDE.md` line names the two always-Important failures (META-51 removed that workflow). Reviewers read the base branch's copy, never the PR's, so the built-in `/code-review` spot-checks it after the merge.

### META-59 — Context weight

ClickUp `123kjkdu5py`. From the same review. Seven account-synced plugins that do not apply here add about forty skill descriptions to every session, and their thirteen signed-out MCP servers a notice each; one keeps task state in a `TASKS.md`, which META-06 forbids, and another audits against WCAG 2.1. They go off in the owner's `.claude/settings.local.json`, which `worktree-setup.cjs` links into each worktree, never in the committed settings: the repo is public, and a `false` there turns a plugin off for every collaborator. `/mcp` turns off every claude.ai connector but ClickUp. `/doctor prompt-audit` reviews the `CLAUDE.md` files and `.claude/skills`: a rule a tool checks keeps one sentence, a folder tour goes, NEVER and ALWAYS become a reason, a procedure moves to a skill, and a fix for an old mistake stays only while the mistake still happens. The audit reruns when the model changes. The other agents' folders (569 tracked files) are measured as search noise and removed folder by folder when unused, with no `.ignore` file and no Read rule. `/context` before and after goes in the PR description.

### META-60 — Cloud sessions

ClickUp `123kjkdu5pz`. From the same review. A cloud session starts from a fresh clone of the pushed branch; without the Claude GitHub App on the repo, `claude --cloud` uploads the local checkout instead. `yarn check`, a Node script in `tools/scripts` with its test, runs the fast, deterministic part of CI's "Lint Affected" list and the affected tests in about two minutes, prints what it left for CI, and `ci.yml` calls it, so the list lives in one place. The cloud environment allows the package registry, GitHub and the hosts a setup-only session proves it needs, sets up in under five minutes (corepack, `yarn install --immutable`, the PocketBase download, a local-only `.env`, `NX_NO_CLOUD=true`, no Cypress or Puppeteer binary) and holds no real secret. A Stop hook gated on the cloud session's variable fetches `origin/develop`, runs `yarn check` and exits 2 with the summary while it fails. It counts its own tries and stops at three, and it has a timeout below Claude Code's 600 s, since a hook that times out ends the turn silently. The `caffeinate` hook and `guard.sh` exit 0 on Ubuntu, and META-14's Stop hook exits early in the cloud. A `verify` skill says which check proves which change. A cloud session loads hooks, `deny`, `ask` and `.mcp.json` from the committed settings, but neither `allow` nor the sandbox, and deny rules do not cover the built-in GitHub tools. META-57's ruleset asks for no approval, so nothing on the server stops a cloud session's merge once CI is green: the trial first settles what does, and the owner reads each cloud PR's `.claude` diff. One trial on a small META task, with acceptance tests the owner reviewed before any code, ends at "open a PR; leave the merge to me".

### META-61 — The Bash sandbox against Nx and worktree commits

ClickUp `123kjkdu5r4`. Found while testing META-56 (2026-12-19), with and without its rules. In a sandboxed Bash call, Nx's daemon and its plugin workers cannot listen on their sockets under `/tmp/.nx` (`listen EPERM`): the first `yarn nx test` of a fresh session waits about 60 s and exits 1, and later runs pass without the daemon. A sandboxed `git commit` in a worktree fails on `.git/worktrees/<name>/index.lock`, because the sandbox keeps that folder read-only except for the session's own worktrees, so every commit of META-56 ran with the sandbox off. Such a commit or push runs its hooks outside the sandbox too: the pre-commit's schema export, which reads `apps/eco-store/.env` on almost every commit (since META-56, never `.env.staging`), and the pre-push's tests, builds and accessibility suite. META-56's Read rules bind none of them, and `git commit` in `excludedCommands` would keep it that way. With `allowUnsandboxedCommands: false`, a worktree has no way to commit until a sandboxed commit works there. Nx proposes `nx configure-ai-agents`, or `/tmp/.nx` in `allowUnixSockets` and `allowWrite`; `NX_DAEMON=false` is the fallback, measured first, since every run then rebuilds the project graph. For commits: an `allowWrite` entry, `git commit` in `excludedCommands` (the pre-commit then runs unsandboxed, like the pre-push), or a line in `.claude/CLAUDE.md` "Session settings". The owner edits the sandbox block by hand once META-56 merges, and the time of the first `yarn nx test` before and after goes in the PR.

Decided (owner, 2026-12-20), from measurements on Nx 24.0.6: the delay is about 70 s on every sandboxed run, not only the first, and `NX_SOCKET_DIR` does not help, since the sandbox refuses a Unix socket on any path. `.claude/settings.json` sets `NX_DAEMON=false` (70 s to 2 s; the project graph rebuilds in 1 to 3 s), `NX_ISOLATE_PLUGINS=false` (no plugin-worker errors) and `NX_NO_CLOUD=true` (a fresh worktree has no cached Nx Cloud bundle, and `cloud.nx.app` is blocked); unsandboxed they cost nothing measurable. `nx configure-ai-agents` and `allowUnixSockets` are rejected: a sandboxed client would drive a daemon started outside the sandbox, which loads workspace files a sandboxed command can edit. `git commit` goes in `excludedCommands`: whatever the worktree, the pre-commit's schema export starts PocketBase on :8090, a port the sandbox refuses, over `pb_data` in the main checkout. `EnterWorktree` (by `path` for an existing worktree) makes `git add` and `git reset` work sandboxed, `.git/config` and `.git/hooks` staying read-only; no `allowWrite` entry on `.git` is added.

### META-62 — Repo hygiene

ClickUp `123kjkdu5r6`. From the same review. The remote lists 399 branches, most of them of merged or closed PRs. Two folders under `.claude/worktrees/` (`status-pairs`, about 2.1 GB, and `meta-13-docs`) are no longer registered worktrees, and two sibling checkouts sit on merged branches. META-56's rules do not refuse deleting a remote branch other than `main` and `develop`; with the stale ones gone, a deletion is easier to notice. The owner turns on "Automatically delete head branches" or writes down why not, deletes the branches of merged or closed PRs from a list reviewed first, and removes the leftover worktrees after checking each for unpushed work. Claude deletes neither branches nor worktrees.

### META-63 — One formatter per file type

ClickUp `123kjkdu744`. Found 2026-12-20 while preparing PR #1708 (META-56): the owner added a line to `.claude/settings.json`, and each save in the editor removed the file's final newline, so the Stop check failed on Prettier until `npx prettier --write` ran from a terminal with the tab closed (`files.autoSave: "onFocusChange"` writes the editor's copy back). CI judges formatting with Prettier (`yarn format:check`), and Markdown with markdownlint too, but `.vscode/settings.json`, which Antigravity and VS Code both read, formats on save with something else for most types: the built-in JSON formatter for `[jsonc]` and, with no `[json]` entry, for JSON; `vscode.css-language-features` for `[css]` and `[scss]`, entries that may not apply at all, since `files.associations` gives `*.css` and `*.scss` the `tailwindcss` language mode; the built-in JavaScript formatter for `.js`, `.mjs` and `.cjs`, which ignores `.prettierrc`; and markdownlint for Markdown, which Prettier also checks. Only `[typescript]` and `[html]` use Prettier. `.editorconfig` asks for a final newline, but the editor reads it only through the EditorConfig extension, which `.vscode/extensions.json` does not recommend, and `files.insertFinalNewline` is unset. lint-staged's `prettier --write` hides the mismatch at commit time; it shows in the Stop check, and on the files the owner edits by hand (META-46, META-48, META-49), which Claude may not reformat for them. The PR description holds an inventory, per file type, of the formatter that runs on save before and after; the owner reads their own user settings for keys that override the repo's. Every type Prettier checks gets `esbenp.prettier-vscode`, unless the inventory gives a reason, written next to the setting. Markdown gets either Prettier to format and markdownlint to lint and fix, or markdownlint alone with Markdown out of Prettier's check, never two formatters. The final newline comes from `files.insertFinalNewline` and `files.trimFinalNewlines`, or from recommending `editorconfig.editorconfig`, with the reason for the choice. `documentation/code-style.md` says Prettier is the formatter and what to do when a save and `yarn format:check` disagree. Prettier's and markdownlint's rules stay as they are. Saving an unchanged, formatted file of each type leaves `git status` clean, and `.claude/settings.json` saved from the editor keeps its final newline.

### META-64 — A static check over `pb_hooks`

ClickUp `123kjkdu757`. From the META-58 mining. ESLint ignores `apps/eco-pocketbase/pocketbase/`, so nothing reads a hook before it runs, and the same runtime mistake shipped twice: a helper declared at the top of the file is undefined inside the handler, because PocketBase runs each handler in a context of its own (PRV-04d with `isValidNif`, then BUG-018 in #1684, where the handler also had no `e.next()` and the error went only to `console.log`). A script in `tools/scripts/`, with its test, parses each `*.pb.js` and fails on a top-level identifier referenced inside a hook callback (passing a top-level function as the handler itself stays allowed), an `on*` handler path that ends without `e.next()` or a thrown error, and a `catch` whose only call is to `console` (any method: `log`, `warn`, `error`), since PocketBase's logger (`e.app.logger()`, or `$app.logger()` in a cron) is what the dashboard keeps. It runs in the pre-commit on staged hooks and in CI; an exception needs a comment with its reason on the line before. When it lands, the `pb_hooks` bullet of `REVIEW.md` goes. Today it would flag about fifteen catches in `cycle_cron`, `on_create_order`, `on_email_change` and `on_password_reset`: its first step lists them, then moves each to the logger or marks it as an exception with its task. A `catch` that holds only a comment is deliberate and stays allowed.

### META-65 — Regression tests for PocketBase hooks and rule branches

ClickUp `123kjkdu758`. From the META-58 mining. What #1659 and #1660 (B-35, B-36) and #1684 (BUG-018) proved about hooks and rule branches stayed outside the repo: 77 + 37 rule-branch checks and a temporary script. META-44's suite checks access per actor and collection, not response fields, acting on behalf of a member, server-owned fields, final states or hook side effects, where those bugs were. A scenario runner on the suite's throwaway PocketBase (never :8090) runs requests as named actors and checks status and fields. First scenarios: one default address after BUG-018's case; B-35's create in another member's name refused, `user` absent from the create response, `processedAt` and `repliedAt` not writable by a client, a resolved request final; B-36's restore and purge behaviour. It runs where the isolation suite runs; a scenario that fails today is listed as known with its task, and the run fails when it starts passing. Reverting the BUG-018 fix must make its scenario fail. `REVIEW.md` then narrows its "read those yourself" to what the scenarios do not cover.

### META-66 — Repeated controls with one accessible name

ClickUp `123kjkdu759`. From the META-58 mining. axe has no rule for sibling controls that share one accessible name, and the repo shipped it twice: the shared table's expand buttons, all "expand row" and without `aria-expanded` (#1688, A11Y-012), and the mini-cart remove buttons (A11Y-018, open). A check in `apps/eco-a11y-e2e`, on every screen and viewport the suite visits, fails on two or more visible buttons or links with the same name in different rows or items of one list, table or grid, and on a control that toggles a region without `aria-expanded`. Known failures go in `known-violations.ts` with their task, A11Y-018 first. Reverting the A11Y-012 fix must make the suite fail. When it lands, the repeated-name example leaves the WCAG bullet of `REVIEW.md`.

### META-69 — Self-hosted icon font

ClickUp `123kjkdufme`. eco-store and eco-admin load Material Symbols from Google Fonts, so every visit sends an address to Google and the eco a11y suite fails when that service does not answer. Each app serves its own subset from `public/fonts/material-symbols/`, made by `yarn icon-fonts` from the names in its `material-symbols.txt`. The suite passes with `fonts.googleapis.com` and `fonts.gstatic.com` blocked. nasa-images and `libs/core/ng-entry-html` are not part of it.

### META-70 — PocketBase JS SDK 0.29

ClickUp `123kjkdug46`. From 0.28.1 `pb.filter()` no longer reads `$` in a value as a replacement pattern, so the allowlist search drops its workaround; it also puts strings in double quotes, through `JSON.stringify`. From 0.29.0 the SDK clears the session on any 401, whatever token the request sent: `pocketBaseFactory` turns that off and keeps its own rule, a 401 to the current token. Checked against PocketBase 0.36.7. The server upgrade and 0.30.0 are not part of it.

### META-71 — PocketOne in local development and CI

ClickUp `123kjkdug4c`. Staging runs PocketOne on PocketHost, so local development, CI and cloud sessions run it too, at the release and SHA-256 sums of `pocketone-release.json`. PocketOne adds system collections of its own, and its defaults depend on the version: the schema export leaves both out, and `yarn eco-store:pb:export:test` checks it. How to move to another release and how to go back: `apps/eco-pocketbase/POCKETBASE.md`, "PocketOne".

### META-72 — TypeScript strict everywhere

ClickUp `123kjkdug6g`. From the [comparison with NewWebSite](https://claude.ai/artifact/9FZcTq3EbRe3w2yZKEf1xH) (2026-12-25), like META-73 to META-83; every count was taken on `cd55bc1`. `tsconfig.base.json` has `strict: false`, and `libs/eco/util`, `libs/shared/countdown/util`, `libs/eco-admin/members/data-access` and `libs/eco-admin/members/feature` do not turn it on; `yarn eco-lib` writes libraries without it. With every strict flag on, the four compile with 0 errors. The task sets it in the four and in the generator, with its test, and adds a CI check on what each library resolves to. The base itself changes only after measuring the e2e apps and `llecoop-triggers`, which were not tried.

### META-73 — The keys the i18n validator misses

ClickUp `123kjkdug6h`. The validator passes while eco-store uses three keys that no file has (BUG-051): they reach the translation through a route `title` or an argument. It learns to read route titles, constant maps and string arguments that start with a namespace of the app, and must report those three on `cd55bc1`. Keys built at runtime get a test helper like NewWebSite's `keysMissingFromDictionary(keys)`. `--report-unused` lists candidates and fails nothing, since dynamic keys make false positives.

### META-74 — More ESLint rules

ClickUp `123kjkdug6j`. Measured over the eco apps, shared, core, plastikaweb and nasa-images, without specs or llecoop. Errors with 0 findings: `eqeqeq`, `no-eval`, `no-bitwise`, `max-depth` 4, `prefer-ngsrc`, a ban on the `@angular/animations` providers, and `no-explicit-any` and `no-unused-vars` raised from warnings. Errors after a fix: `no-else-return` (2) and `no-lonely-if` (1). Warnings held by `yarn lint:delta`: `complexity` 20 (3), `max-params` 4 (7), `max-lines` 450 (9) and `no-shadow` (14). The 13 unused `eslint-disable` comments go and `reportUnusedDisableDirectives` turns on. `curly` stays out: 122 findings against the current style. Splitting the long files is not part of it.

### META-75 — CSS custom properties that nothing declares

ClickUp `123kjkdug6k`. A `var()` with an undeclared name fails silently. In use today, read from the code and not seen in the browser: `--mat-sys-warning`, `--mat-sys-info` and `--mat-sys-success` in `_core_snackbar_material.scss`, declared nowhere; `--sub` and `--plastik-mdc-nested-container-*` in the shared form, date picker and table, declared only in llecoop; and `--mat-option-selected-state-icon-color`, which eco-store sets and Angular Material does not have. An `unknown-token` rule in `yarn eco-conventions:check` covers `libs/shared` and `libs/core` too; a `var()` with a fallback, or a property set from a template, is allowed.

### META-76 — Cancel superseded CI runs

ClickUp `123kjkdug6m`. A `concurrency` group per pull request, with `cancel-in-progress` for `pull_request` events only. The full suite on push to `develop` stays, although it takes a median of 21 minutes against 4 on pull requests: `develop` does not require a branch to be up to date before merging, and the coverage badge, `eco-a11y.yml` and the staging deploy wait for that run. Each push to `develop` gets a group of its own, since a shared one drops the waiting run even with `cancel-in-progress: false`. The `always()` steps become `!cancelled()`: `always()` also runs in a cancelled run, which would keep testing and could overwrite the coverage comment.

### META-77 — More `task-audit` lenses

ClickUp `123kjkdug6n`. The skill has three lenses (code, accessibility, PocketBase and tenants); NewWebSite has eight. Tests and security come first, then i18n and styles without what `i18n:validate` and `eco-conventions:check` already catch. The files a branch touches pick the lenses, with a maximum per run so that the cost does not grow. A lens that finds nothing useful in a replay of a merged branch is not added. META-49 and META-51 do not include it; the owner edits `.claude/skills` by hand.

### META-78 — Changelog fragments

ClickUp `123kjkdug6p`. Every branch edits the top of a 4,622-line `CHANGELOG.md`; between 2026-10-25 and 2026-12-25 about 25 of 246 merge commits had to combine changes in it. Each branch writes a file in `changelog.d/` named after its ClickUp ID, and `check-commit-refs.cjs` accepts it in place of the bullet. This repo cuts no versions, so when the fragments are joined is part of the task.

### META-79 — A new check is seen to fail first

ClickUp `123kjkdug6q`. A check that never fires looks like a clean repo; META-29 fixed a lint rule that had never fired. One sentence in `AGENTS.md`: a new lint rule, script, hook or CI step is seen to fail once on purpose, and the pull request says how.

### META-80 — `cspell`, used or removed

ClickUp `123kjkdug6r`. `cspell.json` and the dev dependency exist, but no script, hook or CI step calls them. Count what it reports and how much of it is a real mistake; with that number, run it on staged files with a word list for Catalan, Spanish and the domain, or remove it.

### META-81 — Signal Store conventions

ClickUp `123kjkdug6t`. `documentation/signal-store.md`, written from the stores of this repo: loading and errors, the answer of an overtaken read, state that outlives a sign-out (BUG-032, BUG-037 and BUG-050 come from there), and when a store splits. Each convention points to a store that follows it. Refactoring the existing stores is not part of it.

### META-82 — A limit on long comments

ClickUp `123kjkdug6u`. NewWebSite has a local rule, `max-comment-lines`, with its tests. How many comments it would report here is not measured: count first, then port it as a warning held by `yarn lint:delta`, or drop the idea. JSDoc tags do not count as prose.

### META-83 — Failed tests in the pull request

ClickUp `123kjkdug6v`. The name of a failed test is only in the log. Vitest's built-in `github-actions` reporter goes first, since it needs no new action; a JUnit report and a job summary only if that is not enough.

### META-85 — One task per session

ClickUp `123kjkduh27`. Asked for by the owner: each task starts with `/clear`, and the window shows the ID and title of its task. A `UserPromptSubmit` hook, with its script and tests in `tools/scripts/`, finds the task that a prompt starts in the task docs and sets the session title. When the session already had another task, it stops the prompt and asks for `/clear`, giving the prompt back to paste it afterwards: nothing documented lets Claude or a hook run `/clear`. Naming a task in passing does not start it, and there is a way to go on without clearing.

To check first: the docs do not say whether the VS Code extension shows a title set by a hook. If it does not, Claude sets it with the extension's `renameSession` tool. The hook does not call ClickUp, which has a daily limit of calls, so a task with no entry here shows its ID alone. `permissions.deny` refuses edits to `.claude/settings.json`: the owner applies the hook entry, which the pull request gives as one command.

### META-89 — Tasks in the repo first, tickets from them

ClickUp `123kjkdunx6`. Rule of the owner (2026-12-28), for every project of the workspace: a task is written first in the `TASKS.md` of its home, with its full specification, and its ClickUp ticket is created from that entry, so work goes on while ClickUp cannot be reached. It replaces one part of META-06, that ClickUp alone says which tasks exist; status, priority, order and blocks stay only there.

Until then `yarn tasks:check` failed on a row with no ticket, so such a task could not be committed. Now `` `pending-ticket` `` stands where the ClickUp ID goes: the check lists the task and passes. It fails on a row with neither, and on a mark left on a task that has its ticket. The branch and the commits of a task with no ticket carry its task ID alone.

The open tasks that were only in ClickUp have their entry here since 2026-12-30: 54 of them, copied from their tickets. Six of them (BUG-037, BUG-038, BUG-047, BUG-048, BUG-050 and SEC-11) say only what changes: they are open security or privacy defects and this repository is public, so the detail stays in the ticket until the fix is deployed.

### META-90 — The tracker served from several worktrees

ClickUp `123kjkdurdj`. Asked for by the owner on 2027-01-01: with a task per worktree, each in its own editor window, it was easy to serve or look at the wrong copy. The tracker always asked for port 4205, so the second server ended with «Port 4205 is already in use».

- `yarn tracker:serve` takes the first free port of 4205, 4215, 4225… 4295, and says on starting the address, the checkout and the branch. 4200 to 4204 are of the other apps, and 4305 of the production build of the tracker.
- In a checkout that is already served it gives that address and ends. Nx runs a target once per checkout: a second run waits for the first and never opens its port, so a new address would answer nothing.
- Every checkout talks to the same PocketBase, on 8091, and the links of its emails open 4205, whichever checkout is there.

Done when two worktrees serve the tracker at once, each on the address it printed, and a second run in one of them gives the address of the first.

### META-91 — The tracker's PocketBase from any worktree

ClickUp `123kjkdurdr`. Asked for by the owner on 2027-01-01, the first time the VS Code task «Tracker: arrancar» ran in a worktree: the app started and the backend ended with «command not found: ./pocketbase». Git ignores the binary, its data and its `.env`, so only the main checkout has them.

- When a PocketBase already answers on 8091, `yarn tracker:pb:run` says so and ends well, so the task can be run in every window.
- Otherwise it starts the one of its checkout, or the one of the main checkout when its own has none, and says whose data it is.
- It changes no schema, and `sync` and `seed` still need the `.env` of their own checkout: a worktree does not write to the shared data by accident. One that changes the schema gets an instance of its own with `yarn tracker:pb:setup`.
- `tools/scripts/worktree-setup.cjs` links nothing of the tracker, unlike with eco: the links would reach only the worktrees set up after the change, and a second window would still find 8091 taken.

Done when «Tracker: arrancar» gives no error in a worktree with no PocketBase of its own, whether or not one is running.

### META-92 — One worktree per task, kept by Claude Code

ClickUp `123kjkdut26`. Asked for by the owner on 2027-01-02, after working on several tasks at once: one task, one worktree, one editor window, one Claude session. The main checkout stays on `develop` as the control window, which creates and deletes the worktrees and runs PocketBase. The flow was only in a conversation, and nothing noticed when a session left it.

- The flow is written in `documentation/claude-code.md`, "Parallel tasks", and the root `CLAUDE.md` points to it.
- Claude cannot edit a file of the main checkout, nor one of a worktree other than the one its session works in. The message says what to do. Files outside the repository, ignored files and cloud sessions are not affected.
- A prompt that starts a task in the main checkout goes through, with a notice for Claude to propose a worktree before it edits anything.
- A task starts in its worktree with a plan that the owner approves before any edit (added by the owner on the same day). Claude gets a notice; nothing blocks an edit without a plan.
- In a worktree whose branch is already in `develop`, Claude is told, once per session and when a task starts there, that the worktree can be deleted. A new branch with no commits is not taken for a merged one.
- The logic and its tests are in `tools/scripts/`. `permissions.deny` refuses edits to `.claude/hooks/`, so the owner applies the lines that call it from `guard.sh`, which the pull request gives.

Out of scope: edits made by hand or by a terminal command, and two sessions in one worktree.

Done when an edit from the main checkout and one that crosses worktrees are refused, an edit inside the session's own worktree is not, and each rule has been seen to fail with its code broken.

### TECH-33 — `@Service` instead of `@Injectable`

ClickUp `123kjkdujnj`. From the review of Angular 22 (2026-12-28), like TECH-31, TECH-32, TECH-34 and TECH-35; every count was taken on `f07bec0`. Angular 22.1 has the migration: `yarn nx g @angular/core:service-migration --path=./`. In a trial it changed 102 files, 36 of them in llecoop, and eco-store, eco-admin and nasa-images built; the unit tests did not finish. It skips four files, to change by hand or leave with a reason: `llecoop-route-reuse.strategy.ts`, `eco-store-product-categories-api.service.ts`, `user-order-fire.service.ts` and the generated `graphql.ts` of plastikaweb. Then `@angular-eslint/prefer-service-decorator` becomes an error. Merge it when few branches are open.

### TECH-34 — `zone.js` and `ng-packagr` out

ClickUp `123kjkdujnk`. TECH-22 kept `zone.js` as a peer of `cypress-harness`, and TECH-24 removed Cypress. With `zone.js` out of `node_modules`, eco-store and eco-admin build, and the 26 projects whose `test-setup.ts` calls `setupTestBed({ zoneless: false })` pass their tests with `setupTestBed()`. Not tried: removing `provideZonelessChangeDetection()`, the default since Angular 21, from 84 specs, and removing `ng-packagr`, which no project uses and whose builder Angular 22.3 deprecates. Check what the library generator writes.

### TECH-35 — Stricter template checks

ClickUp `123kjkdujnn`. `strictUnknownElements` (planned as the default of Angular 23), `strictNgTemplateTypes` and `strictUnclaimedEventNames` find misspelled names that pass today. Set in the `tsconfig.json` of the apps, eco-store, eco-admin and nasa-images build with the three and no error; plastikaweb and llecoop with the first two, the third not tried. The first two were seen to fail with an error put in on purpose; the third is still to be seen. They go in every app and library, and in the library generator with its test.

### TECH-37 — `node-forge` 1.5.0

ClickUp `123kjkdumcc`. Since 2026-12-28 `yarn audit:delta` fails every PR on GHSA-q5xr-2c22-5qfr, a high advisory of `node-forge` up to 1.4.5. Only `firebase-admin` uses the package, for the Firebase of llecoop, and its range (`^1.3.1`) takes the fix, so only `yarn.lock` changes. The target is 1.5.0: 1.4.6 fixes that advisory but has another high one, GHSA-9qhm-wq3j-j774. Drop from `tools/audit-baseline.json` the eight `node-forge` advisories that it also fixes. Done when `yarn audit:delta` passes and `firebase-admin` still reads a service account key.

### TECH-38 — Shared pieces of the session guards and the page title

ClickUp `123kjkdunx4`. Rule of the owner (2026-12-30): what two apps need lives once in `libs/shared` or `libs/core`, and it is refactored when a second app asks for it. BAS-04 and BAS-05 had left copies in the tracker of what eco-admin had. This task removes three:

- **`resolveReturnUrl()`**, with two copies that differed in one constant and a weaker check in eco-store, goes to `@plastik/auth/pocketbase/data-access` with the address of the sign-in screen as a parameter. eco-store changes with it: it accepted `/\evil.example`, control characters and its own sign-in screen as `returnUrl`, and now goes home.
- **The redirect to the sign-in screen with `returnUrl`**, written in four guards, is `redirectToLogin()` in the same library. The three session guards stay in their apps: eco-admin's checks roles, eco-store's lets the server through, and each one asks its own store.
- **The title strategies** of eco-admin and the tracker extend `PrefixTitleService`, as the one of eco-store did, and only say how the title and the name are joined. The service has a library of its own, `@plastik/core/page-title`, because the barrel of `@plastik/core/router-state` adds NgRx Store to the first load of an app that does not use it (11.5 kB).

Done when no app has a copy of the three, and the specs of the guards and the titles pass with the same expectations.

### TECH-39 — One session store

ClickUp `123kjkdunx3`. The largest copy left between eco and the tracker. `pocketBaseUserProfileStore` (1,002 lines) mixes the session with the addresses and the fiscal profile of an eco member, so the tracker has a store of its own, `trackerSessionStore`, and its own facades to ask for a new password and to set it, next to `PocketBaseRequestPasswordFacadeService` and `PocketBaseResetPasswordFacadeService`.

- Take the session out of the profile store (sign in, code by email, sign out, `checkAuth`, password recovery) into a store of `@plastik/auth/pocketbase/data-access` that knows nothing of eco, and build the profile of eco on top of it.
- The tracker uses that store and the shared facades, and its own ones go.
- Turn on in eco the sign-out when the token expires, which BAS-06 adds as an option of the shared library. eco-admin first needs something that takes the user out of the screen when the session ends without a navigation, as `leaveWhenSignedOut()` does in the tracker; that function moves to the shared library then.
- Split `eco-admin-auth-login-facade.service.ts`, the sign-in facade of eco-admin, which is over the 450 lines ESLint allows (521 on 2026-12-30): the change to the second factor edits it anyway.

It touches the sign-in of the three apps, the second factor of eco-admin and the check that an account belongs to the cooperative. Done when the tracker has no session store or recovery facade of its own, and the sign-in, the code by email, the recovery and the sign-out work in the three apps against a local PocketBase.

### TECH-40 — One set of PocketBase scripts

ClickUp `123kjkdunx5`. `apps/tracker-pocketbase/scripts` and `apps/eco-pocketbase/scripts` each have an installer of PocketOne, a schema export and a schema sync, and `tools/scripts` has two tenant-isolation suites. BAS-03 kept them apart on purpose, so that no change in one app reached the other; the owner replaced that rule on 2026-12-30.

- Compare each pair first and share the mechanism: download and check of the release, start of a throwaway instance, sign-in of the test users, export with no secrets, and the loop of the isolation suite. The version, the port, the paths, the policy of each collection and the test data stay as the configuration of each app.
- Both apps keep their commands (`eco-store:pb:*`, `tracker:pb:*`) and their guards: the tracker's never write to a port other than 8091, and the eco sync is still refused with no `POCKETBASE_ENV`.

Done when each mechanism exists once with its tests, and `yarn eco-store:pb:isolation` and `yarn tracker:pb:isolation` still fail when a rule is opened on purpose.

### TECH-41 — `ws` and `js-yaml` without the new advisories

ClickUp `123kjkduq26`. Since 2026-12-31 `yarn audit:delta` fails every PR on five high advisories: GHSA-2xrw-5p2q-h55j of `js-yaml`, and GHSA-25qv-j4h4-x525, GHSA-8862-65x6-997w, GHSA-rx28-c24h-x234 and GHSA-w7p6-25gg-jppr of `ws`. Only development tools use the two packages (`firebase-tools`, `wrangler`, the GraphQL code generator, Pa11y, the dev server).

- Each major version moves inside its own range: `js-yaml` to 3.15.3 and 4.3.3, `ws` to 7.5.16 and 8.23.4.
- `miniflare`, which comes with `wrangler`, pins `ws` 8.23.1 in its newest release too, so `package.json` has the resolution `miniflare/ws`. Remove it when `miniflare` asks for 8.23.4 or later.
- Drop from `tools/audit-baseline.json` the five older advisories that the same releases fix.

Done when `yarn audit:delta` passes, and `wrangler dev` still serves a worker over HTTP and WebSocket.

### TECH-42 — PocketBase SDK 0.30, with the session ending as it does now

ClickUp `123kjkdut3r`. From the review of the Dependabot PRs (2027-01-02). The `minor-and-patch` group (#1835) fails CI because of `pocketbase` 0.30.0: the SDK now renews the session by itself, 6 seconds before the token expires, so a session lasts for as long as its tab stays open. The owner decided on 2027-01-02 that it keeps ending when its token expires, as with 0.29. `autoAuthRefresh()` does not exist in 0.29, so the upgrade and the switch go in the same PR, before the rest of the group.

- `pocketbase` moves to `^0.30.0`, and `pocketBaseFactory()` calls `client.autoAuthRefresh(false)` next to `autoClearAuthStore(false)`, with the reason in a comment. A test of the factory checks, with fake timers, that no renewal is sent before the token expires and that the session then closes.
- `close-session-on-expiry.spec.ts` builds its own client, so the timer of the SDK counts in its "stops with its injector" test, the one that fails. Its client turns the renewal off as the factory does, and so does the one of `tracker-session.store.spec.ts`.
- The scripts build their own clients too. Node waits for a pending timer, so one that signs in and does not call `process.exit()` does not end until the token expires or is renewed. Those turn the renewal off: `seed.ts`, `benchmark-order.ts`, `backfill-user-defaults.js` and the script that pushes to staging in `apps/eco-pocketbase/scripts`, `createClient()` in `apps/tracker-pocketbase/scripts/instance.js`, and `tools/scripts/test-tracker-pb-schema.mjs`, which CI runs. `test-tracker-pb-filter.mjs` needs nothing: an impersonation token cannot be renewed.
- With 0.30, `collection('users').update()` empties the auth store when the answer has `tokenKeyChanged`, as a password change does on a server that sends it. `changePassword()` would take that for a session closed in another tab and not sign the member in again. It sends the change with `pb.send()`, which leaves the session alone; a test with the real SDK covers it. The local PocketOne binary (alpha.17) does not send the field yet, so this would have failed on a server upgrade.
- The SDK also reconnects realtime when the session changes, which affects nothing: no app subscribes.
- 0.31 removes what is deprecated: `PocketBaseAuthService` changes `AuthModel` for `AuthRecord`, and no call is left that makes the SDK warn.

Done when the tests and builds of eco-store, eco-admin and the tracker pass with 0.30, the scripts end by themselves, and #1835, rebased by Dependabot, no longer carries `pocketbase` and passes CI.

### A11Y-046 — The focus ring after the app moves the focus

ClickUp `123kjkdurgn`. Found in the review of GAS-04. The tracker, eco-store and eco-admin hide the native outlines and draw one ring while the body has the class `is-keyboard-active`. `trackKeyboardFocus()` removed it every time the app moved the focus, so who uses the keyboard lost sight of where they were (WCAG 2.4.7, AA): after recovering an expense from the bin of the tracker, or after revoking an invitation in eco-admin.

- The ring shows after a key and not after a click or a touch, whoever moves the focus. The last thing used comes from the `InputModalityDetector` of Angular CDK.
- A container that takes the focus (the main content after a navigation) has no ring, and the previous one does not grow to the edges of the window on its way out.
- Inside a menu or a dialog of eco-store and eco-admin the ring did not show, with Tab either: the CDK opens them in popovers, above the whole page, and the ring stays under them. Now the popover with the focus draws its own. Setting `usePopover: false` in both apps, as the tracker did until BAS-10, lost: importing its token puts the overlay code of the CDK in the first load, over the size limit of both apps (110 kB more in eco-store).
- Nx did not know that the eco apps load `libs/core/styles/util/material`: a change there reused their old builds and skipped their checks. `eco-styles` now declares it.
- eco-store painted its background pattern on `body::after`, the element of the ring, so from 600 px up the ring had 5% opacity, with Tab too. In dark its color had a contrast of 1.8:1 with the page, and WCAG 1.4.11 asks for 3:1.

Done when `apps/tracker-a11y-e2e` and `apps/eco-a11y-e2e` check the ring after a key and after a click, its place in a menu and a dialog, and its opacity and contrast in eco-store and eco-admin, with tests that fail without the fix.
