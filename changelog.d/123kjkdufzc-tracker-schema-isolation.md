## [2027-01-01] - plastikTracker: schema and isolation checked in CI (BAS-07)

### Added

- **A pull request that breaks the schema or the isolation of plastikTracker cannot merge**: the "Tracker schema and isolation" step of `ci.yml` runs when its PocketBase or its scripts change (BAS-07, [#123kjkdufzc](https://app.clickup.com/t/123kjkdufzc))
- **`yarn tracker:pb:schema:test`**: loads `pb_schema.json` into a throwaway PocketBase, and checks that its export gives the same file back (BAS-07, [#123kjkdufzc](https://app.clickup.com/t/123kjkdufzc))
