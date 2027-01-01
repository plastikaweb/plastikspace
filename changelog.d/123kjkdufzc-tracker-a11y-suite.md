## [2027-01-01] - The accessibility of the tracker is checked in CI, and two shared controls have better names (BAS-07, A11Y-030)

### Added

- **`yarn tracker-a11y:e2e` audits the screens of the tracker** at 320 and 1280 px, in light and in dark, with no PocketBase. A pull request that breaks one does not pass CI (BAS-07, [#123kjkdufzc](https://app.clickup.com/t/123kjkdufzc))

### Fixed

- **The month button of every calendar starts its name with the text it shows**, «GEN. 2027. Tria el mes i l'any», so it can be pressed by voice (A11Y-030, [#123kjkdu5p8](https://app.clickup.com/t/123kjkdu5p8))
- **The button that shows a password says which one**: with two password fields on a screen, both buttons had the same name. It no longer adds «pressed» to a name that already changes (BAS-07, [#123kjkdufzc](https://app.clickup.com/t/123kjkdufzc))
