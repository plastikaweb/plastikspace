# Plastikspace

Personal Nx monorepo (Angular 22, Tailwind 4, NgRx Signal Store) with 4 apps + e2e + ~130 libs.

<!-- nx configuration start-->
<!-- Leave the start & end comments to automatically receive updates. -->

## General Guidelines for working with Nx

- To explore the workspace, use `yarn nx show projects` and `yarn nx show project <name>`
- When running tasks (for example build, lint, test, e2e, etc.), always prefer running the task through `nx` (i.e. `nx run`, `nx run-many`, `nx affected`) instead of using the underlying tooling directly
- Prefix nx commands with the workspace's package manager (e.g., `pnpm nx build`, `npm exec nx test`) - avoids using globally installed CLI
- You have access to the Nx MCP server and its tools, use them to help the user
- For Nx plugin best practices, check `node_modules/@nx/<plugin>/dist/PLUGIN.md`. Not all plugins have this file - proceed without it if unavailable.
- NEVER guess CLI flags - always check nx_docs or `--help` first when unsure

## Scaffolding & Generators

- Eco libraries come from `yarn eco-lib`; other libraries from `yarn nx g @nx/angular:lib` (root `CLAUDE.md`, "Naming and Generating Libraries")

## When to use nx_docs

- USE for: advanced config options, unfamiliar flags, migration guides, plugin configuration, edge cases
- DON'T USE for: basic generator syntax (`nx g @nx/react:app`), standard commands, things you already know

<!-- nx configuration end-->

## Quick Reference

**Package manager:** Yarn 4 (Berry). Always prefix nx commands with `yarn` (e.g. `yarn nx test <project>`).
**Node:** 22 (`.nvmrc`). **Default branch:** `develop` (`nx.json` `defaultBase`).
**Setup:** `npm install -g rimraf` once globally, then `node tools/scripts/setup-local.js`.

## Core Conventions (ESLint-enforced)

- Standalone components only (don't set `standalone: true`, it's default). `ChangeDetectionStrategy.OnPush`.
- Use `input()`/`output()` functions, not decorators. Use `inject()`, not constructor DI.
- Signals with `set`/`update`, never `mutate`. Use `computed()` for derived state.
- Native control flow: `@if`, `@for`, `@switch` (no `*ngIf`/`*ngFor`/`*ngSwitch`).
- No `ngClass`/`ngStyle` — use `[class]`/`[style]` bindings.
- No `@HostBinding`/`@HostListener` — use `host` object in decorator.
- Private fields: ES6 `#fieldName`, not TS `private`.
- Module boundaries enforced via `@nx/enforce-module-boundaries`: the matrix is in `documentation/nx-architecture.md`, "Module boundaries".

## Apps

| App             | Backend                          | Local Command                                                   |
| --------------- | -------------------------------- | --------------------------------------------------------------- |
| **llecoop**     | Firebase (Firestore + Functions) | `yarn llecoop:local` (starts emulators + app)                   |
| **eco-store**   | PocketBase                       | `yarn eco-store:local` (starts PocketBase + app + SCSS watcher) |
| **eco-admin**   | PocketBase (shared)              | `yarn eco-admin:serve`                                          |
| **nasa-images** | NASA public API                  | `yarn nasa-images:serve`                                        |
| **plastikaweb** | GraphQL (Apollo)                 | `yarn plastikaweb:serve`                                        |

## Common Commands

```bash
# Test specific project
yarn nx test <project>                              # e.g. yarn nx test eco-store
yarn nx test <project> <path> --passWithNoTests=false # single file, path relative to the project root
yarn nx test <project> --testNamePattern="<pattern>"  # by test name
yarn nx test <project> --watch                        # watch mode

# Test all / affected
yarn test:all                                        # run-many --all with coverage
yarn affected:test                                   # affected vs develop
yarn check                                           # CI's fast checks and the affected tests, uncommitted work included

# Lint
yarn nx lint <project>
yarn lint:all
yarn lint:ci                                         # affected projects with the type-aware rules, as CI

# Build
yarn nx build <project>
yarn <app>:build:github                              # production build for CI

# E2E (Playwright, eco-admin only)
yarn eco-admin:e2e                                   # headless
yarn eco-admin:e2e:local                             # interactive

# Accessibility
yarn eco-a11y:e2e                                    # eco-store and eco-admin: Playwright + axe
yarn nasa-images:a11y                                # Pa11y: builds, serves, runs pa11y-ci

# Formatting
yarn format:write
yarn format:check

# i18n
yarn i18n:validate
yarn i18n:test

# Code generation
yarn plastikaweb:codegen                             # GraphQL types
```

