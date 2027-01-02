# CLAUDE.md

Plastikspace is a personal Nx monorepo: Angular 22 apps over Firebase, PocketBase and HTTP or GraphQL backends. `yarn nx show projects` lists every project; versions are in `package.json`.

`develop` is the main branch and Nx's `defaultBase`: many tools assume `main`, and this workspace does not. The package manager is Yarn 4, and tasks run through Nx (`yarn nx <target> <project>`).

Read alongside this file:

- `apps/eco-store/CLAUDE.md`, working in `apps/eco-store/` or `libs/eco-store/*`.
- `apps/eco-pocketbase/CLAUDE.md`, working in `apps/eco-pocketbase/` or on anything that depends on its schema, hooks or API rules, from eco-admin too.

## Applications

- **eco-store** (PocketBase): multi-tenant storefront for consumer cooperatives.
- **eco-admin** (PocketBase): its admin panel, a CSR SPA with no SSR, served from its own origin. It shares the PocketBase of eco-store (`apps/eco-pocketbase`) and its `users` auth collection. Docs: `apps/eco-admin/{REQUIREMENTS,TASKS,DESIGN-BRIEF,DESIGN-REVIEWS}.md`.
- **nasa-images** (NASA API): image gallery with search.
- **plastikaweb** (GraphQL with Apollo): personal portfolio, a static site.
- **llecoop** (Firebase), with **llecoop-firebase** and **llecoop-triggers**: discontinued, kept only as Firebase reference code. Keep it compiling and green, with no visual checks.

Write a new task first in the TASKS doc of its home (`tools/scripts/task-homes.json`), with its full specification and `` `pending-ticket` `` where the ClickUp ID goes; then create the ticket from that entry and put its ID in place of the mark. Work can start before the ticket exists, so ClickUp being down stops nothing. The status, priority, order and blocks of a task live only in ClickUp, and `yarn tasks:check` fails on state in a TASKS doc. Read one task with `yarn task <ID>` instead of the whole file: eco-admin TASKS is 150 KB.

## Where things live

- The eco page map (URL → lib, access) is `tools/feature-map.json`, generated from the routes (`yarn feature-map`); CI fails when it is stale.
- Workspace scripts and their tests: `tools/scripts/`. MCP servers of the repo: `.mcp.json`.
- The eco PocketBase backend (schema, hooks, scripts, docs) is `apps/eco-pocketbase/`; its `.env` files stay in `apps/eco-store/`.
- Long-form docs: `documentation/` (nx-architecture, code-style, accessibility, css-styles, commit-conventions, git-flow, i18n, claude-code). `AGENTS.md` details the git hooks, worktrees and CI.

## Common Commands

```bash
yarn <app>:serve                      # dev server (eco-store with its backend: apps/eco-pocketbase/POCKETBASE.md "Essential Commands")
yarn nx test <project>                # unit tests of one project
yarn nx test <project> <file> --passWithNoTests=false   # one spec file, path relative to the project root
yarn nx test <project> --testNamePattern="<pattern>"     # tests by name
yarn affected:test                    # affected projects vs develop
yarn check                            # CI's fast checks and the affected tests, uncommitted work included (3 min at most)
yarn nx lint <project>                # fast lint profile, as hooks and editors run it
yarn lint:ci                          # affected projects with the type-aware rules, as CI runs them
yarn eco-a11y:e2e                     # build eco-store and eco-admin, run their Playwright + axe suite
yarn tracker-a11y:e2e                 # the same for the tracker
yarn i18n:validate                    # language files against each other and against the code
yarn format:check
yarn plastikaweb:codegen              # plastikaweb GraphQL types
POCKETBASE_ENV=development yarn eco-store:pb:sync   # push pb_schema.json to the local PocketBase (refused with no POCKETBASE_ENV)
```

`vitest run` runs in the project root, so a spec path from the repo root matches nothing, and the workspace's `passWithNoTests` would report that as a pass: keep `--passWithNoTests=false`.

## Library Architecture

Libraries are organized by scope (`core`, `shared`, `eco` for what eco-store and eco-admin share, or one app) and by type (`feature`, `data-access`, `ui`, `util`, `entity`), and each carries both tags. ESLint enforces who may import whom: read the matrix in `documentation/nx-architecture.md` "Module boundaries" before you place a library or add a dependency between two. Import across libraries only through the aliases of `tsconfig.base.json` (`@plastik/core/util/api-http`); each library exports through its `index.ts`.

Each backend has its data-access layer in `libs/core/util/api-*`, on the interfaces of `api-base`; the NgRx Signal Store features per backend are in `libs/shared/signal-state/`, and auth in `libs/shared/auth/`. Read `documentation/signal-store.md` before you write or change a store.

### Naming and Generating Libraries

- **Eco and tracker libraries** (`libs/eco-store`, `libs/eco-admin`, `libs/eco`, `libs/tracker`): `yarn new-lib` asks for app, domain, type and name, and writes the names, tags, alias and configs. The alias edits `tsconfig.base.json`, which makes every project affected: one new library per small PR.
- **Other libraries**: `yarn nx g @nx/angular:lib libs/<scope>/<type>/<name> --tags=scope:<scope>,type:<type>`, the main file named after the full path (`booking-feature-destination.component.ts`); then match `eslint.config.mjs` and `vite.config.mts` to a sibling library.
- `lint` and `test` are inferred from `eslint.config.mjs` and `vite.config.mts`, so a `project.json` declares neither; a new `vite.config.mts` keeps `angular({ tsconfig: 'tsconfig.spec.json' })`.

