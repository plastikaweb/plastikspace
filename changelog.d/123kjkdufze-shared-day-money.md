## [2026-12-30] - Shared functions for days, cents and trend lines (GAS-01)

### Added

- **Three shared libraries of pure functions**: `@plastik/shared/calendar-day` (days as `YYYY-MM-DD`: validity, sums, months and differences), `@plastik/shared/cents` (amounts in whole cents: read, write, round and split the VAT) and `@plastik/shared/trend-line` (least squares) (GAS-01, [#123kjkdufze](https://app.clickup.com/t/123kjkdufze))

### Changed

- **The legal deadline of an account-deletion request in eco-admin is counted with `@plastik/shared/calendar-day`**: eco-admin no longer has its own copy, and every deadline stays the same (GAS-01, [#123kjkdufze](https://app.clickup.com/t/123kjkdufze))
