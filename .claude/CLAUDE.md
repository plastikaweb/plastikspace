# Working in this repository with Claude Code

## Angular rules ESLint does not check

The ones it does check are in the root `CLAUDE.md`, "Code Quality Rules (ESLint)".

- **Animations:** CSS transitions and the compiler's `animate.enter` / `animate.leave`; `provideAnimations()` and `provideAnimationsAsync()` are deprecated.
- **Images:** `NgOptimizedImage` for every static image; it does not work for inline base64 images.
- **Components:** `changeDetection: ChangeDetectionStrategy.OnPush`, hand-written components included.
- **Services:** `providedIn: 'root'` for singletons; component-specific services in the component's `providers`.
- **Routing:** lazy-load feature routes from a `*.routes.ts` entry point per feature or scope. Guards are functional (`CanActivateFn`) and run before resolvers, so a guard cannot rely on resolver data of the same route.
- **RxJS interop:** `toSignal(obs$, { initialValue: ... })` for templates (no `undefined` in strict templates); `takeUntilDestroyed()` instead of a manual `ngOnDestroy` unsubscription.
- **Loading:** a view that reads data shows a skeleton it owns while its first read is out: bones in the shape of what will load, `aria-hidden`, in role colors, pulsing only under `prefers-reduced-motion: no-preference`, with a polite region that says it is loading. It ships with the feature, like the responsive layout and accessibility, not in a follow-up ticket. Patterns: the product list of eco-store and `eco-admin-allowlist.component.html`.

## When a skill and this file disagree, this file wins

The skills in `.claude/skills` are generic, written for any Angular project; this file and the root `CLAUDE.md` describe this repo. Where a skill recommends something these files rule out, follow these files and do not mix the two approaches. Known conflicts:

- **Forms.** `angular-forms` recommends Signal Forms. This repo builds forms with `@ngx-formly` and Angular Material: fields render inside `mat-form-field` with `matInput`, declared with their validators, expressions and hooks in a `*.config.ts` next to the component (`cart-shipping-form.config.ts`). Never write a bare `<input>`, `<select>` or `<textarea>`: in eco code, `yarn eco-conventions:check` fails on one.
- **Private fields.** The angular-\* skills write `private x = inject(...)`; here it is `readonly #x = inject(...)`.
- **rxjs.** It uses `*ngIf`, a `destroy$` with `takeUntil`, `console.error` and RxJS 8. This repo: native control flow, `takeUntilDestroyed()`, no `console`, RxJS 7.8.
- **Generating code.** `ng` is an alias of `nx` here, so the `ng new` and `ng generate` of angular-tooling go to Nx. Eco libraries come from `yarn eco-lib`, not from nx-generate.
- **Test setup.** angular-testing installs Vitest with npm and configures `angular.json`. This repo uses Yarn, has no `angular.json`, and Nx infers `vitest run` per project.
- **Colors.** tailwind-css-patterns uses palette classes (`bg-indigo-600`) and a `tailwind.config.js`. Colors here come only from Material roles through CSS custom properties (`bg-sys-tertiary-container`): no palette classes, no hex. The color of a state comes from the status binding instead ("Styling" in the root `CLAUDE.md`).
- **Injection tokens.** angular-di promotes an `InjectionToken` for each config value. Here a new token or provider needs a stated reason; reuse what exists first.
- **i18n.** i18n-localization shows react-i18next and next-intl. This repo uses ngx-translate with `i18n/{lang}.json` files.
- **Fonts.** frontend-design asks for distinctive fonts. The eco apps use Manrope for all text.

## Guards and deny rules

`.claude/hooks/guard.sh` runs before every Edit, Write and Bash call, and `permissions.deny` in `.claude/settings.json` refuses, in every permission mode, what loses work or reaches past a pull request: force and hard git commands, pushes to `main` or `develop`, merging a PR, dispatching a workflow, every deploy, changes to a PocketBase collection by MCP, and edits to the settings, hooks and skills of `.claude`. When one of them refuses a command, do what its message says. A refused command is the owner's to run: never reach it another way. What each one covers and misses: `documentation/claude-code.md`.

What to know before running a command:

- `git commit` and `git push` run unpiped, so the hook's exit code shows, and never skip the Husky hooks. The commit message goes in a file passed with `-F` and an absolute path.
- A deny rule matches anywhere in the command text, so a commit message, a heredoc or a grep that only names a denied command is refused too: reword it, or search with the Grep tool.
- To unstage, run `git reset -q -- <paths>`.
- `pb_schema.json` and `yarn.lock` are not edited by hand, and stopping, restarting or copying the local PocketBase on :8090 asks first, as a schema sync to it does.
- `tools/risk-lanes.json` gives each path a risk lane; a lane 3 file (hard to undo: PocketBase schema and hooks, the controls that judge your work, deploys, CI, the lockfile, MCP servers, `.env` files) asks before each edit. Edit those with Edit or Write, not from the terminal, which the guard cannot see.

## Sandbox

`sandbox.excludedCommands` runs `gh`, `git fetch`/`pull`/`push`/`ls-remote`, `git commit`, `git worktree` and the Angular builds outside the Bash sandbox, where they work. It applies only when every command of the call matches: with a `cd`, a redirect, a heredoc or a command substitution the call stays sandboxed and fails. The commands that write the index (`git add`, `git reset`) work sandboxed only in a worktree the session entered with `EnterWorktree`.

A new `gh` command that writes goes in `permissions.ask` of `.claude/settings.json`: leaving it out of `allow` is not enough.

## Stop check

When a turn ends, `.claude/hooks/stop-check.mjs` checks the files changed since the session started (ESLint errors, markdownlint, Prettier, related tests, task docs) and reports each new `eslint-disable`, `@ts-ignore`, `prettier-ignore`, `.skip` or `.only`. When something fails, the turn stays open with the findings: fix the cause rather than silencing it, or tell the user why it stays. It also lists the lane 2 and 3 files of the branch with what each lane asks for, which blocks nothing.