## After Generating a Library

An eco library comes from `yarn eco-lib` (root `CLAUDE.md`, «Naming and Generating Libraries»), which already writes what this section asks for.
`lint` and `test` are inferred by `@nx/eslint/plugin` and `@nx/vitest` (Nx 24), so the generated `project.json` has `"targets": {}`.
Do not add them by hand. Coverage goes to the `reportsDirectory` in the project's `vite.config.mts`.
Check the resolved targets with `nx show project <name>`.
In its `vite.config.mts`, call `angular({ tsconfig: 'tsconfig.spec.json' })` like every other config, or building the graph prints «Unable to resolve tsconfig».

## PocketBase Schema Workflow (eco-store)

Every worktree shares the PocketBase on :8090, so its schema can hold edits made for another branch.
The pre-commit exports it only when the commit stages eco code: files under `libs/eco*` or the store, admin and PocketBase folders of `apps/` (their e2e included, `eco-a11y-e2e` not), Markdown aside.
When the export differs from the staged schema, it stages `pb_schema.json` once every other check has passed.
A commit that names its paths (`git commit <paths>`) keeps the file as it was, with a warning.
A commit with no eco code starts no PocketBase and does not say whether the live schema differs (TECH-12): `yarn eco-store:pb:export` and `yarn eco-store:pb:diff` do.
A `pb_schema.json` you staged yourself is kept and not exported; staged without eco code, it needs `ALLOW_SCHEMA_ONLY=1 git commit ...`.
A merge (a squash merge too), cherry-pick, revert or rebase in progress skips the export.
A cloud session of Claude Code skips it too (META-60): its clone has no `pb_data`, so the export would commit an empty schema.
A squash still needs eco code or `ALLOW_SCHEMA_ONLY=1` for a staged schema: git cannot tell one in progress from the `SQUASH_MSG` an abandoned squash leaves, and the hook says how to recover.
Next to a real merge or cherry-pick, git puts that `SQUASH_MSG` in the commit message (a cherry-pick then fails commitlint): the hook names the file, and deleting it fixes the message.
A commit that stops after the pre-commit (commitlint, an empty message) leaves the export staged, or only on disk after `git commit -a`.
The next commit unstages it and decides again, or keeps it when nothing else is staged or `ALLOW_SCHEMA_ONLY=1` is set; an export left only on disk is put back.
The hook knows its own export by a record that `.husky/post-commit` deletes once a commit lands with it.

Manual workflow:

1. Make changes in PocketBase Admin UI (`http://localhost:8090/_/`)
2. `yarn eco-store:pb:export` — exports to `apps/eco-pocketbase/pocketbase/pb_schema.json`
3. `yarn eco-store:pb:diff` — review changes
4. Commit schema with code changes

On every PR into develop that changes `pb_schema.json`, `.github/workflows/pb-schema-guard.yml` posts a per-collection summary.
It fails when no eco code changes (Markdown does not count), or when a collection or field disappears, unless the PR has the `pb-schema` label.
The staging sync drops a removed field with its data; it never deletes a collection, so a removed one stays on staging.
Like the sync, the check finds a collection by id or else by name, so a collection whose id changed under the same name is no removal.
View fields are matched by name, because their `_clone_` ids change each time the view is saved.
The label covers the schema of the head it was added at, which the workflow records in a comment of its bot.
Any later run whose schema differs from that head's, as the check reads it, removes the label, even when the check passes; add it again once the new summary is reviewed.
A record written before the label's latest addition (that run was dropped, or could not write) does not count,
and neither does a label with no record (added before the workflow kept one): remove it and add it again.
A re-run of an older run stops once the pull request's head has moved on (push, or remove and add the label); at the same head it takes the labels the pull request has now.

### Tenant isolation (META-44)

`yarn eco-store:pb:isolation` starts a PocketBase of its own (free port, empty data folder, `pb_schema.json` and `pb_hooks`) and runs
every actor against list, view, create, update and delete of every collection: two cooperatives, one user per role in each.
The pre-push runs it when the backend changes, and the `tenant-isolation` job of `pb-schema-guard.yml` on every PR that does.
Who may do what is written in `tools/scripts/pb-tenant-isolation.policy.cjs`, from intent and not copied from the rules.
A new collection, or a new relation to `tenants` or `users`, fails it until it has its entry there.
Access that is open and should not be is listed there under `KNOWN` with its task; the change that closes it removes its lines, or the suite fails.

