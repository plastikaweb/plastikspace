---
name: verify
description: What proves a change in this repo before it is called done, by kind of change (any code, an eco screen, PocketBase rules or hooks, accessibility), and how to prove an eco screen in a cloud session, which has no PocketBase data. Use it before saying that a change works, before opening a pull request, and at the end of every cloud session.
---

# Verify a change

A change is proved by running it, not by reading it. Run the row of each kind of change on the branch, and write in the pull request what you ran and what you saw.

| Change                         | What proves it                                                                                                                                                                             |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Any                            | `yarn check`: CI's fast checks and the affected tests, uncommitted work included. Exit 3 means that its time ran out: run the tests it names with `yarn nx test <project>`                 |
| A bug fix                      | A test that fails without the fix. Run it both ways                                                                                                                                        |
| An eco-store or eco-admin page | On a computer, the `eco-page-check` skill. In a cloud session, "An eco screen in a cloud session" below                                                                                    |
| PocketBase rules or hooks      | `yarn eco-store:pb:isolation` and `yarn eco-store:pb:scenarios`. Each starts a PocketBase of its own, so neither touches :8090. A rule that changed also needs its case in the policy file |
| Accessibility of the eco apps  | `yarn eco-a11y:e2e`, and by hand what `documentation/accessibility.md` says the tools miss                                                                                                 |
| A script or hook in `tools/`   | Its `test-*` file. Break the script on purpose once: the test has to fail                                                                                                                  |

For a page, look at one case that works and at one that has to fail: an empty list, a refused request, a role that may not enter.

## An eco screen in a cloud session

The clone has no PocketBase data, so do not start PocketBase or fill it. Use the Playwright project `apps/eco-a11y-e2e`, which serves the production builds and answers PocketBase from `src/support/records.ts`:

1. If the screen has a test there, run its file: `yarn nx run eco-a11y-e2e:e2e -- <file>`. It builds both apps first.
2. If it has none, write one with the `test`, `STORE` and `ADMIN_APP` of `src/support/test.ts`, open the screen and take a screenshot. Read the image: a test that passes on an empty page proves nothing.
3. Read the `fixture gaps` of the report. A request that no record answers means that you did not see the real screen: add the record.
4. Keep the test if it covers a new screen or state. Delete it if it was only to look.

What this cannot show is a real PocketBase answering. Say so in the pull request when the change depends on it.

## The pull request of a cloud session

- The branch is `<type>/<task-id>-<words>`. The `commitizen-git-flow` skill has the commit rules.
- `gh pr` may answer 403 there. Use the GitHub tool of the session, or `gh api` with the REST path.
- The body has three parts that no hook writes in the cloud:
  - what you ran, what you saw and what is not proved;
  - each new `eslint-disable`, `@ts-ignore`, `prettier-ignore`, `.skip` and `.only`, with its reason, or "none";
  - the lane 2 and 3 files that `node tools/scripts/risk-lanes.mjs --base origin/develop` lists, and what each lane asks for.
- Never merge it, by any tool, and do not turn on auto-merge. The owner merges.
