## [2027-01-01] - The bin of plastikTracker (GAS-04)

### Added

- **«Paperera» keeps the deleted expenses of plastikTracker for 30 days.** Each one says how many days it has left and can be recovered, and «Mostra-la» then opens its month in the list. Emptying the bin asks first and deletes only what was on screen. The app deletes what is past its 30 days, once per session after signing in (GAS-04, [#123kjkdufzh](https://app.clickup.com/t/123kjkdufzh))
- **`SharedConfirmDialogService.confirm()` can start with the focus on Cancel** (`initialFocus: 'ko'`), for what cannot be undone. The default has not changed (GAS-04, [#123kjkdufzh](https://app.clickup.com/t/123kjkdufzh))

### Fixed

- **The border of the shared confirm dialog follows its corners.** It had a smaller radius than the dialog that clips it, so the line was cut off at the four corners, in eco-store and llecoop too (GAS-04, [#123kjkdufzh](https://app.clickup.com/t/123kjkdufzh))