## Code Quality Rules (ESLint)

ESLint reports each rule at its line (pre-commit, Stop hook, editor); `documentation/code-style.md` "Lint rules" lists them all. What to know before writing:

- **Private fields**: `#field`, not the TypeScript `private` modifier. Fields set by `input()`, `model()`, `output()` or `outputFromObservable()` can be neither (the Angular compiler rejects `#`, NG1053), and a signal query may keep `private`. Private methods and constructor parameter properties keep `private`.
- **JSDoc**: a description starts with a capital letter and contains a period; a `function` declaration needs a block, and `@param`/`@returns` need their `{type}`.
- **Angular**: signal inputs and queries, `readonly` on every signal property, `inject()`, `output()`, native control flow, `type` on every `<button>`; no `standalone: true`, `@HostBinding`/`@HostListener` or `NgClass`/`NgStyle`. What ESLint does not check is in `.claude/CLAUDE.md`.
- No `console` outside `*.spec.*`, no vague names (`data`, `info`, `temp`, `val`, `item`…), booleans with `is`/`has`/`can`/`should`/`will`, a blank line before a `return`.
- **Warnings may not grow**: `yarn lint:delta` fails when a file the branch touches has more ESLint warnings than at the merge base.
- **Type-aware rules run in CI only** (`prefer-readonly`, `no-deprecated`, boolean names): `yarn lint:ci` runs them locally. A TypeScript file that no tsconfig includes fails there ("was not found by the project service"): add it to a tsconfig, or to `TS_DEFAULT_PROJECT` in the root `eslint.config.mjs`.

## Testing and Accessibility

- **Vitest** for unit tests, set up in each project's `src/test-setup.ts`.
- **E2E** (`yarn eco-admin:e2e`, Playwright): no hook or CI job runs it and it is no acceptance check, so do not run it to verify a change. New suites use Playwright too; the other apps have none.
- Every app targets **WCAG 2.2 AA**. `yarn eco-a11y:e2e` checks the eco apps screen by screen, with no PocketBase; the pre-push and a PR's CI run it when Nx finds it affected. `yarn tracker-a11y:e2e` does it for the tracker, in CI only. `yarn nasa-images:a11y` runs Pa11y; plastikaweb has no accessibility check. What the tools miss and has to be checked by hand: `documentation/accessibility.md`.
- **i18n** is ngx-translate, checked by `yarn i18n:validate`. What it misses: `documentation/i18n.md` "Validation".

## Styling

Tailwind CSS 4, Angular Material 22 and SCSS, with the theme in `libs/core/styles`; conventions in `documentation/css-styles.md`. In eco code, `yarn eco-conventions:check` (pre-commit and CI) fails on a bare form control, a color outside the token sources or a `var()` that nothing declares; the same document has its rules and the comment that allows an exception.

**The color of a state**: a component takes a `StatusVariant` (`@plastik/core/entities`), puts it on an element as `data-status` and paints with `bg-status-bg text-status-fg border-status-edge`, or with `text-status-ink` where the variant shows as text with no fill under it. An icon inside takes the color of that text with no rule of its own, and no component names a variant next to a color.

## Blocking bugs

A change that lets one cooperative read or write another's records, or that exposes or changes a member's personal data beyond the caller's role (an API rule that opens a collection included), is a blocking bug whatever else the PR fixes. `REVIEW.md` ranks the rest.

## Git Workflow

- Branches: `<type>/<description>` or `<type>/<task-id>-<description>`, with a type from `branchNameLint.json`.
- Commits: the `commitizen-git-flow` skill is the source of truth (`<type>(<scope>): #<clickup-id> <description>`, scopes in `.cz-config.cjs`). The hooks check the ClickUp ID, a task ID on eco code and the changelog fragment: `yarn changelog:new "<title>" --task <TASK-ID>` writes it in `changelog.d/`, and no branch edits `CHANGELOG.md` (`documentation/commit-conventions.md`, "Changelog fragments").
- Each task is programmed in its own worktree, in its own window and session. The main checkout stays on `develop`, and a guard refuses Claude's edits there and in a worktree other than the session's: propose a worktree, or enter one with `EnterWorktree` when asked to do the work from the main checkout. A new task there starts with a plan in plan mode, and no file is edited until the user approves it (`documentation/claude-code.md`, "Parallel tasks").
- Worktrees: run `node tools/scripts/worktree-setup.cjs --branch <type>/<task-id>-<words>` outside the Bash sandbox before the first commit (not `yarn worktree:setup`: Yarn runs no script before the worktree is installed), so the worktree runs its own hooks and has the main checkout's ignored files (AGENTS.md "Worktrees").

`autoskills` and `nx configure-ai-agents` write generated blocks into this file, which every call then loads (38 KB for the first): delete them if they come back.
