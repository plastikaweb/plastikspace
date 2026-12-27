## [2026-12-27] - A CSS custom property that nothing declares fails the check (META-75)

### Added

- **`yarn eco-conventions:check` fails for a CSS custom property that fails in silence** (`unknown-token`): a `var()` with no fallback whose name nothing declares, or an Angular Material token that the installed version does not have. It reads eco, `libs/shared` and `libs/core`, in the pre-commit and in CI (META-75, [#123kjkdug6k](https://app.clickup.com/t/123kjkdug6k))

### Fixed

- **The shared table reads its two nested-table colors with a fallback**, as only llecoop declares them (META-75, [#123kjkdug6k](https://app.clickup.com/t/123kjkdug6k))

### Removed

- **Styles that reached no screen**: the snackbar and date picker sheets of `libs/core/styles`, which no application has loaded since the move to Tailwind 4, the CSS file of the Tailwind preset, and the sheet of the shared form, whose only rule was for a class that no template has. The README of the snackbar no longer offers four color variables that did nothing (META-75, [#123kjkdug6k](https://app.clickup.com/t/123kjkdug6k))
- **Two overrides with no effect**, for tokens that Angular Material does not have: the color of the check mark in the eco-store selects and the elevation of the delivery cards (META-75, [#123kjkdug6k](https://app.clickup.com/t/123kjkdug6k))
