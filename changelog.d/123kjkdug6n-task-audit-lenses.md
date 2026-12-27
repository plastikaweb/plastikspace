## [2026-12-27] - The task audit gains three lenses: tests, security and i18n (META-77)

### Added

- Three lenses in the `task-audit` skill: what the specs of a branch prove, sessions and personal data, and what the texts say. Each one stayed because a replay on a merged PR (#1746 or #1664) gave a confirmed finding that the checks and the earlier lenses had not reported (META-77, [#123kjkdug6n](https://app.clickup.com/t/123kjkdug6n))

### Changed

- An audit runs five lenses at most, in the order of the skill's table, and names the one it leaves out. A styles lens was tried and not added: its one finding, a focus ring that a global rule hides, is now a line of the accessibility lens (META-77)
