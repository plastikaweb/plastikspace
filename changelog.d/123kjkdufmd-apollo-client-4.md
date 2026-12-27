## [2026-12-27] - plastikaweb runs on Apollo Client 4 and apollo-angular 14 (TECH-23)

### Changed

- **plastikaweb runs on Apollo Client 4.3 and apollo-angular 14.2**, up from 3.14 and 10.0: this version accepts Angular 22, so `yarn install` no longer warns about its peer (TECH-23, [#123kjkdufmd](https://app.clickup.com/t/123kjkdufmd))
- **The list of skills still waits for its data and still reports a failed request in the console**: Apollo Client 4 first emits an empty result, and emits an error as one more result, so without this change both would have shown an empty list (TECH-23, [#123kjkdufmd](https://app.clickup.com/t/123kjkdufmd))

### Removed

- **Two Apollo defaults of plastikaweb that no request used**: the `watch` group, which is not an option of Apollo Client, and the `errorPolicy` of `query`, which version 4 accepts only with a type declaration (TECH-23, [#123kjkdufmd](https://app.clickup.com/t/123kjkdufmd))
