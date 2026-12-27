## [2026-12-27] - A Markdown file no longer makes its app affected in Nx (META-86)

### Changed

- Added `*.md` to `.nxignore`, so a pull request that touches a Markdown file inside an app no longer runs that app's build, tests and accessibility suite for it (META-86, [#123kjkduh2c](https://app.clickup.com/t/123kjkduh2c))
- Made `yarn format:check`, `yarn format:write`, `yarn check` and the pre-push run Prettier on the whole repo with `--all`, as CI does: without it, `nx format` skips the files in `.nxignore` (META-86, [#123kjkduh2c](https://app.clickup.com/t/123kjkduh2c))
