# Claude Code in this repository

How this repository controls Claude Code: the guard, the deny rules, the Stop check, cloud sessions, the session settings and the permissions.
[`.claude/CLAUDE.md`](../.claude/CLAUDE.md) keeps the short form that every session loads; this file has the details, for whoever changes one of these
controls or needs to know why a command was refused.

## Guards

`.claude/hooks/guard.sh` runs before every Edit, Write and Bash call (`.claude/settings.json`). It blocks:

- edits to `apps/eco-pocketbase/pocketbase/pb_schema.json` and `yarn.lock`;
- edits to the main checkout, or to a worktree other than the session's ([Parallel tasks](#parallel-tasks));
- git commands that skip the Husky hooks (`--no-verify`, `commit -n`, `HUSKY=0`, `core.hooksPath`);
- `git commit` or `git push` piped into another command, whose exit code then hides the hook's;
- `git commit -F` from a relative or `$TMPDIR` path, and a message commitlint rejects (`.claude/hooks/commit-msg-check.mjs`), before the pre-commit runs.

It asks before stopping, restarting or copying the local PocketBase on :8090, `eco-store:pocketbase:stop` included. It reads command words only: a grep pattern
or a commit message that names a flag or PocketBase trips nothing, except inside `bash -c` and `eval`. When it blocks, do what its message says; do not look for
another way around it. Tests: `yarn guard:test` (META-32).

