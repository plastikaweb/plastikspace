## [2026-12-27] - PocketBase JS SDK 0.29 (META-70)

### Changed

- Upgraded the `pocketbase` SDK from 0.26.8 to 0.29.0. Its new default, which closes the session on any 401, is off: a late answer to an old token, or the 401 that asks for a second factor, would sign out the session in use. `pocketBaseFactory` still closes the session after a 401 to the current token (META-70, [#123kjkdug46](https://app.clickup.com/t/123kjkdug46))
- The members search of eco-admin passes what is typed straight to `pb.filter()`, without the workaround for `$` that SDK 0.26 needed
