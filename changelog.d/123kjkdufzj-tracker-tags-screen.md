## [2026-12-31] - The «Etiquetes» screen of plastikTracker (TAG-01)

### Added

- **`@plastik/tracker/tags/feature`**: the «Etiquetes» screen, at `/etiquetes`, with how much each tag is used, a search and the archived ones apart. A tag opens in a sheet that changes its name, color and icon, and archives it, brings it back, or deletes it when it has no expenses. Each of those can be undone (TAG-01, [#123kjkdufzj](https://app.clickup.com/t/123kjkdufzj))
- **Colors and icons of the tags**: twelve colors in both themes and 42 icons, in `@plastik/tracker/entities` and the styles of the application (TAG-01, [#123kjkdufzj](https://app.clickup.com/t/123kjkdufzj))

### Changed

- **`uses()` of `trackerTagsStore`** is null when the counts could not be read, so a screen does not show a zero that nobody has checked (TAG-01, [#123kjkdufzj](https://app.clickup.com/t/123kjkdufzj))
- **The notices of plastikTracker** go over the bottom navigation, and no longer cover it (TAG-01, [#123kjkdufzj](https://app.clickup.com/t/123kjkdufzj))
- **`UndoSnackBarComponent`** moves from the requests of eco-admin to `@plastik/shared/notification/ui/mat-snackbar`, so both applications use one. Its texts are now under `common.undo` (TAG-01, [#123kjkdufzj](https://app.clickup.com/t/123kjkdufzj))
