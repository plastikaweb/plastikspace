## [2026-12-27] - ESLint: more rules as errors, and limits on size and complexity (META-74)

### Changed

- **ESLint fails for what was only a warning or not checked**: loose equality, `eval`, bitwise operators, more than four nested blocks, an `else` after a `return`, an `if` alone in an `else`, `any`, unused names, `src` instead of `ngSrc`, and the deprecated animation providers of Angular. Specs follow the same rules (META-74, [#123kjkdug6j](https://app.clickup.com/t/123kjkdug6j))
- **ESLint warns about complex functions, more than four parameters, files over 450 lines and shadowed names**, and `yarn lint:delta` keeps a file from getting more of them (META-74, [#123kjkdug6j](https://app.clickup.com/t/123kjkdug6j))
- **CI fails for an `eslint-disable` comment that disables nothing**, and the 17 there were are gone (META-74, [#123kjkdug6j](https://app.clickup.com/t/123kjkdug6j))
