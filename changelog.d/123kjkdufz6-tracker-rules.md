## [2026-12-28] - The workspace is ready for plastikTracker, a new app (BAS-01)

### Added

- **ESLint knows `scope:tracker`**: its libraries use their own scope, `core` and `shared`, and no other app may import them (BAS-01, [#123kjkdufz6](https://app.clickup.com/t/123kjkdufz6))
- **`yarn new-lib` creates tracker libraries** (`--app tracker`), with the names and configs of the eco ones and no `core` folder: `libs/tracker/<name>` or `libs/tracker/<domain>/<type>` (BAS-01, [#123kjkdufz6](https://app.clickup.com/t/123kjkdufz6))
- The commit scope `tracker` (BAS-01, [#123kjkdufz6](https://app.clickup.com/t/123kjkdufz6))

### Changed

- **Risk lane 3 holds the schema, hooks, migrations and scripts of every `apps/*-pocketbase`**, not only those of eco-pocketbase (BAS-01, [#123kjkdufz6](https://app.clickup.com/t/123kjkdufz6))
