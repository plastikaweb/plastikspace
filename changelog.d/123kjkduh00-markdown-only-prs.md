## [2026-12-27] - CI skips the tests, the build and the accessibility suite when only Markdown changes (META-84)

### Changed

- A pull request whose changed files all end in `.md` no longer runs the Test, Build Affected and Eco a11y suite steps of `ci.yml`: a change in `apps/eco-store/CLAUDE.md` used to run the whole accessibility suite (META-84, [#123kjkduh00](https://app.clickup.com/t/123kjkduh00))
- Format, lint, the fast checks and the dependency audit still run, and every step runs when the list of changed files cannot be read. Pushes to `develop` do not change