### Hook scenarios (META-65)

`yarn eco-store:pb:scenarios` (`tools/scripts/pb-hook-scenarios.cjs`) starts the same throwaway PocketBase, never the one on `:8090`,
and runs requests as named actors, checking status and fields where the isolation suite does not look:
one default address per member (BUG-018), an order with more than 100 € of VAT (BUG-010), a request filed in another member's name, the `user` field of a request,
`processedAt` and `repliedAt` (server-owned), a resolved request that stays final (B-35), the revocation date of a restored invitation
and a used invitation that cannot be deleted or readdressed (B-36), the purge of old contact messages (AQ-12), who finds a member by email (B-11)
and the end date of a new trial (B-15). It runs wherever the isolation suite runs.
A scenario that fails today goes in its `KNOWN` with its task, and the run fails once it passes.
`yarn eco-store:pb:scenarios:test` checks that each scenario fails when its fix is taken out (the BUG-018 hook before its fix included).

## Pre-commit Hook (`.husky/pre-commit`)

Checks the **staged** content only; nothing unstaged enters the commit. Runs in order:

1. Task-docs guard: a TASKS doc staged with files other than Markdown stops the commit. A merge commit is not checked (META-67); a squash merge is.
2. Secret scan (META-45): `gitleaks git --pre-commit --staged` stops a commit that adds a secret, Markdown included, and prints the finding redacted.
   A false positive takes a `gitleaks:allow` comment on its line. Without gitleaks the hook stops: `brew install gitleaks` once per machine.
3. `tasks:check` when a TASKS or REQUIREMENTS doc is staged (no workflow state in them; a ClickUp ticket for each task).
4. PocketBase schema export when eco code is staged (see above): reuses a PocketBase already on :8090, otherwise starts and stops its own.
5. branch-lint and i18n:validate.
6. `check-eco-conventions` (META-15) when a template, component or stylesheet of the eco scope or of `libs/shared` or `libs/core` is staged:
   in eco, no bare form control and no hex color or `--mat-sys-*` declaration outside the token sources; in all three, nothing that only the status binding
   may write (`status-token`) and no CSS custom property that nothing declares (`unknown-token`);
   `documentation/css-styles.md`, "What `yarn eco-conventions:check` fails on".
7. `check-pb-hooks` (META-64) when a hook in `apps/eco-pocketbase/pocketbase/pb_hooks/` is staged: no top-level identifier read inside a handler,
   every path of an `on*` handler ends in `e.next()` or a thrown error, and no `catch` whose only calls go to `console`.
   An exception takes `// pb-hooks:check allow <rule>: <reason>` on the line before.
8. `nx show projects` when TypeScript under `apps/` or `libs/` is staged: ESLint's module-boundaries rule reads the cached Nx graph and skips itself without one.
9. `lint-staged` (`lint-staged.config.mjs`): ESLint `--fix` (problem and layout fixes only), markdownlint and Prettier on the staged files.
10. Stages the exported `pb_schema.json` when step 4 decided to.

`.husky/post-commit` only deletes the pre-commit's record of that export once the commit lands.
`tasks:check`, i18n:validate, `check-eco-conventions` and `check-pb-hooks` run on a copy of the index, so they read the content being committed.
Untracked files are never added: the hook lists them after the commit, and the pre-push warns about them.
Markdown-only commits skip the export and i18n. The affected lint over whole projects runs in CI, not in the hooks;
pre-push keeps the Nx tags check, format check, tenant isolation and the hook scenarios (when the backend changes),
lint-delta (no new ESLint warnings in touched files), affected test and build (one Nx call, META-47) and a11y.
In a cloud session it stops after lint-delta and leaves tests, builds and the eco a11y suite to CI (`documentation/claude-code.md`, "Cloud sessions").
ESLint in the hooks builds no TypeScript program, so the rules that need one (`no-deprecated`, `prefer-readonly`, the boolean `naming-convention` selector) only report in CI or with `yarn lint:ci` (META-13).
Where a worktree still runs another checkout's hooks («Worktrees» below) on a branch older than META-12, which has neither lint-staged nor `lint-staged.config.mjs`, the hook uses those of its own checkout.

