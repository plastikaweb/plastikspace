## [2027-01-02] - One worktree per task, kept by Claude Code (META-92)

### Added

- Wrote down how to work on several tasks at once, in `documentation/claude-code.md` "Parallel tasks": one task, one worktree, one editor window, one Claude session, with the main checkout on `develop`. Claude Code can no longer edit a file of the main checkout, nor of a worktree other than the one its session works in. A task starts in its worktree with a plan, before any edit. Claude is told so, and also when a task starts in the main checkout and when the branch of its worktree is already merged. `yarn worktree-guard:test` tests the guard, in `yarn check` and CI (META-92, [#123kjkdut26](https://app.clickup.com/t/123kjkdut26))
