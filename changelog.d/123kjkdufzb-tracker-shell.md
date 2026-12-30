## [2026-12-30] - An expired session of plastikTracker closes by itself (BAS-06)

### Added

- **`closeSessionOnExpiry()`** in the shared PocketBase auth library, which each app turns on. Only the tracker does (BAS-06, [#123kjkdufzb](https://app.clickup.com/t/123kjkdufzb))

### Fixed

- **A session that expired with the app open** left the email on the screen and its token in the browser until the next request. It now closes at that moment and goes back to the sign-in (BAS-06, [#123kjkdufzb](https://app.clickup.com/t/123kjkdufzb))
