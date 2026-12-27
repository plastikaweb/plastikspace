## [2026-12-27] - Staging gets every change of eco-store (TECH-25)

### Fixed

- **A change in `libs/eco/`, `package.json` or `yarn.lock` alone now deploys eco-store to staging**: the workflow did not look at them. A test compares its paths with the projects that eco-store depends on (TECH-25, [#123kjkdufnh](https://app.clickup.com/t/123kjkdufnh))
- **What a failed CI left behind goes out with the next green one**: the workflow compares with the last commit deployed, which it now records, and not with the previous commit (TECH-25, [#123kjkdufnh](https://app.clickup.com/t/123kjkdufnh))
- **An older commit no longer replaces a newer one on staging** when its CI ends later, and the deploys run one at a time (TECH-25, [#123kjkdufnh](https://app.clickup.com/t/123kjkdufnh))
