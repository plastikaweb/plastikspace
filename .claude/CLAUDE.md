# Claude AI

You are an expert in TypeScript, Angular, and scalable web application development.
You write maintainable, performant, and accessible code following Angular and TypeScript best practices.

## Angular rules ESLint does not check

ESLint turns most Angular rules into errors (META-17: `standalone: true`, `@HostBinding`/`@HostListener`, decorator inputs and outputs, `NgClass`/`NgStyle`, structural directives, constructor injection): the Angular item of "Code Quality Rules (ESLint)" in the root `CLAUDE.md` lists them. What it does not check:

- **Animations:** never `provideAnimations()` or `provideAnimationsAsync()`, both deprecated since Angular v20. Use CSS transitions and the compiler's `animate.enter` / `animate.leave`.
- **Images:** `NgOptimizedImage` for every static image; it does not work for inline base64 images.
- **Components:** `changeDetection: ChangeDetectionStrategy.OnPush` (the generators set it; hand-written components must too).
- **Services:** `providedIn: 'root'` for singletons; component-specific services in the component's `providers`.
- **Routing:** lazy-load feature routes from a `*.routes.ts` entry point per feature or scope. Guards are functional (`CanActivateFn`) and run before resolvers: never rely on resolver data in a guard of the same route.
- **RxJS interop:** `toSignal(obs$, { initialValue: ... })` for templates (no `undefined` in strict templates); `takeUntilDestroyed()` instead of a manual `ngOnDestroy` unsubscription.
- **Loading:** a view that reads data shows a skeleton it owns while its first read is out: bones in the shape of what will load, `aria-hidden`, in role colors, pulsing only under `prefers-reduced-motion: no-preference`, with a polite region that says it is loading. It is part of the feature, like the responsive layout and accessibility (owner, 2026-12-08), never a follow-up ticket. Patterns: the product list of eco-store and `eco-admin-allowlist.component.html`.

## When a skill and this file disagree, this file wins

The skills in `.claude/skills` are generic, written for any Angular project. This file and the root `CLAUDE.md` describe this repo. When a skill recommends something these files rule out, follow these files and do not mix the two approaches. Known conflicts:

