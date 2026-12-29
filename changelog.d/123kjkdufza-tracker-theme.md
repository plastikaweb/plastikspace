## [2026-12-29] - The theme of plastikTracker, with the colors, shapes and font of its approved design (BAS-05)

### Added

- **The approved design is the theme of the app**, light or dark as the system asks: its colors, shapes, shadows, text styles and state colors are in `apps/tracker/src/styles/_tokens.scss`, on the variables of Angular Material that the shared components already read. It replaces the provisional cyan palette (BAS-05, [#123kjkdufza](https://app.clickup.com/t/123kjkdufza))
- **Figtree, served by the app**, so it also loads offline (BAS-05, [#123kjkdufza](https://app.clickup.com/t/123kjkdufza))
- **A test of the AA contrast** of every pair of colors of the design, in both themes (BAS-05, [#123kjkdufza](https://app.clickup.com/t/123kjkdufza))
- **The focus ring shows over dialogs and menus**, which Angular opens above the page by default, and on the button of a snack bar (BAS-05, [#123kjkdufza](https://app.clickup.com/t/123kjkdufza))
