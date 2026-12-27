## [2026-12-27] - An order with more than 100 € of VAT is no longer rejected (BUG-010)

### Fixed

- Removed the maximum of 100 from `orders.tax`: the field holds euros, not a percentage, so PocketBase rejected with a 400 every order whose VAT was over 100 € (BUG-010, [#123kjkdp1wa](https://app.clickup.com/t/123kjkdp1wa))

### Added

- Added a hook scenario that places an order with 210 € of VAT and checks the amounts stored (BUG-010, [#123kjkdp1wa](https://app.clickup.com/t/123kjkdp1wa))
