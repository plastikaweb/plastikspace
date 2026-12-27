## [2026-12-27] - One task per Claude Code session (META-85)

### Added

- Added a Claude Code hook for one task per session. A prompt that starts a task ("do META-70") puts its ID and title in the window. When the session already has another task, the prompt is stopped and given back, to paste it after `/clear`; with `--here` it goes on in the same session. Naming a task in passing changes nothing. `yarn session-task:test` tests it, in `yarn check` and CI (META-85, [#123kjkduh27](https://app.clickup.com/t/123kjkduh27))
