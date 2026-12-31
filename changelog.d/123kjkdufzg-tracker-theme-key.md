## [2026-12-31] - plastikTracker keeps its theme under its own key (GAS-03)

### Fixed

- plastikTracker stored the chosen theme in the browser as `eco-theme`, the key of the eco apps. It is `tracker-theme` now, named once in `<html data-theme-key>`, which the shared theme service reads (GAS-03, [#123kjkdufzg](https://app.clickup.com/t/123kjkdufzg)).
