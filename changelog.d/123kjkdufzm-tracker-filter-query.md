## [2027-01-02] - The tags in the query of the expenses of plastikTracker (FIL-01)

### Added

- **The expenses of plastikTracker can be read by their tags**: with any of some, with all of them, or with none of them, together with the dates and the amounts. They can also be counted without reading them. No screen uses it yet (FIL-01, [#123kjkdufzm](https://app.clickup.com/t/123kjkdufzm))
- **`yarn tracker:pb:filter:test`** checks the filter of the expenses on a real PocketBase, and that the app agrees with the server about which expenses are in a query. CI runs it when the filter or that PocketBase changes (FIL-01, [#123kjkdufzm](https://app.clickup.com/t/123kjkdufzm))
