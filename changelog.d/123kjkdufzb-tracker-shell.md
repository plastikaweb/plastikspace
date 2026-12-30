## [2026-12-30] - plastikTracker has its navigation, and an expired session closes by itself (BAS-06)

### Added

- **The navigation of the app**, at the bottom of the page on a phone or a tablet and at its side on a desktop, with the sections that exist: «Despeses», still provisional, «Més» and «Ajustos» (BAS-06, [#123kjkdufzb](https://app.clickup.com/t/123kjkdufzb))
- **«Ajustos»**, with the choice of theme, which is on the page before the first paint, and the account, where the sign-out is now (BAS-06, [#123kjkdufzb](https://app.clickup.com/t/123kjkdufzb))
- **A screen for what cannot be opened**, which keeps the address and tries again, and a skeleton for what takes long (BAS-06, [#123kjkdufzb](https://app.clickup.com/t/123kjkdufzb))
- **`closeSessionOnExpiry()`** in the shared PocketBase auth library, which each app turns on. Only the tracker does (BAS-06, [#123kjkdufzb](https://app.clickup.com/t/123kjkdufzb))

### Fixed

- **A session that expired with the app open** left the email on the screen and its token in the browser until the next request. It now closes at that moment and goes back to the sign-in (BAS-06, [#123kjkdufzb](https://app.clickup.com/t/123kjkdufzb))
- **The guard of the session** covers the child routes too (BAS-06, [#123kjkdufzb](https://app.clickup.com/t/123kjkdufzb))
