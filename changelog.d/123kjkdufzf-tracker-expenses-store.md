## [2026-12-30] - The expenses of a query and their total in plastikTracker (GAS-02)

### Added

- **`@plastik/tracker/expenses/data-access`**: the service that reads the expenses of plastikTracker by ranges of date and amount, and the store that holds the ones of a query with their total. An expense with several tags counts once, and one with a future date counts from its day, with no field that marks it and no need to reload the page. No screen uses it yet (GAS-02, [#123kjkdufzf](https://app.clickup.com/t/123kjkdufzf))
