## [2026-12-27] - An administrator can search members by email, and a new trial ends in 30 days (B-11, B-15)

### Added

- **PocketBase finds a member by email for the administrators who may read that member**: it dropped every row with a hidden email from the search, and every email was hidden. The server now shows the email of members and hides the one of administrators each time an account is saved, so a member who becomes an administrator is hidden again; other members, other cooperatives and visitors still find nothing (B-11, [#123kjkdrgrf](https://app.clickup.com/t/123kjkdrgrf))
- **A new trial ends 30 days after the account is created**, unless it comes with a date: until now nothing wrote `trialEndsAt` (B-15, [#123kjkdrgrh](https://app.clickup.com/t/123kjkdrgrh))
- **`yarn eco-store:pb:backfill-users`** gives the same to the users from before, and only lists the changes without `--write`. Their trials with no end date get 30 days from that run (B-11, B-15)
- **`users` has an index by cooperative and another by membership status**, the two fields the list of members filters by (B-09, [#123kjkdrgty](https://app.clickup.com/t/123kjkdrgty))