It also asks before an edit of a lane 3 file (META-48). `tools/risk-lanes.json` gives each path a risk lane: 1 reversible and contained, 2 reversible but wide,
3 hard to undo (PocketBase schema and hooks; the controls and what judges your work; deploys, CI, the lockfile and Yarn settings, MCP servers, `.env` files).
When its reader, `tools/scripts/risk-lanes.mjs`, gives no answer, the guard asks too. A write from the terminal is not asked about: the Stop check reports it,
unless git does not list the file (an ignored one such as `.env.local` or `.claude/settings.local.json`, or one under `.git/`) or it is in another worktree.
Tests: `yarn risk-lanes:test`. Where a [deny rule](#deny-rules) covers a lane 3 file (the settings, hooks and skills of `.claude`), the edit is refused, not
asked about.

## Deny rules

META-56. `permissions.deny` in `.claude/settings.json` refuses, in every permission mode and before the auto-mode classifier, what loses work or reaches past a pull request:

- a hard reset, and the commands that drop uncommitted work: `checkout -- <paths>`, `checkout .`, `switch --discard-changes`, `restore`, `clean`, `stash clear` and a `stash drop` with no entry named;
- any git option `-f` or `--force`, `--force-with-lease` included, so the owner pushes rebases; a `+` refspec; a push that names `main` or `develop`; `push --mirror`, `--all` and `--prune`;
- merging a pull request, by `gh`, the REST API or GraphQL, turning on its auto-merge, and dispatching a workflow (`pocketbase-schema.yml` would sync any branch's schema to staging);
- every deploy: the llecoop, firebase, wrangler and Nx ones, `eco-store:cf:deploy`, `eco-store:pb:push-gen`, and any command with `POCKETBASE_ENV=staging`;
- the PocketBase MCP tools that change a collection;
- edits to the settings, hooks and skills, and reading `.env.staging`, `.secret.local` and `.runtimeconfig.json`.

A schema sync to the local PocketBase (`eco-store:pb:sync`) asks first. To unstage, run `git reset -q -- <paths>`. A rule matches anywhere in the command text,
so a commit message or a grep that names a denied command is refused as well: pass the message with `-F` and an absolute path (rules match case-sensitively),
reword it, or search with the Grep tool. A refused command is the owner's to run: never reach it another way.

What the rules miss: `git checkout <path>` without `--`, which they cannot tell from a branch switch; a bare `git push` or `git push origin HEAD` from a
checkout on `develop`, which only the `develop` ruleset refuses (META-57); deleting a remote branch other than `main` and `develop` (`push --delete`,
`:<branch>`); a command that a script runs for you; a git command inside `bash -c` or `env`; and a call a mod approves. The Read rules bind only sandboxed
commands (not `sandbox.excludedCommands`, nor a call with the sandbox off), and Projects threads load none of the rules.

## Stop check

`.claude/hooks/stop-check.mjs` runs when a turn ends (`Stop` in `.claude/settings.json`, META-14). On the files changed since the session started it runs ESLint
(fast profile, errors only), markdownlint, `prettier --check`, `vitest related` for at most two projects, and `yarn tasks:check` when a task doc changed; it
also reports each new `eslint-disable`, `@ts-ignore`, `prettier-ignore`, `.skip` or `.only` in `apps/` and `libs/`. When something fails, the turn stays open
with the findings: fix the cause rather than silencing it, or tell the user why it stays. The same failure blocks once; after that the turn ends and the user is
told. It also reports the lane 2 and 3 files that the branch changed since `origin/develop`, untracked ones included, with what each lane asks for. That report
blocks nothing, comes back on a branch only for what it has not named there yet (a lane 3 file, a rule, or a new change to the map or its reader), and sees
neither ignored files nor other worktrees. A session runs the copy of the checkout it started in and checks the checkout it works in (a worktree, say), with
that checkout's `node_modules`.

In a cloud session it does nothing: `cloud-check.mjs` takes its place ([Cloud sessions](#cloud-sessions)).

## One task per session

`tools/scripts/session-task.cjs` runs on every prompt (`UserPromptSubmit` in `.claude/settings.json`, META-85). A prompt that starts a task names the session
`<ID> · <title>`, so the window says what it is working on. When the session already has another task, the prompt is stopped and given back: finish what the
first task has open, run `/clear` and paste it. The same prompt with `--here` at the end goes on without clearing, and from then on both tasks belong to the session.

- **What starts a task**: a verb joined to its ID, in Spanish or English ("empieza META-70", "haz el plan de BUG-021", "do META-70", "la siguiente: META-70"),
  or a prompt that is only the ID, or the ID and its title (`META-70 — …`). A task ID or a ClickUp ID, in either case. Naming a task in another way, in a
  question or in text pasted next to your own words starts nothing; a prompt that is only pasted text is read as your own.
  A phrase it does not know starts nothing either: the prompt goes through and the title stays as it was.
- **The title** comes from the task docs of the checkout the session works in, then from the prompt, and else it is the ID alone. The hook never calls ClickUp.
- **A title you set by hand** stays until the session starts another task.
- **The state** is a file per session in `claude-session-task/` of the git folder that all worktrees share, deleted after 30 days. The session title cannot hold
  it: `/clear` gives the session a new ID but leaves the old title.

When the hook fails, the prompt goes through; `claude --debug` shows the reason. Tests: `yarn session-task:test`, in `yarn check`.

## Parallel tasks

META-92. One task, one worktree, one editor window, one Claude session. The main checkout stays on `develop`, in a window of its own that programs nothing: its
session creates and deletes the worktrees, and its terminal runs the PocketBase that they all share.

1. **Pick** tasks that do not touch the same screen, the same PocketBase schema or a new library each (a new library edits `tsconfig.base.json`).
2. **Create** a worktree per task, from the session of the main checkout:

   ```bash
   git fetch origin develop
   git worktree add --no-track -b <type>/<clickup-id>-<words> .claude/worktrees/<task>-<words> origin/develop
   cd .claude/worktrees/<task>-<words> && node tools/scripts/worktree-setup.cjs   # outside the Bash sandbox
   ```

3. **Open** each one in its own window ("Open Worktree in New Window" in Source Control, or File > New Window and open the folder), start a Claude session
   there and name the task ("empieza INF-01"). Tell it which other task is under way, and what that one touches.
4. **Plan** first: Claude reads the specification and the code, presents a plan in plan mode, and edits nothing until you approve it. Only a task that already has
   an approved plan, or one you say to do without, skips this.
5. **Serve** from the window of the task. `yarn tracker:serve` takes a free port and prints the address and the branch. `yarn tracker:pb:run` can be run in any
   window: it uses the PocketBase that is already running, or starts the one of the main checkout.
6. **After the first merge**, the other branches take in `develop`.
7. **Once a pull request is merged**, close its window and ask the session of the main checkout to delete the worktree and its local branch. Never use a worktree
   for a second task.

What notices a session that leaves the flow:

- **An edit in the wrong checkout is refused.** `guard.sh` asks `tools/scripts/worktree-guard.cjs`, which refuses a file of the main checkout, and a file of a
  worktree other than the one the session works in. That covers any task, a line in a `TASKS.md` included. Files outside the repository and files that git
  ignores pass. Tests: `yarn worktree-guard:test`.
- **A task started in the main checkout** goes through with a notice, so that Claude proposes a worktree before programming. Reading and planning are fine there.
- **A task started in its worktree** gives a notice to begin with the plan. It is a reminder, not a lock: nothing refuses an edit made without one.
- **A worktree whose branch is already in `develop`** gives a notice once per session, and again if a task starts there, so that Claude says it can be deleted.
  These notices come from `session-task.cjs`.

When you ask the session of the main checkout to program a task itself, it creates the worktree and enters it with `EnterWorktree`; from then on it may edit that
worktree and no other. Nothing of this applies in a cloud session, which has a clone of its own.

What it misses: your own edits; a file written from the terminal; two sessions in one worktree; a session whose terminal moved (`cd`) into another worktree, which
then counts as working there. A merged branch is seen only after a `git fetch`, and not when it was merged by squash or rebase.

## Cloud sessions

META-60. A cloud session (claude.ai/code, `claude --cloud`) works on a fresh clone of the pushed branch in an Ubuntu machine. It loads the hooks and the `deny`
and `ask` rules of `.claude/settings.json`, but not `allow`, nor anything from `.claude/settings.local.json`. Everything below depends on
`CLAUDE_CODE_REMOTE=true`, which Claude Code sets there and not on a computer.

**The environment**, created once in claude.ai/code:

- Network: "Limited", with the package managers. Yarn comes from the npm registry, gitleaks and PocketBase from GitHub.
- Variables: none. No real secret goes there: the repository is public, and a session can print what it reads.
- Setup script, which finds the clone wherever it is and never keeps a session from starting:

  ```bash
  f=$(find / -path '*/tools/scripts/cloud-setup.sh' -not -path '/proc/*' 2>/dev/null | head -n 1)
  [ -z "$f" ] || bash "$f" || true
  ```

`tools/scripts/cloud-setup.sh` installs Yarn, the packages, gitleaks (fixed version and checksum) and the PocketBase binary, writes an `apps/eco-store/.env`
with made-up credentials and links Chrome where Playwright looks for it. It can run again: what is in place stays.

**The branch** is picked inside the environment dropdown of claude.ai/code, `develop` by default. The session says that it pushes straight to the branch you
pick: to keep a branch as it is, say so in the prompt.

**The cached machine.** The platform keeps a copy of the machine after the setup script, for about two days or until the script or the allowed hosts change. The
copy holds the local branch it was made with, and a later session on that branch starts on the old commit, old hooks included (seen twice in the trial). To get
a new machine, add or change a command in the setup script of the environment, such as `echo "rebuild 2"`, save it and open a new session: in the trial that one
started on the last commit, with `origin/develop` in place.

**The hook**, `.claude/hooks/cloud-check.mjs`, on two events:

- `SessionStart` fetches `origin/develop` with its history (the clone is shallow and has no `develop`, which `yarn check` and the pre-push compare with), puts the
  git hooks in place and runs `cloud-setup.sh` again, since the cached machine can be older than the branch. It cannot stop a session, so it prints what is
  missing for Claude to read. It also says when the branch is behind GitHub, or a new branch behind `develop`, and moves nothing.
- `Stop` fetches `origin/develop` and runs `yarn check` on the whole branch, committed or not. While it fails, the turn stays open with the summary, three times
  in a row at most; then the turn ends and the user is told that the branch is still red. When the 180 s of `yarn check` are not enough, the turn ends and the
  user is told what was not checked. A tree that already passed is not checked again.

`yarn cloud-check:test` covers it.

The platform has a `Stop` hook of its own, which asks for a commit and a push while there are uncommitted changes. Both run at the same stop, so the message of
`cloud-check.mjs` says to fix the cause before any commit or push. That is an instruction, not a lock: a red branch can still be pushed, and CI judges it.

**The git hooks** run, with two differences: the pre-commit exports no PocketBase schema, since the clone has no data and the export would commit an empty one,
and the pre-push stops after lint-delta. CI then runs the tests, the builds and the eco accessibility suite on the pull request. `nasa-images:a11y` runs only
after the merge.

**Measured in a real session** (2026-12-26, 4 cores, 15 GB): the setup script takes 40 s, `SessionStart` 6 s plus about 3 s of fetch, `yarn check` 18 s with no
affected project and 83 s with 19, the pre-push 4 s and a commit of eco code 6 s.

**Not proved yet**:

- a change that affects many projects: on 4 cores it can pass the 180 s of `yarn check` and leave its tests to CI;
- that `cloud-setup.sh` can create the Chrome link: the machine of the trial had Chrome in place already;
- the warning about a branch behind GitHub: the sessions that started behind ran the hook from before it existed.

**Who can merge.** In the trial (2026-12-26) the deny rules refused both merge commands of `gh`, and the session had no GitHub tool of its own. GitHub refused
nothing: the `develop` ruleset asks for no approval, so the deny rules are the only lock. The session's instructions also named an auto-merge address of the
platform, which its documentation does not mention; a deny rule covers it, and nobody has tried it. The repository has GitHub's own auto-merge off: leave it off.

**What it does not guard.** `guard.sh` needs `jq`, and a deny rule reads the text of a command: it misses a merge inside a script, and a GitHub tool that a later
session may have. Read what a cloud pull request changes under `.claude/`, in `.husky/` and in
`tools/scripts/check.cjs` before merging it: those files judge the rest of its work.

## Keep awake

A second `SessionStart` hook (META-35) runs `caffeinate -i -w <session pid>` on macOS: while a session lives, idle sleep cannot pause a long hook, push or test
run it started, and the `caffeinate` ends with the session. Runs started outside a session still need `caffeinate -i` in front.

## Session settings

`.claude/settings.json` (META-33) sets `NX_WORKSPACE_ROOT_PATH=""`, so Nx in a worktree uses the worktree instead of the main checkout the session inherited,
and `NX_DEFAULT_OUTPUT_STYLE=static`, so a failed task prints its log. META-61 adds three for the Bash sandbox, which refuses every Unix socket:
`NX_DAEMON=false` (the client otherwise waits about 70 s for a daemon that cannot listen, on every sandboxed run), `NX_ISOLATE_PLUGINS=false` (the plugin
workers cannot listen either) and `NX_NO_CLOUD=true` (a fresh worktree, or one after `nx reset`, would fetch the Nx Cloud bundle from `cloud.nx.app`, which the
sandbox blocks). Outside the sandbox they cost nothing measurable. Its `sandbox.excludedCommands` runs `gh`, `git fetch`/`pull`/`push`/`ls-remote`,
`git commit`, `git worktree` and the Angular builds outside the sandbox, where they work; they still go through the permission prompts. The exclusion applies
only when every command of the call matches: a call with `cd`, a redirect to a file, a heredoc or a command substitution stays sandboxed, so
`git push … > "$log" 2>&1` still needs the sandbox off. Settings load from the checkout a session starts in.

`git commit` is excluded because the pre-commit cannot run sandboxed: on a commit with eco code, its schema export starts PocketBase on :8090 (the sandbox
refuses the port) over `pb_data`, a link into the main checkout. Its hooks therefore read `apps/eco-store/.env` outside the sandbox, as the pre-push's do; a
sandboxed command can edit a hook that the next commit runs unsandboxed, as it already could for the pre-push and the builds. The commands that write the index
(`git add`, `git reset`) work sandboxed only in a worktree the session entered with `EnterWorktree` (an existing one by `path`): the sandbox keeps
`.git/worktrees/<name>` read-only for any other, and `.git/config` and `.git/hooks` stay read-only either way.

## Permissions

META-46. Shared rules live in `permissions` of `.claude/settings.json` and are reviewed like code. `permissions.ask` lists the `gh` commands that write: an ask
rule prompts in every permission mode, also when the command is one part of a piped or chained call, which the sandbox auto-allow could otherwise run
unprompted. A new `gh` write command goes in that list; leaving it out of `allow` is not enough. `.claude/settings.local.json` holds only personal rules that
recur and are safe, fewer than 20: never a password or token, never a wildcard over an interpreter, a git write or a `gh` write, and a one-off approval is
deleted.

`.claude/settings.local.json` is also where the owner turns off what this repository does not use, such as the plugins and skills synced from claude.ai
(META-59): the committed settings are public. `tools/scripts/worktree-setup.cjs` links it into each worktree.