While a commit runs, lint-staged keeps a `lint-staged automatic backup` entry on the stash, which every worktree shares.
Apply an entry by its SHA (`git stash apply <sha>`), never with `pop`: the `stash@{n}` numbers shift while any checkout is committing.
`git stash drop` takes no SHA, so find the entry's current `stash@{n}` right before dropping it: `git stash list --format='%gd %H'`.

## Commit-msg Hook (`.husky/commit-msg`)

commitlint (`commitlint.config.cjs`: type, header up to 100 characters, body up to 500), then `tools/scripts/check-commit-refs.cjs` (META-22) for what commitlint cannot see:

1. On a branch named `<type>/<clickup-id>-<words>`, the header names `#<clickup-id>`.
2. A commit that stages eco code (Markdown does not count) names a task ID in its header: a family of `tools/scripts/task-homes.json` (`BOT-04`, `META-22`) or an eco-admin row (`AP-0 0.7`).
3. A `feat`, `fix` or `perf` commit that stages anything but Markdown needs a changelog fragment that names the branch's ClickUp ID (META-78):
   a file in `changelog.d/`, added on the branch since it left develop (this commit included); later commits of the branch reuse it.
   A bullet in `CHANGELOG.md` does not count. How to write one: `documentation/commit-conventions.md`, "Changelog fragments".

Merge, revert, `fixup!` and `squash!` messages, and commits made during a merge, cherry-pick, revert or rebase, are not checked. `yarn commit-refs:test` covers the script.

## Worktrees (`tools/scripts/worktree-setup.cjs`)

Every checkout runs its own `.husky` hooks once `tools/scripts/worktree-setup.cjs` (META-34) has run in any of them, through `yarn worktree:setup` or `yarn husky-install`.
It writes a dispatcher into the shared git folder (`.git/husky-dispatch`) and points `core.hooksPath`, a setting all worktrees share, at it.
Git runs each hook from the top of the checkout that triggers it, and the dispatcher runs that checkout's `.husky/<hook>` the way husky's runner does (`node_modules/.bin` on the PATH, `sh -e`, `HUSKY=0`).
A checkout without a `.husky` folder cannot commit, merge or push, and says why; one that only lacks a hook skips it.
Before, `core.hooksPath` named the main checkout's `.husky/_`, so every worktree ran the main checkout's hooks.
`npx husky` sets it back to the relative `.husky/_`, which no worktree has (it is ignored), and worktrees then run no hook at all: run `yarn worktree:setup` again after it.
It also sets the shared `core.sshCommand` to `ssh -o ServerAliveInterval=30 -o ServerAliveCountMax=6` (META-35), unless it already holds another command; `GIT_SSH_COMMAND` still wins over it.
Git opens the SSH connection before the pre-push and sends the pack after it, so a long pre-push used to outlast an idle connection.

In a new linked worktree, run once, outside the Bash sandbox (it writes the shared git config and installs packages), with `node`:
Yarn runs no script, `yarn worktree:setup` included, in a checkout that has not been installed.

```bash
node tools/scripts/worktree-setup.cjs --branch <type>/<task-id>-<words>
```

Besides the hooks, it links `apps/eco-store/.env` and the PocketBase binary, `pb_data` and `pb_migrations` from the main checkout when the worktree has none of its own.
It links `.env.local`, the machine's Nx and Vitest parallelism (README "Installation"), and `.claude/settings.local.json`, the owner's own Claude Code settings, the same way.
One settings file then serves every checkout.
It renames the branch to the `--branch` name, checked against `branchNameLint.json`; on a `worktree-*` branch (the name `EnterWorktree` gives), which the branch lint rejects, it will not finish without one.
It runs `yarn install --immutable` when `node_modules` is missing (`--no-install` skips it). It can run again; `yarn worktree-setup:test` covers it.
`.claude/hooks/guard.sh` still refuses any Bash command that names `core.hooksPath`: this script is the way to change it.

**Do not bypass.** If the PocketBase binary isn't available, the hook may fail — install it via `yarn eco-store:pb:download`, in the main checkout when the worktree links it.

## Adding a check

A new lint rule, script, hook or CI step is seen to fail once on purpose before it is trusted, and the pull request says how it was made to fail (META-79).
A check that never fires looks the same as a clean repo: the lint rule for private fields had never fired until META-29.

