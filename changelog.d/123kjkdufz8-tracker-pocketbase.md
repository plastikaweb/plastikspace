## [2026-12-28] - plastikTracker has its own PocketBase, where each user reaches only their own records (BAS-03)

### Added

- **The backend of plastikTracker** (`apps/tracker-pocketbase`, on port 8091): expenses, tags, saved views and imports, with the totals per month and per tag. It runs next to the one of eco, and `yarn tracker:pb:setup`, `run`, `sync`, `export` and `seed` prepare it with invented expenses. The app does not call it yet (BAS-03, [#123kjkdufz8](https://app.clickup.com/t/123kjkdufz8))
- **Only the administrator creates accounts**, and a user can neither delete theirs nor point an expense at the tag or the import of someone else. A tag or an import that an expense has cannot be deleted (BAS-03, [#123kjkdufz8](https://app.clickup.com/t/123kjkdufz8))
- **`yarn tracker:pb:isolation`** has two users and a guest try every action on the records of both, and `yarn tracker:pb:isolation:test` breaks the rules to check that it notices. Neither runs in CI yet: BAS-07 (BAS-03, [#123kjkdufz8](https://app.clickup.com/t/123kjkdufz8))
