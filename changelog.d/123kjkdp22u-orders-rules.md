## [2026-12-27] - Members can no longer create paid orders, order for another cooperative or edit an order (SEC-09)

### Fixed

- Restricted who can create an order: `orders.createRule` now asks for the member's own cooperative, `status` `PENDING` and `paymentStatus` `UNPAID`. Until now a member could send an order that was already paid or confirmed, or one for another cooperative (SEC-09, [#123kjkdp22u](https://app.clickup.com/t/123kjkdp22u))
- Removed the branch of `orders.updateRule` that let members edit their own pending orders. They can still delete one, and only administrators edit orders (SEC-09, [#123kjkdp22u](https://app.clickup.com/t/123kjkdp22u))

### Changed

- Emptied the list of known leaks of `yarn eco-store:pb:isolation`, which gained cases for each field of the new rule and for the role and tenant of `users`, added a scenario for orders of expired trials and inactive members (TRL-05), and moved its verdict to a function that its self-test calls without a server (SEC-09, [#123kjkdp22u](https://app.clickup.com/t/123kjkdp22u))
