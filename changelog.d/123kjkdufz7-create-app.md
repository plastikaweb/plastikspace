## [2026-12-28] - plastikTracker has its app, with one provisional screen (BAS-02)

### Added

- **The app `tracker`** (`apps/tracker`, `yarn tracker:serve` on port 4205): a client-rendered PWA with no zone.js, in Catalan, in light or dark as the system asks, and one provisional screen where any unknown address ends too (BAS-02, [#123kjkdufz7](https://app.clickup.com/t/123kjkdufz7))
- **It opens with no connection**: its service worker, only in the production build, stores the app, its texts and its icons, and nothing of what a backend answers (BAS-02, [#123kjkdufz7](https://app.clickup.com/t/123kjkdufz7))

### Changed

- **The technical name is `tracker` and no longer `plastik-tracker`**: the scope tag, the commit scope and what `yarn new-lib` writes (`libs/tracker`, `@plastik/tracker/*`). plastikTracker is still the name people see (BAS-02, [#123kjkdufz7](https://app.clickup.com/t/123kjkdufz7))
- **`yarn eco-lib` is now `yarn new-lib`** (`tools/generators/new-lib`): it creates tracker libraries too, so its name no longer says eco (BAS-02, [#123kjkdufz7](https://app.clickup.com/t/123kjkdufz7))
- **eco-store, eco-admin and tracker share the code that shows the focus ring only to who uses the keyboard**: `trackKeyboardFocus()`, in `@plastik/shared/skip-link`, replaces the copy that each eco app had, with no change on screen (BAS-02, [#123kjkdufz7](https://app.clickup.com/t/123kjkdufz7); TECH-36, [#123kjkdujnr](https://app.clickup.com/t/123kjkdujnr))
