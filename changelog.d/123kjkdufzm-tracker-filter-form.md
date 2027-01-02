## [2027-01-02] - The filters of the expenses of plastikTracker, on screen (FIL-01)

### Added

- **The list of expenses of plastikTracker has a form for its filters**: the tags that are wanted, any or all of them, the ones that are not, the dates and the amounts. On a phone or a tablet it opens in a sheet that counts what would be shown before applying it, and on a computer it stays next to the list, which changes with each filter (FIL-01, [#123kjkdufzm](https://app.clickup.com/t/123kjkdufzm))
- **The active filters are over the total**, where each one can be taken out. When nothing passes them, the list says so, and how many expenses there are on other dates (FIL-01, [#123kjkdufzm](https://app.clickup.com/t/123kjkdufzm))
- **The notice of a saved expense says when the filters leave it out of the list** (FIL-01, [#123kjkdufzm](https://app.clickup.com/t/123kjkdufzm))
- Added the field type `named-datepicker` to `@plastik/shared/form/datepicker`, whose calendar button says which date it opens. The date fields of eco-admin stay as they were (FIL-01, [#123kjkdufzm](https://app.clickup.com/t/123kjkdufzm))

### Changed

- Moved the function that gives the `Date` of a day, in the time zone of the browser, to `@plastik/shared/calendar-day` as `dateOf`, in place of one copy in eco-admin and another in plastikTracker (FIL-01, [#123kjkdufzm](https://app.clickup.com/t/123kjkdufzm))
