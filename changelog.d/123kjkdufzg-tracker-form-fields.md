## [2026-12-31] - plastikTracker has the amount, tags and VAT fields of its forms (GAS-03)

### Added

- Added `@plastik/tracker/form-fields/ui`, with three Formly fields for the expense form and, later, the one of incomes. No screen uses them yet (GAS-03, [#123kjkdufzg](https://app.clickup.com/t/123kjkdufzg)):
  - **Amount**, in large figures, with a comma or a point, and negative for a refund.
  - **Tags**, which finds the ones there are, proposes the most used and offers six to start with. It creates none.
  - **VAT**, which works out the base and the tax of each rate, and warns when they add up to more than the amount.
