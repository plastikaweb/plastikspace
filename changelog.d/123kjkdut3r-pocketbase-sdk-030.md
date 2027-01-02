## [2027-01-02] - PocketBase JS SDK 0.30 (TECH-42)

### Changed

- Upgraded the `pocketbase` SDK from 0.29.0 to 0.30.0. Its new default, which renews the session 6 seconds before the token expires, is off in `pocketBaseFactory` and in the scripts: a session keeps ending when its token expires, and no pending timer keeps a script running (TECH-42, [#123kjkdut3r](https://app.clickup.com/t/123kjkdut3r))
- A password change goes through `pb.send()`: with 0.30, `update()` empties the session when the server answers that the tokens of the user have ended, and the member would be left signed out
