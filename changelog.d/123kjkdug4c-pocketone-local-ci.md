## [2026-12-27] - PocketOne in local development and CI, pinned to a release (META-71)

### Added

- **`yarn eco-store:pb:export:test`**, also in CI: an instance made from `pb_schema.json` exports the same file, with no collection of PocketOne's extensions (META-71, [#123kjkdug4c](https://app.clickup.com/t/123kjkdug4c))
- **`pocketone.yaml`** turns off the extensions that the eco apps do not use (META-71, [#123kjkdug4c](https://app.clickup.com/t/123kjkdug4c))

### Changed

- **Local development, CI and cloud sessions run PocketOne instead of PocketBase 0.36.7**, the engine staging has on PocketHost. The version and the SHA-256 of each platform's file are in one place, `pocketone-release.json`, and a file with another sum is not installed (META-71, [#123kjkdug4c](https://app.clickup.com/t/123kjkdug4c))
- **`yarn eco-store:pb:download` replaces a binary of another version**, after copying `pb_data` and the old binary to a backup folder. It refuses in a worktree that links them and while a server runs on `:8090` (META-71, [#123kjkdug4c](https://app.clickup.com/t/123kjkdug4c))
- **The schema export keeps the system collections as the file has them**, so the installed version does not change `pb_schema.json` (META-71, [#123kjkdug4c](https://app.clickup.com/t/123kjkdug4c))
