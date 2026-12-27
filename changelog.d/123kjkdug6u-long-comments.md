## [2026-12-27] - A limit on long comments (META-82)

### Added

- Added the ESLint rule `workspace/max-comment-lines`: a comment in `apps/` or `libs/` with more than five lines of prose is a warning. JSDoc tags and tool directives do not count. The 69 comments that were already longer stay, and `yarn lint:delta` fails when a file gets one more (META-82, [#123kjkdug6u](https://app.clickup.com/t/123kjkdug6u))
- Added `yarn lint:rules`, which tests the rule and that the ESLint config turns it on. `yarn check` and CI run it
