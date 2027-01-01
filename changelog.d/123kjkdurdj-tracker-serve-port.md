## [2027-01-01] - The tracker can be served from several worktrees at once (META-90)

### Changed

- **`yarn tracker:serve` takes the first free port** of 4205, 4215, 4225… 4295, and says on starting the address, the checkout and the branch. It always asked for 4205, so the server of a second worktree ended with an error (META-90, [#123kjkdurdj](https://app.clickup.com/t/123kjkdurdj))
- In a checkout that is already served, it gives that address and ends (META-90, [#123kjkdurdj](https://app.clickup.com/t/123kjkdurdj))