## CI Strategy

- **PR:** `nx affected --target=test` (fast feedback)
- **Push to develop:** `nx run-many --target=test --all` (full validation + coverage badge)
- **A PR that only changes Markdown** skips the test, build and eco a11y steps (META-84); format, lint, the fast checks and the audit still run. If the changed files cannot be read, every step runs
- **A Markdown file never makes its app or library affected**: `.nxignore` lists `*.md` (META-86). `nx format` skips those files too unless it gets `--all`, so every call to it does
- **Format check** runs first, then lint → test → build (in that order)
- **Lint** runs with `ESLINT_TYPED=1`, the profile with the rules that need type information (META-13)
- Before it, `node tools/scripts/check.cjs --list` runs the fast checks in parallel (META-60). The list is `CHECKS` in that file and nowhere else:
  a new check, or the test of a new script, goes there, and `yarn check:test`, which CI runs just before, fails when a `tools/scripts/test-*` is missing from it
- **The same list before a push**: `yarn check` adds Prettier on the whole repo, ESLint errors and lint-delta on the files the branch touches, and the tests of the affected
  projects. It compares with the merge base with `origin/develop` (`--base <ref>` for a stacked branch) and does not fetch
- It exits 1 when something fails, 2 on a usage or git error, and 3 when what ran passed but the deadline (180 s, `--deadline <seconds>`) left tests
  unchecked, which it names. It always prints what it leaves for the pre-push and CI
- It runs markdownlint with the repo's config, which fixes what it can in the files, as `yarn markdownlint` does
- In Claude Code's Bash sandbox it always fails on `eco-test-user:test`, which cannot open a local port there (`listen EPERM`): run it outside the sandbox
- `yarn lint:profiles`, one of the list, lints a fixture with both ESLint profiles and checks every ESLint config in the fast one
- **Dependency audit** (`yarn audit:delta`, META-45): high and critical advisories may not grow past `tools/audit-baseline.json`
- A new one is fixed, or added with `yarn audit:delta --update` and a reason in the PR
- **Actions** are pinned by commit SHA with the version in a comment
- **Dependabot** (`.github/dependabot.yml`) bumps the actions and the npm packages monthly, grouped; Angular, Nx and NgRx majors go through `nx migrate`
- **llecoop-firebase** excluded from lint/test/build (handled separately)
- Nx Cloud for caching; CI falls back to local cache if unavailable
- Nx Cloud runs out of credits most months; `ci.yml` then sets `NX_NO_CLOUD=true`, and its 401 is harmless
- **Eco accessibility on a PR** (META-60): after the build, the "Eco a11y suite" step of `ci.yml` runs `eco-a11y-e2e` when Nx finds it affected
- **After each CI run on develop**: `eco-a11y.yml` (the Playwright suite of eco-store and eco-admin) and `nasa-images-pa11y.yml` (Pa11y)
- **eco-store on staging** (TECH-25): after a green CI run on develop, `eco-store-deploy-staging.yml` deploys if a `DEPLOY_PATHS` entry (`tools/scripts/staging-deploy.cjs`) changed since the last deploy
- The last deploy is the newest GitHub deployment with the task `deploy:eco-store`, which the workflow writes after each deploy. A deploy or a rollback by hand does not write it
- **PocketBase**: `pb-schema-guard.yml` on PRs that change its folder; `pocketbase-schema.yml` syncs the schema to staging on push to `develop`
- **Secrets** (META-57): deploy secrets live in the `staging` environment, which only `develop` may use (`eco-store-deploy-staging.yml` and `pocketbase-schema.yml` name it), and a new one goes there
- The other secrets are read by pull-request workflows: `CLAUDE_CODE_OAUTH_TOKEN` (`claude.yml`), `GIST_TOKEN`, `COVERAGE_GIST_ID` and `NX_CLOUD_ACCESS_TOKEN` (`ci.yml`)
- Coverage badge updates from `coverage/**/coverage-summary.json` on push to develop

## Commits

- Conventional commits via Commitizen: `yarn cz` (or `yarn nx cz`)
- Format: `<type>(<scope>): <subject>`
- Branch naming: `<type>/<description>` (banned: `wip`, `master`, `main`, `develop`, `staging`)
- Use the [`commitizen-git-flow` skill](.claude/skills/commitizen-git-flow/SKILL.md) for commit guidance
