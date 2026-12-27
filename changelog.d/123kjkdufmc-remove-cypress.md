## [2026-12-27] - Cypress removed from the workspace (TECH-24)

### Removed

- The Cypress suites of nasa-images, plastikaweb and llecoop, the `core-util-cypress-commands` library, the disabled
  `e2e-nasa-images` workflow and the five Cypress packages. No hook or CI job ran them, and end-to-end tests are written
  with Playwright (TECH-24, [#123kjkdufmc](https://app.clickup.com/t/123kjkdufmc))
- The `e2e` scripts of those three apps and `affected:e2e:watch`; `e2e:all`, `e2e:ci` and `affected:e2e` now run the
  Playwright suites only (TECH-24, [#123kjkdufmc](https://app.clickup.com/t/123kjkdufmc))