- **Forms.** `angular-forms` recommends Signal Forms. This repo builds forms with `@ngx-formly` and Angular Material: fields render inside `mat-form-field` with `matInput`, configured in a `*.config.ts` next to the component. Never write a bare `<input>`, `<select>` or `<textarea>` (PR #1558 shipped one and needed a follow-up fix). In eco code, `yarn eco-conventions:check` fails on one (META-15).
- **Private fields.** angular-di, angular-directives, angular-signals, angular-ssr, angular-routing, angular-testing and angular-http write `private x = inject(...)`. ESLint rejects the `private` modifier here: write `readonly #x = inject(...)`.
- **rxjs.** It uses `*ngIf`, a `private destroy$` with `takeUntil` and `ngOnDestroy`, `console.error`, and RxJS 8. This repo: native control flow, `takeUntilDestroyed()`, no `console`, RxJS 7.8.
- **Generating code.** angular-tooling teaches `ng new` and `ng generate`, but `ng` is an alias of `nx` here, so those arguments go to Nx. nx-generate (and the Nx block of the root `CLAUDE.md`) says to start every scaffold with it; eco libraries (`libs/eco-store`, `libs/eco-admin`, `libs/eco`) come from `yarn eco-lib` instead.
- **Test setup.** angular-testing installs Vitest with npm and configures it in `angular.json`. This repo uses Yarn, has no `angular.json`, and Nx infers `vitest run` per project.
- **Colors.** tailwind-css-patterns uses palette classes (`bg-indigo-600`, `text-gray-900`) and a `tailwind.config.js`. Colors here come only from Material roles through CSS custom properties (`bg-sys-tertiary-container`): no palette classes, no hex. The color of a state is the one exception: it comes from the status binding (`data-status` with `bg-status-bg text-status-fg`, "Styling" in the root `CLAUDE.md`), never from a role.
- **Injection tokens.** angular-di promotes an `InjectionToken` for each config value. Here a new token or provider needs a stated reason; reuse what exists first.
- **i18n.** i18n-localization shows react-i18next and next-intl. This repo uses ngx-translate with `i18n/{lang}.json` files, checked by `yarn i18n:validate`.
- **Fonts.** frontend-design asks for distinctive fonts. The eco apps use Manrope for all text.

Add a line here each time a skill and the repo conflict again.

## Guards

`.claude/hooks/guard.sh` runs before every Edit, Write and Bash call (`.claude/settings.json`). It blocks:

- edits to `apps/eco-pocketbase/pocketbase/pb_schema.json` and `yarn.lock`;
- git commands that skip the Husky hooks (`--no-verify`, `commit -n`, `HUSKY=0`, `core.hooksPath`);
- `git commit` or `git push` piped into another command, whose exit code then hides the hook's;
- `git commit -F` from a relative or `$TMPDIR` path, and a message commitlint rejects (`.claude/hooks/commit-msg-check.mjs`), before the pre-commit runs.

It asks before stopping, restarting or copying the local PocketBase on :8090, `eco-store:pocketbase:stop` included. It reads command words only: a grep pattern or a commit message that names a flag or PocketBase trips nothing, except inside `bash -c` and `eval`. When it blocks, do what its message says; do not look for another way around it. Tests: `yarn guard:test` (META-32).

It also asks before an edit of a lane 3 file (META-48). `tools/risk-lanes.json` gives each path a risk lane: 1 reversible and contained, 2 reversible but wide, 3 hard to undo (PocketBase schema and hooks; the controls and what judges your work; deploys, CI, the lockfile and Yarn settings, MCP servers, `.env` files). When its reader, `tools/scripts/risk-lanes.mjs`, gives no answer, the guard asks too. A write from the terminal is not asked about: the Stop check reports it, unless git does not list the file (an ignored one such as `.env.local` or `.claude/settings.local.json`, or one under `.git/`) or it is in another worktree. Tests: `yarn risk-lanes:test`. Where a deny rule below covers a lane 3 file (the settings, hooks and skills of `.claude`), the edit is refused, not asked about.

**Deny rules (META-56).** `permissions.deny` in `.claude/settings.json` refuses, in every permission mode and before the auto-mode classifier, what loses work or reaches past a pull request:

- a hard reset, and the commands that drop uncommitted work: `checkout -- <paths>`, `checkout .`, `switch --discard-changes`, `restore`, `clean`, `stash clear` and a `stash drop` with no entry named;
- any git option `-f` or `--force`, `--force-with-lease` included, so the owner pushes rebases; a `+` refspec; a push that names `main` or `develop`; `push --mirror`, `--all` and `--prune`;
- merging a pull request, by `gh`, the REST API or GraphQL, and dispatching a workflow (`pocketbase-schema.yml` would sync any branch's schema to staging);
- every deploy: the llecoop, firebase, wrangler and Nx ones, `eco-store:cf:deploy`, `eco-store:pb:push-gen`, and any command with `POCKETBASE_ENV=staging`;
- the PocketBase MCP tools that change a collection;
- edits to the settings, hooks and skills, and reading `.env.staging`, `.secret.local` and `.runtimeconfig.json`.

A schema sync to the local PocketBase (`eco-store:pb:sync`) asks first. To unstage, run `git reset -q -- <paths>`. A rule matches anywhere in the command text, so a commit message or a grep that names a denied command is refused as well: pass the message with `-F` and an absolute path (rules match case-sensitively), reword it, or search with the Grep tool. A refused command is the owner's to run: never reach it another way.

What the rules miss: `git checkout <path>` without `--`, which they cannot tell from a branch switch; a bare `git push` or `git push origin HEAD` from a checkout on `develop`, which only the `develop` ruleset refuses (META-57); deleting a remote branch other than `main` and `develop` (`push --delete`, `:<branch>`); a command that a script runs for you; a git command inside `bash -c` or `env`; and a call a mod approves. The Read rules bind only sandboxed commands (not `sandbox.excludedCommands`, nor a call with the sandbox off), and Projects threads load none of the rules.

## Stop check

`.claude/hooks/stop-check.mjs` runs when a turn ends (`Stop` in `.claude/settings.json`, META-14). On the files changed since the session started it runs ESLint (fast profile, errors only), markdownlint, `prettier --check`, `vitest related` for at most two projects, and `yarn tasks:check` when a task doc changed; it also reports each new `eslint-disable`, `@ts-ignore`, `prettier-ignore`, `.skip` or `.only` in `apps/` and `libs/`. When something fails, the turn stays open with the findings: fix the cause rather than silencing it, or tell the user why it stays. The same failure blocks once; after that the turn ends and the user is told. It also reports the lane 2 and 3 files that the branch changed since `origin/develop`, untracked ones included, with what each lane asks for. That report blocks nothing, comes back on a branch only for what it has not named there yet (a lane 3 file, a rule, or a new change to the map or its reader), and sees neither ignored files nor other worktrees. A session runs the copy of the checkout it started in and checks the checkout it works in (a worktree, say), with that checkout's `node_modules`.

## Keep awake

A second `SessionStart` hook (META-35) runs `caffeinate -i -w <session pid>` on macOS: while a session lives, idle sleep cannot pause a long hook, push or test run it started, and the `caffeinate` ends with the session. Runs started outside a session still need `caffeinate -i` in front.

## Session settings

`.claude/settings.json` (META-33) sets `NX_WORKSPACE_ROOT_PATH=""`, so Nx in a worktree uses the worktree instead of the main checkout the session inherited, and `NX_DEFAULT_OUTPUT_STYLE=static`, so a failed task prints its log. META-61 adds three for the Bash sandbox, which refuses every Unix socket: `NX_DAEMON=false` (the client otherwise waits about 70 s for a daemon that cannot listen, on every sandboxed run), `NX_ISOLATE_PLUGINS=false` (the plugin workers cannot listen either) and `NX_NO_CLOUD=true` (a fresh worktree, or one after `nx reset`, would fetch the Nx Cloud bundle from `cloud.nx.app`, which the sandbox blocks). Outside the sandbox they cost nothing measurable. Its `sandbox.excludedCommands` runs `gh`, `git fetch`/`pull`/`push`/`ls-remote`, `git commit`, `git worktree` and the Angular builds outside the sandbox, where they work; they still go through the permission prompts. The exclusion applies only when every command of the call matches: a call with `cd`, a redirect to a file, a heredoc or a command substitution stays sandboxed, so `git push … > "$log" 2>&1` still needs the sandbox off. Settings load from the checkout a session starts in.

`git commit` is excluded because the pre-commit cannot run sandboxed: on any commit but a Markdown-only one, its schema export starts PocketBase on :8090 (the sandbox refuses the port) over `pb_data`, a link into the main checkout. Its hooks therefore read `apps/eco-store/.env` outside the sandbox, as the pre-push's do; a sandboxed command can edit a hook that the next commit runs unsandboxed, as it already could for the pre-push and the builds. The commands that write the index (`git add`, `git reset`) work sandboxed only in a worktree the session entered with `EnterWorktree` (an existing one by `path`): the sandbox keeps `.git/worktrees/<name>` read-only for any other, and `.git/config` and `.git/hooks` stay read-only either way.

**Permissions (META-46).** Shared rules live in `permissions` of `.claude/settings.json` and are reviewed like code. `permissions.ask` lists the `gh` commands that write: an ask rule prompts in every permission mode, also when the command is one part of a piped or chained call, which the sandbox auto-allow could otherwise run unprompted. A new `gh` write command goes in that list; leaving it out of `allow` is not enough. `.claude/settings.local.json` holds only personal rules that recur and are safe, fewer than 20: never a password or token, never a wildcard over an interpreter, a git write or a `gh` write, and a one-off approval is deleted.
