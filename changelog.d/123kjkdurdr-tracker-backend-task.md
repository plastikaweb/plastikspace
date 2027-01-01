## [2027-01-01] - The tracker's PocketBase starts from any worktree (META-91)

### Changed

- **`yarn tracker:pb:run` starts the PocketBase of the main checkout** in a worktree that has none of its own, and when one is already running it says so and ends well. The VS Code task «Tracker: arrancar» ended there with «command not found: ./pocketbase» (META-91, [#123kjkdurdr](https://app.clickup.com/t/123kjkdurdr))
