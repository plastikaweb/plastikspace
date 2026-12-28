## [2026-12-28] - A task can wait for its ClickUp ticket (META-89)

### Added

- **`` `pending-ticket` `` stands where the ClickUp ID goes** in the row, heading or bullet of a task with no ticket yet: `yarn tasks:check` lists the task and passes, so a task can be written and worked on while ClickUp cannot be reached. A mark left on a task that has its ticket fails (META-89)

### Changed

- **A task is written first in its TASKS doc, and its ticket is created from that entry**, in every project of the workspace. Status, priority, order and blocks still live only in ClickUp (META-89)
