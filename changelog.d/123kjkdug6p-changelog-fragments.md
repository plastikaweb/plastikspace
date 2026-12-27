## [2026-12-27] - One changelog file per branch (META-78)

### Added

- Added `changelog.d/`, where each branch writes its changelog entry in a file of its own, so two open branches no longer conflict at the top of `CHANGELOG.md` (META-78, [#123kjkdug6p](https://app.clickup.com/t/123kjkdug6p))
- Added `yarn changelog:new`, which writes the file of the current branch, `yarn changelog:check`, which `yarn check` and CI run, and `yarn changelog:join`, which moves the files into `CHANGELOG.md` by date and deletes them

### Changed

- The commit-msg hook asks a `feat`, `fix` or `perf` commit with code for that file. A bullet in `CHANGELOG.md` no longer counts, and the error says where to move it
