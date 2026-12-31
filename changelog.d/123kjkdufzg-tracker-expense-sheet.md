## [2026-12-31] - plastikTracker adds an expense from any screen (GAS-03)

### Added

- Added «Afegeix» to both bars of plastikTracker. It opens a sheet over the current screen that saves an expense with an amount and a tag, and has the rest under «Més detalls». «Desa i afegeix-ne una altra» goes on with the next one on the same date, every save can be undone, and closing a half-written expense can too. The back button closes the sheet and stays on the screen (GAS-03, [#123kjkdufzg](https://app.clickup.com/t/123kjkdufzg)).
- Added the editing and the copy of an expense to `@plastik/tracker/expenses/feature`, with no button until the list of GAS-04 (GAS-03, [#123kjkdufzg](https://app.clickup.com/t/123kjkdufzg)).

### Fixed

- The back button closes the sheet of a tag and stays on «Etiquetes», instead of going to the screen before. A double click outside that sheet no longer presses what is under it (GAS-03, [#123kjkdufzg](https://app.clickup.com/t/123kjkdufzg)).
