---
name: commitizen-git-flow
description: Name a branch, write a commit message and run the commit in this repo (Conventional Commits, ClickUp ID, task ID, CHANGELOG bullet). Use it whenever the user asks for a commit or a branch, and when the commit-msg or pre-commit hook refuses one.
---

# Commits and branches

The hooks check most of this (`.husky/commit-msg`, `.husky/pre-commit`). Getting it right first saves another round of
the pre-commit.

## Before the commit

- The current branch is a task branch, never `main` or `develop`.
- `git status` shows staged only what belongs to this commit. Stage files by name.
- Task docs (`TASKS.md`, `BACKLOG.md`, `REQUIREMENTS.md`) go in a commit of their own: the pre-commit rejects them next
  to code.
- Ask the user when the ClickUp ID or the task ID is unknown. Never invent one.

## Branch

`<type>/<clickup-id>-<short-description>`, for example `fix/123kjkdufmb-i18n-stream-keys`. A branch without a task drops
the ID.

The types are the commit types below plus `prod` (`branchNameLint.json`).

## Message

```text
<type>(<scope>): #<clickup-id> <TASK-ID> <description>

<body>
```

- **Type**: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore` or `revert`.
- **Scope**: an app (`eco-store`, `eco-admin`, `nasa-images`, `plastikaweb`, `llecoop`), `workspace` for the repo's own
  tooling and docs, or a short name for the area (`husky`, `e2e`, a library).
- **ClickUp ID**: the one in the branch name, `86` and 7 more characters or `123` and 8 more. The hook refuses a header
  without it.
- **Task ID**: `BOT-04`, `BUG-045`, `META-59`. The hook asks for it when eco code is staged; put it whenever the task
  has one, comma-separated when there are several.
- **Description**: imperative mood, lowercase first letter, no final period. The whole header has at most 100
  characters.
- **Body**: optional, what changes and why, at most 500 characters in all, with every line and the `Co-Authored-By:`
  trailer counted. The long prose goes in the CHANGELOG.

Examples:

```text
feat(eco-store): #86c9uq646 BOT-04 add dynamic add-to-cart button
fix(workspace): #123kjkdufmb META-68 compare the language files with each other
```

## CHANGELOG

A `feat`, `fix` or `perf` commit that stages anything but Markdown needs a line in `CHANGELOG.md`, added by its branch,
that names the ClickUp task: the hook refuses it otherwise. Other types get one when the change alters how someone works
in the repo, such as a tool added or a document removed. A commit of task docs gets none.

The entry goes in the same commit as the change it describes. Later commits of the branch reuse it, and edit it when
they change what it says. New entries go at the top, under the file's preamble, in the past tense:

```markdown
## [YYYY-MM-DD] - <Feature title> (<TASK-ID>)

### Added | Changed | Fixed | Removed

- <What was done> (<TASK-ID>, [#<clickup-id>](https://app.clickup.com/t/<clickup-id>))
```

## Commit and push

Commit when the user has asked for the commit or approved it, and push when they have asked for the push: neither
implies the other. When they have already asked, do it without asking again; otherwise show the header and ask.

Write the message to a file outside the repo and run the commit alone in its call, with no `cd`, pipe or redirect. That
way it runs outside the sandbox and the exit code of the hook shows:

```bash
git commit -F <absolute path of the message file>
```

When a hook fails:

- A failed hook creates no commit. Fix the cause, stage the files you changed by name (never `git add .`, which can
  sweep task docs or unrelated files in) and run the same `git commit` again.
- **Never `--amend` after a failed hook:** it would rewrite the previous commit, which may already be pushed. If you
  amended by mistake and the commit was pushed, do not force-push: `git reset --soft <remote head>` and commit the
  difference as a new commit.
- **Never skip hooks.** No `--no-verify`, `-n`, `HUSKY=0` or `core.hooksPath`, whatever changed, a typo in the message
  included. `.claude/hooks/guard.sh` blocks them. When a hook fails, fix the cause or tell the user what blocks it.
