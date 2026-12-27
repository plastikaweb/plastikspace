# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2026-12-27] - A CSS custom property that nothing declares fails the check (META-75)

### Added

- **`yarn eco-conventions:check` fails for a CSS custom property that fails in silence** (`unknown-token`): a `var()` with no fallback whose name nothing declares, or an Angular Material token that the installed version does not have. It reads eco, `libs/shared` and `libs/core`, in the pre-commit and in CI (META-75, [#123kjkdug6k](https://app.clickup.com/t/123kjkdug6k))

### Fixed

- **The shared table reads its two nested-table colors with a fallback**, as only llecoop declares them (META-75, [#123kjkdug6k](https://app.clickup.com/t/123kjkdug6k))

### Removed

- **Styles that reached no screen**: the snackbar and date picker sheets of `libs/core/styles`, which no application has loaded since the move to Tailwind 4, the CSS file of the Tailwind preset, and the sheet of the shared form, whose only rule was for a class that no template has. The README of the snackbar no longer offers four color variables that did nothing (META-75, [#123kjkdug6k](https://app.clickup.com/t/123kjkdug6k))
- **Two overrides with no effect**, for tokens that Angular Material does not have: the color of the check mark in the eco-store selects and the elevation of the delivery cards (META-75, [#123kjkdug6k](https://app.clickup.com/t/123kjkdug6k))

## [2026-12-27] - A new push cancels the CI run it replaces (META-76)

### Changed

- **A push to a pull request cancels its CI run in progress**, which until now ran to the end next to the new one. Every push to `develop` still has its full run, which the staging deploys wait for (META-76, [#123kjkdug6m](https://app.clickup.com/t/123kjkdug6m))
- **The steps of `ci.yml` that run after a failure stop when the run is cancelled**: they use `!cancelled()` instead of `always()` (META-76, [#123kjkdug6m](https://app.clickup.com/t/123kjkdug6m))

## [2026-12-27] - TypeScript `strict` in every library (META-72)

### Added

- **`yarn lib-strict:check`** fails when a library compiles without `strict`, wherever its configuration says so. `yarn check` and CI run it (META-72, [#123kjkdug6g](https://app.clickup.com/t/123kjkdug6g))

### Changed

- **`tsconfig.base.json` is `strict`**, so a new project starts with it. The four libraries that did not turn it on now have the same strict options as the rest, templates included, and the discontinued `llecoop-triggers` is the one project that opts out (META-72, [#123kjkdug6g](https://app.clickup.com/t/123kjkdug6g))

### Fixed

- **`yarn eco-lib` writes strict libraries**: until now they came without `strict` and without the strict options of the templates (META-72, [#123kjkdug6g](https://app.clickup.com/t/123kjkdug6g))

## [2026-12-27] - eco-store without the translations and code that nothing uses (BUG-051)

### Removed

- **62 translation keys of eco-store that no code uses**, in the three languages. Each was also searched for as a key built at run time; `orders.delete.success`, `orders.delete.error` and `orders.getOne.notFound` stay, because the orders store builds them (BUG-051, [#123kjkdug6y](https://app.clickup.com/t/123kjkdug6y))
- **The copy of `EcoStoreUnitChipComponent` in `product-card`** and `EcoStoreCategoryProductTitleService`, which nothing imported. The chip in use is the one of `product-price`, and `EcoStoreCategoryRouteTitleService` already titles the product page (BUG-051, [#123kjkdug6y](https://app.clickup.com/t/123kjkdug6y))

## [2026-12-26] - `yarn i18n:validate` finds the keys written away from the pipe (META-73)

### Added

- **`yarn i18n:validate --report-unused`** lists the translation keys that no code names, and apart the ones that the code may build from parts. Nothing fails for them (META-73, [#123kjkdug6h](https://app.clickup.com/t/123kjkdug6h))
- **`missingTranslationKeys` in `@plastik/eco/util`**, for the specs of the keys built at run time. eco-store and eco-admin check theirs in every language: states, units, weekdays, delivery methods and roles (META-73, [#123kjkdug6h](https://app.clickup.com/t/123kjkdug6h))

### Changed

- **`yarn i18n:validate` fails for a missing key wherever it is written**: a route title, a constant, a Formly label or an argument. Until now it read only the pipe and the calls to the service, and that is how the keys of BUG-051 got through. A key that an app never shows is an exception with its reason, and an exception that nothing needs fails too (META-73, [#123kjkdug6h](https://app.clickup.com/t/123kjkdug6h))

## [2026-12-26] - The pages that need the addresses open when these fail to load (BUG-052)

### Fixed

- **The saved addresses and the cart open when the addresses of the member or of the cooperative fail to load**, say so and offer to try again without reloading the page. Until now those pages never opened; a failure of the member's addresses now shows once, on the page, and no longer as a notification too (BUG-052, [#123kjkdugmh](https://app.clickup.com/t/123kjkdugmh))
- **The confirmation step of the cart no longer stays blank when it is opened directly or reloaded**: it goes to the delivery step while the delivery details are missing (BUG-052, [#123kjkdugmh](https://app.clickup.com/t/123kjkdugmh))
- **Only an error alert interrupts a screen reader**; a warning, a notice or a success waits for its turn. Every type had a role and a politeness that contradicted each other (BUG-052, [#123kjkdugmh](https://app.clickup.com/t/123kjkdugmh))

## [2026-12-26] - The email change confirmation says that it is loading (BUG-054)

### Fixed

- **`/confirmar-correu` shows its loading notice while the change is being confirmed**, as the login and password screens do. Until now nothing on the screen said that the request was on its way (BUG-054, [#123kjkdugmj](https://app.clickup.com/t/123kjkdugmj))

## [2026-12-26] - eco-store shows a text where it showed a translation key (BUG-051)

### Fixed

- **The tab of the cart page for a cooperative with no delivery method has a title**, and **the notification of saved addresses that fail to load has a text**. Both showed the raw key, in the three languages (BUG-051, [#123kjkdug6y](https://app.clickup.com/t/123kjkdug6y))
- **Two more keys that no language file had**, neither seen on screen: the loading text of the email change confirmation has its text, and the notification of categories that fail to load uses `common.close` (BUG-051, [#123kjkdug6y](https://app.clickup.com/t/123kjkdug6y))

## [2026-12-25] - A cloud session installs itself and checks its own work (META-60)

### Added

- **A Claude Code cloud session ends its turn on a green `yarn check`**: `.claude/hooks/cloud-check.mjs` runs it on the whole branch and keeps the turn open while it fails, three times at most, and then tells the user that the branch is still red. It does nothing on a computer. `yarn cloud-check:test` covers it (META-60, [#123kjkdu5pz](https://app.clickup.com/t/123kjkdu5pz))
- **`tools/scripts/cloud-setup.sh`** leaves a fresh clone ready to commit, check and push: Yarn, the packages, gitleaks, the PocketBase binary and a local `.env` with made-up credentials. `documentation/claude-code.md` "Cloud sessions" says how to create the environment (META-60, [#123kjkdu5pz](https://app.clickup.com/t/123kjkdu5pz))
- **The `verify` skill** says which check proves each kind of change, on a computer and in a cloud session (META-60, [#123kjkdu5pz](https://app.clickup.com/t/123kjkdu5pz))
- **CI runs the eco accessibility suite on the pull requests that affect it**. Until now it ran in the pre-push and, in CI, only after the merge (META-60, [#123kjkdu5pz](https://app.clickup.com/t/123kjkdu5pz))

### Changed

- **The git hooks know a cloud session**: the pre-commit exports no PocketBase schema there, since a clone with no data would commit an empty one, and the pre-push leaves tests, builds and accessibility to CI (META-60, [#123kjkdu5pz](https://app.clickup.com/t/123kjkdu5pz))

## [2026-12-25] - One command says whether a branch would pass CI (META-60)

### Added

- **`yarn check`** runs CI's fast checks in parallel, then Prettier, ESLint errors and lint-delta on the files the branch touches, and the tests of the affected projects. Uncommitted changes and untracked files count. After three minutes it stops and names what it did not check, and it always prints what it leaves for the pre-push and CI (META-60, [#123kjkdu5pz](https://app.clickup.com/t/123kjkdu5pz))
- **`yarn check:test`** covers its exit codes, and fails when a test of `tools/scripts` is missing from the list (META-60, [#123kjkdu5pz](https://app.clickup.com/t/123kjkdu5pz))

### Changed

- **CI's "Lint Affected" step takes its list from `tools/scripts/check.cjs`** instead of naming 24 commands in `ci.yml`, and runs them in parallel. The typed lint and `yarn lint:delta` still close the step (META-60, [#123kjkdu5pz](https://app.clickup.com/t/123kjkdu5pz))

## [2026-12-25] - What the Angular 22 upgrade kept from version 21 is gone (TECH-22)

### Changed

- **llecoop, nasa-images and plastikaweb send their HTTP requests with `fetch`**, the default of Angular 22, as eco-store and eco-admin already did: `withXhr()` is gone from their `app.config.ts` (TECH-22, [#123kjkdufma](https://app.clickup.com/t/123kjkdufma))
- **eco-store takes the default hydration of Angular 22**, without `withNoIncrementalHydration()`. No template has a `@defer (hydrate …)` block, so its pages hydrate as before (TECH-22, [#123kjkdufma](https://app.clickup.com/t/123kjkdufma))
- **The apps are built for Safari 17 and iOS 17 or later**, the oldest that Angular 22 supports. Before, `.browserslistrc` asked for 15, to which Angular gave no guarantee (TECH-22, [#123kjkdufma](https://app.clickup.com/t/123kjkdufma))
- **TypeScript 7 has nothing left to refuse in the tsconfig files**: `ignoreDeprecations` is gone from `tsconfig.base.json` with the options it silenced (`baseUrl`, `moduleResolution: node`, `target: es5`). An alias now starts with `./`, and `yarn eco-lib` writes it so (TECH-22, [#123kjkdufma](https://app.clickup.com/t/123kjkdufma))

### Removed

- **The 52 `$safeNavigationMigration()` wrappers in 26 templates**: a safe navigation (`?.`) that finds nothing now gives `undefined` instead of `null` (TECH-22, [#123kjkdufma](https://app.clickup.com/t/123kjkdufma))
- **`@angular/upgrade` and `@angular/platform-browser-dynamic`**, which nothing imported. `zone.js` stays: `@jscutlery/cypress-harness`, used by the nasa-images e2e suite, needs it as a peer (TECH-22, [#123kjkdufma](https://app.clickup.com/t/123kjkdufma))

## [2026-12-25] - The instructions Claude loads in every session are half as long (META-59)

### Changed

- **Root `CLAUDE.md` and `.claude/CLAUDE.md`** go from 31.6 KB to 15.4 KB: a rule that a tool checks keeps one sentence, and the long form moves to `documentation/` (`claude-code.md` is new; `nx-architecture.md` gains the module boundaries, `css-styles.md` what `eco-conventions:check` fails on) and to `AGENTS.md` (META-59, [#123kjkdu5py](https://app.clickup.com/t/123kjkdu5py))
- **`worktree-setup.cjs` links `.claude/settings.local.json`** into each worktree, so one file holds the owner's plugins and permissions for every checkout. A worktree that already has its own keeps it (META-59, [#123kjkdu5py](https://app.clickup.com/t/123kjkdu5py))
- **The skills kept agree with the repo**: `commitizen-git-flow` asks for what the hooks ask for, and `task-audit` runs the PocketBase checks (`pb-hooks:check`, isolation, scenarios) and no longer names Pa11y. The rules of `.claude/CLAUDE.md` about generic skills are now plain repo rules (META-59, [#123kjkdu5py](https://app.clickup.com/t/123kjkdu5py))

### Removed

- **`.agent/skills`**: 197 files, the old location of the skills for Antigravity, which now reads `.agents/skills`. That folder stays; 22 generic skills (React, Remotion, Codex and others) were only in the old one (META-59, [#123kjkdu5py](https://app.clickup.com/t/123kjkdu5py))
- **56 generic skills of `.agents/skills`** (Angular, Nx, the impeccable design set and others) that were turned off, not used or never loaded, and the old second copy of `commitizen-git-flow`, which said to amend after a failed hook. Six skills stay (META-59, [#123kjkdu5py](https://app.clickup.com/t/123kjkdu5py))
- **`.agent/rules`**: three generic rule files (Angular, TypeScript, Nx) from the old Antigravity folder, stale and repeated in `AGENTS.md` and the `CLAUDE.md` files (META-59, [#123kjkdu5py](https://app.clickup.com/t/123kjkdu5py))

### Fixed

- **`apps/eco-store/CLAUDE.md` and `AGENTS.md`** no longer point to sections that are gone, and `AGENTS.md` lists eco-admin and the accessibility suite of the eco apps (META-59, [#123kjkdu5py](https://app.clickup.com/t/123kjkdu5py))

## [2026-12-25] - The configs of agents nobody uses here are gone (META-51)

### Removed

- **The configs of Cursor, Windsurf, Trae, Codex, OpenCode, Zencoder and Copilot**: their folders, rule files, MCP servers and linked skills, and two Catalan documents of 2025 on eco-store under `.trae/documents`, with the lines that named them in the ESLint and markdownlint ignore lists and in `tools/risk-lanes.json`. Claude Code and Antigravity keep `.agents/skills`, `AGENTS.md` and `GEMINI.md` (META-51, ([#123kjkdrw7k](https://app.clickup.com/t/123kjkdrw7k)))

### Fixed

- **`documentation/commit-conventions.md` links to the commit skill that exists**, `commitizen-git-flow` (META-51, ([#123kjkdrw7k](https://app.clickup.com/t/123kjkdrw7k)))

## [2026-12-25] - Two review workflows that reviewed nothing are gone (META-51)

### Changed

- **`task-audit` ends by asking which findings came back**: a finding that had happened before, or that a script can catch cheaply, is proposed to the owner as a lasting check. Any other is fixed and leaves no rule (META-51, ([#123kjkdrw7k](https://app.clickup.com/t/123kjkdrw7k)))

### Removed

- **`jules-analysis.yml`**: the Jules API answered with an error in the nine runs read between 2026-11-24 and 2026-12-25, and the workflow passed all the same. The `JULES_API_KEY` secret has no reader left (META-51, ([#123kjkdrw7k](https://app.clickup.com/t/123kjkdrw7k)))
- **`claude-code-review.yml`**: it left no comment on the last 400 pull requests. Reviews run locally, with `task-audit` and `/code-review`; `claude.yml` still answers `@claude` (META-51, ([#123kjkdrw7k](https://app.clickup.com/t/123kjkdrw7k)))

## [2026-12-25] - A fix of the `task-audit` skill cannot outgrow its scope (META-49)

### Added

- **`tools/scripts/audit-unit.cjs` checks each fix of an audit on its own**: `start <unit> --allow <file>...` records the files a fix may touch and the state of the checkout, uncommitted changes included, and `check` fails when any other file changed, before the commit. `check --unchanged` confirms that a fix that failed three times was undone. CI runs its tests (`yarn audit-unit:test`) (META-49, ([#123kjkdrw7h](https://app.clickup.com/t/123kjkdrw7h)))

### Changed

- **`task-audit` fixes the approved findings one at a time**: each names its files and the check that proves it, runs only that check, and goes back to the owner after three failed tries. The full checks run once, after the last fix (META-49, ([#123kjkdrw7h](https://app.clickup.com/t/123kjkdrw7h)))

## [2026-12-25] - A commit with no eco code no longer starts PocketBase (TECH-12)

### Changed

- **The pre-commit exports the PocketBase schema only when the commit stages eco code**: it did so on every commit that was not Markdown-only, though the export never entered a commit without eco code. Such a commit no longer warns that the live schema differs from the branch; `yarn eco-store:pb:export` and `yarn eco-store:pb:diff` show it (TECH-12, ([#86caf7c8y](https://app.clickup.com/t/86caf7c8y)))

## [2026-12-25] - A member no longer sees the orders of the member before them (BUG-045)

### Fixed

- **The orders leave with the member**: on a shared browser, `/comandes` listed the orders of whoever had signed in before, and opened them, until the page was reloaded. The list now belongs to the member in the session and empties when they change, by a sign-out or from another tab, and an answer that arrives late for the previous member is dropped (BUG-045, ([#123kjkdug58](https://app.clickup.com/t/123kjkdug58)))
- **The cart of a member is not mixed with the next one's**: when the session changed from another tab, the products of the first member stayed in the cart of the second. A guest who signs in still keeps their cart (BUG-045, ([#123kjkdug58](https://app.clickup.com/t/123kjkdug58)))
- **A late answer changes nothing of another member**: saving an address, the fiscal data, the profile or the password and then changing the session wrote the result over the new member's data. It is now ignored, with no message to them. A password that did change is still confirmed while nobody is signed in. When another tab replaces the session, the data of the previous member leaves the page at once, and a form they left open does not save in the account of the new one (BUG-045, ([#123kjkdug58](https://app.clickup.com/t/123kjkdug58)))

## [2026-12-25] - A member who visited the cart as a guest sees their addresses (BUG-044)

### Fixed

- **The saved addresses show after a guest opens the cart and then signs in**: the cart asks for the addresses of whoever is there, and a guest got an empty list that the app took as loaded. `/perfil/adreces` then said that the member had none until the page was reloaded. A sign-in, in this tab or in another one, now forgets the addresses and the fiscal data that were loaded for someone else, so a member no longer sees those of the member before them either (BUG-044, ([#123kjkdug4n](https://app.clickup.com/t/123kjkdug4n)))
- **The shipping step loads the addresses if they are missing**: the cart asks for them only when it opens, so a guest who signed in from another tab reached the step without their addresses (BUG-044, ([#123kjkdug4n](https://app.clickup.com/t/123kjkdug4n)))

## [2026-12-25] - An expired session no longer blocks the shop or the sign-in (BUG-039)

### Fixed

- **A member who comes back after their session expired sees the shop and can sign in again**: a session lasts seven days, and staging answers 401 to any request that carries a token it does not accept, public reads and sign-ins included. eco-store showed an empty catalogue and the sign-in reported a wrong password. eco-store and eco-admin now drop an expired token before the request goes out, close the session when the server refuses the token, and sign in without the earlier one (BUG-039, ([#123kjkdug4d](https://app.clickup.com/t/123kjkdug4d)))
- **A session that expires with the tab open ends in the app too**: `/accedir` redirected to the shop because the app still took the member as signed in. The guards look at the token again, and the profile, addresses and fiscal data leave the memory with the session (BUG-039, ([#123kjkdug4d](https://app.clickup.com/t/123kjkdug4d)))
- **A partner can change the password on staging**: the new password was saved, but the sign-in that follows carried the token just revoked and failed. An administrator still reads that the change failed, because their sign-in asks for a second factor ([BUG-043](https://app.clickup.com/t/123kjkdug4m)) (BUG-039, ([#123kjkdug4d](https://app.clickup.com/t/123kjkdug4d)))

## [2026-12-25] - The PocketBase backend of the eco apps has its own folder (META-42)

### Changed

- **The backend that eco-store and eco-admin share moved from `apps/eco-store` to `apps/eco-pocketbase`**: the schema, the hooks, the scripts, `POCKETBASE.md` and `MAILTRAP.md`. The commands (`yarn eco-store:pb:*`) and the `.env` files stay as they were. A change to a hook no longer builds, tests or deploys the store. A checkout from before the move keeps its local database in the old folder: move it before starting PocketBase, or PocketBase creates an empty one (META-42, ([#123kjkdrpu6](https://app.clickup.com/t/123kjkdrpu6)))
- **Prettier formats the PocketBase hooks**: `.prettierignore` left them out, so nine of the ten broke the repo's style and a save in the editor could rewrite a whole file. Only their layout changed, and the pre-commit and CI now keep it (META-42, ([#123kjkdrpu6](https://app.clickup.com/t/123kjkdrpu6)))

## [2026-12-25] - The eco accessibility suite waits for a slow load (META-40)

### Fixed

- **A busy machine no longer fails the eco accessibility suite while an app loads**: an assertion waits up to 15 s instead of Playwright's 5 s. The first heading of the catalogue comes after the tenant, the categories and several chunks, and took up to 9 s in a test with the processor saturated. A pre-push had failed once in `status-binding.spec.ts` at the 5 s limit, with the app still loading (META-40, ([#123kjkdu71d](https://app.clickup.com/t/123kjkdu71d)))

## [2026-12-25] - Merging develop no longer trips the task-docs guard (META-67)

### Fixed

- **The pre-commit lets a merge commit bring task docs and code together**: resolving a conflict with `develop` needed `ALLOW_TASK_DOC_MIX=1` whenever both had changed there. A normal commit or a squash merge with both is still refused, and `yarn tasks:test` checks each case (META-67, ([#123kjkduf29](https://app.clickup.com/t/123kjkduf29)))

## [2026-12-25] - The language files are compared with each other (META-68)

### Fixed

- **Texts of the eco-store and the eco-admin that were missing or wrong**: the message of a text that is too long said the opposite («ha de tenir més de»); the title of an order and the question before deleting it name the order in every language; and the keys that the shared libraries use have a text in both apps, also those that no page shows today: the state of a form section and a short sign-in code in the eco-store; seven field errors, the search label and the back button in the eco-admin (META-68, ([#123kjkdufmb](https://app.clickup.com/t/123kjkdufmb)))

### Changed

- **`yarn i18n:validate` reads every language file of an app and the libraries it uses**: it read one file per app and only its own folders. It now fails when two languages differ in their keys or in the arguments of a message, when an app with the ICU compiler has a `{{name}}`, and when a shared library uses a key that the app does not have. `yarn i18n:test` has new cases, each in its own folder, and runs in CI; six of the ten old ones failed unseen. The parity spec of the eco-admin is gone, since the check covers it (META-68, ([#123kjkdufmb](https://app.clickup.com/t/123kjkdufmb)))

## [2026-12-25] - The whole cart starts over at sign-out (BUG-035)

### Fixed

- **Signing out resets the whole state of the cart**: it goes back to the initial state instead of clearing a list of fields, so a field added later is reset too (BUG-035, ([#123kjkdufup](https://app.clickup.com/t/123kjkdufup)))

## [2026-12-25] - Cart total and delivery cost in step (BUG-022)

### Fixed

- **The total of the shipping and confirmation steps includes the delivery cost as soon as it changes**: after crossing a delivery tier, the delivery cost came one change late and the total two, and the page sent an order confirmed then with those amounts (the server recalculates them before it stores the order). A member with no saved address who chose home delivery saw the new cost next to the old total. The eco-store cart now computes the subtotal, the IVA, the delivery cost and the total together; the delivery cost and the total came from the amounts saved before the change (BUG-022, ([#123kjkdufm1](https://app.clickup.com/t/123kjkdufm1)))
- **The lines of the cart add up to its total**: each line is rounded to the cent before it is added, in the cart, on the product card and in the order that the page sends. With several products sold by weight, the lines could add up to a cent more or less than the total under them (BUG-022, ([#123kjkdufm1](https://app.clickup.com/t/123kjkdufm1)))
- **A cart that is recovered pays the delivery cost of today**: signing in or reloading the page used the cost saved with the cart, even when the products or the settings of the cooperative had changed. The cart that a visitor left in the browser shows its amounts again, and not 0 €, after a reload (BUG-022, ([#123kjkdufm1](https://app.clickup.com/t/123kjkdufm1)))
- **The delivery tiers apply in any order**: the highest tier that the products reach sets the cost. It was the first one of the list that they reached, so a list from low to high always charged its first tier. Below every tier, the fixed cost of the delivery option applies, where the page charged nothing (BUG-022, ([#123kjkdufm1](https://app.clickup.com/t/123kjkdufm1)))
- **The bar towards free delivery shows only for home delivery with tiers**: with a fixed delivery cost and no tiers, the shipping step said that 0 € were missing for free delivery (BUG-022, ([#123kjkdufm1](https://app.clickup.com/t/123kjkdufm1)))
- **Two misspelled classes of the delivery form (`flew-row`) say `flex-row` now**: nothing changes on screen, since a flex container is a row by default (BUG-022, ([#123kjkdufm1](https://app.clickup.com/t/123kjkdufm1)))

### Removed

- **Code of the eco-store that nothing used**: `getTenantDeliveryPriceForFreeShipping()` of the tenant store, `getDeliveryOffer()` of the shipping step and the text `cart.summary.freeShippingPromo` (BUG-022, ([#123kjkdufm1](https://app.clickup.com/t/123kjkdufm1)))

## [2026-12-24] - Angular 22 and Nx 24.2 (TECH-20)

### Changed

- **Every app runs on Angular 22.3 and Nx 24.2.1, migrated with `nx migrate`**: the framework goes from 21.2.27 to 22.3.4, CDK and Material from 21.2.14 to 22.3.5, the CLI, build and SSR packages from 21.2.32 to 22.3.2, NgRx from 21.1.0 to 22.0.1, ngrx-toolkit to 22.0.0, angular-eslint to 22.9.0 and TypeScript from 5.9.3 to 6.0.3, which Angular 22.3 requires (`>=6.0 <6.1`). SWC, Analog, Vitest (4.1.9), Cypress (15.21.2) and zone.js (0.16.4) move with them, every version exact. CI stays on Node 22: Angular 22 asks for 22.22.3 or later, and `node-version: 22` resolves to 22.24 (TECH-20, ([#123kjkduf80](https://app.clickup.com/t/123kjkduf80)))
- **The apps behave as they did on Angular 21 where version 22 changes a default**: eco-store keeps its hydration with `withNoIncrementalHydration()`, llecoop, nasa-images and plastikaweb keep the XHR backend of `HttpClient` with `withXhr()`, and 52 safe navigations (`?.`) in 26 templates are wrapped in `$safeNavigationMigration()`, which keeps their `null` result where Angular 22 returns `undefined`. The eco-store server build declares `platform: "neutral"` in place of `experimentalPlatform` (TECH-20, ([#123kjkduf80](https://app.clickup.com/t/123kjkduf80)))
- **The eco-store SSR server does not trust `x-forwarded-host` nor `x-forwarded-proto`**: the migration proposed `trustProxyHeaders` for both, but the server is a Cloudflare Worker that resolves the cooperative from the request URL, and a forwarded host sent by the client could render one cooperative's page under another's address and cache it at the edge. Angular 22 strips those headers by default; under `wrangler dev`, a forwarded host is dropped with one warning and a host outside `allowedHosts` gets a 400 (TECH-20, ([#123kjkduf80](https://app.clickup.com/t/123kjkduf80)))
- **The TypeScript 6 settings live once, in `tsconfig.base.json`**: `strict: false`, as TypeScript 6 turns it on by default, `noUncheckedSideEffectImports: false` and `ignoreDeprecations: "6.0"`, instead of in each of the 197 project configs (TECH-20, ([#123kjkduf80](https://app.clickup.com/t/123kjkduf80)))
- **The eco-admin initial bundle may reach 1 MB, up from 900 kB**: the form field of Material 22 imports `@angular/forms/signals` (42.7 kB), and eco-admin loads the form field on its first screen through `MAT_FORM_FIELD_DEFAULT_OPTIONS`, so its initial bundle grows from 877 kB to 953 kB, 12 kB of them from ngx-translate 18. eco-store keeps its 900 kB limit, with 897 kB used (TECH-20, ([#123kjkduf80](https://app.clickup.com/t/123kjkduf80)))
- **The Cypress and Playwright plugins of Nx 24.2 install neither the Cypress binary nor the browsers** (`installBinary` and `installBrowsers` set to `false` in `nx.json`), as before; ESLint loads the NgRx rules from `@ngrx/eslint-plugin`, as NgRx 22 drops its `/v9` entry point. The docs name Angular 22 and Nx 24.2.1 (TECH-20, ([#123kjkduf80](https://app.clickup.com/t/123kjkduf80)))
- **ngx-colors goes to 4.0.3, which the colour picker of the shared form field needs on Angular 22**: 3.6 injected `ComponentFactoryResolver`, which Angular 22 removes, and crashed. 4.0.3 keeps its module, trigger and inputs (TECH-20, ([#123kjkduf80](https://app.clickup.com/t/123kjkduf80)))
- **The spec of the auth screen renders the deferred theme toggle before it checks the page**: on Angular 22, `whenStable()` can resolve before the bindings of an `@defer (on idle)` block apply, and axe found an icon button without a name. The spec also finds the back button by its label (TECH-20, ([#123kjkduf80](https://app.clickup.com/t/123kjkduf80)))
- **The forms run on ngx-formly 11, which gives each route its own configuration**: in 7.1, a type, wrapper or message that one route registered reached every route visited after it; in 11, a route that sets up formly sees only what it registers itself, and nothing of its parent's. The select fields set their panel width with the new `withSelectPanelWidth()`, as the template of version 11 clears the default of Material. The three packages are pinned to 11.4.1, as the Material one asks for that exact core (TECH-20, ([#123kjkduf80](https://app.clickup.com/t/123kjkduf80)))
- **The notifications run on hot-toast 7 and overview 8.1**: the close button is announced in the language of the app («Tanca», «Cierra») instead of "Close", and the line that counts down now stops while the toast is hovered or focused, as its time already did (TECH-20, ([#123kjkduf80](https://app.clickup.com/t/123kjkduf80)))
- **ngx-translate goes to 18.2, which drops `TranslateModule`**: components import `TranslatePipe` and specs call `provideTranslateService()`. The loaders set `failOnError: true`, so a language file that does not load is still an error and not an empty language, and the page title now follows a language switch, except on the order detail page, which sets a title already translated. `toOrderItemSnapshot` moves from the entities library to the cart's, which takes the 11 kB character map of `latinize` out of the first load of eco-store and keeps it under its limit. `documentation/i18n.md` describes the setup as it is (TECH-20, ([#123kjkduf80](https://app.clickup.com/t/123kjkduf80)))
- **llecoop runs on AngularFire 22 and Firebase 12**: AngularFire takes `firebase` as a peer, so it is now a direct dependency, and the initial bundle may reach 2 MB, up from 1.75 MB (Firestore adds 223 kB) (TECH-20, ([#123kjkduf80](https://app.clickup.com/t/123kjkduf80)))
- **The unit tests run on Analog 3.2.1, and the tooling follows**: ng-mocks 14.18.7, typescript-eslint 8.77.0, date-fns 4.4.0 and ngx-image-cropper 9.1.7 (TECH-20, ([#123kjkduf80](https://app.clickup.com/t/123kjkduf80)))
- **The unit tests run on Vitest 5.1.2, up from 4.1.9**: `@angular/build` 21 asked for Vitest 4, and the Nx generators refuse a Vitest newer than the installed packages accept, so it waited for Angular 22. The coverage and UI packages of Vitest move with it, as each asks for that exact version. Vitest 5 needs Node 22.12 or later; CI stays on Node 22 (TECH-20, ([#123kjkduf80](https://app.clickup.com/t/123kjkduf80)))
- **The eco apps leave the functions that Angular 22 deprecates**: `withAutoCleanupInjectors()` replaces its experimental name, and `withFetch()` goes, as fetch is already the default backend of `HttpClient` (TECH-20, ([#123kjkduf80](https://app.clickup.com/t/123kjkduf80)))
- **The addresses page of the eco-store profile draws three placeholder cards while it loads**: it drew none, as the number of addresses is not known before the first read (TECH-20, ([#123kjkduf80](https://app.clickup.com/t/123kjkduf80)))

### Fixed

- **The day and time selects of the cart's shipping form show their icons on the first visit**: they appeared only when a route that registers the add-ons, such as the login, had been visited before. The time icon takes its color from the theme, as its classes were malformed (TECH-20, ([#123kjkduf80](https://app.clickup.com/t/123kjkduf80)))

### Removed

- **The Cypress component-testing support files of `nasa-images-e2e`**: no component test used them, and they stopped the Angular migrations at 22.1 (TECH-20, ([#123kjkduf80](https://app.clickup.com/t/123kjkduf80)))

## [2026-12-24] - The dependency audit passes again (TECH-19)

### Security

- **The dependency audit of CI no longer fails every pull request on five high advisories published after its baseline**: axios goes to 1.23.0 through a resolution (`nx-cloud` pins 1.20.0), http-cache-semantics to 4.3.0 and the parse5 of `@angular/cdk` to 8.1.1. Two domutils advisories and the parse5 7 one join the baseline, as no release in range fixes them: they come only through `beasties` in the Angular build, which reads the HTML the build writes, and through `cheerio` in `pa11y-ci`; no app ships them (TECH-19, ([#123kjkduf2p](https://app.clickup.com/t/123kjkduf2p)))

## [2026-12-20] - The accessibility suite fails on controls a screen reader user cannot tell apart (META-66)

### Added

- **`apps/eco-a11y-e2e` fails on two buttons or links with one name in different items of a list, table or grid, and on a toggle without `aria-expanded`**, on every screen and viewport it audits, as axe has no rule for either. `controls-alike.spec.ts` proves it on the expandable rows of A11Y-012 (#1688) as they were and as they are. The cart summary now holds two products. It found two the suite lets through until their task: the «Afegir» button of every catalogue card and the «Eliminar element de la cistella» button of every cart line (META-66, ([#123kjkdu759](https://app.clickup.com/t/123kjkdu759)))

## [2026-12-20] - The price of a product is formatted once (TECH-16)

### Changed

- **The price shown on product cards, in the cart and on the product page no longer builds a number formatter, nor its seven style strings, on every change detection pass**: the formatter is created once and the rest are `computed()` signals that run again only when the price or the size change. The page looks the same (TECH-16, ([#123kjkdgyjm](https://app.clickup.com/t/123kjkdgyjm)))

## [2026-12-20] - Scenarios for what the PocketBase hooks write and return (META-65)

### Added

- **`yarn eco-store:pb:scenarios` runs requests as named actors on the throwaway PocketBase of the isolation suite and checks status and fields**: one default address per member (BUG-018), a request in another member's name refused, the `user` field shown only to the cooperative's admins, `processedAt` and `repliedAt` written by the server only, a resolved request final (B-35), the revocation date kept on restore and a used invitation that cannot be deleted or readdressed (B-36), and the purge of old contact messages (AQ-12). The pre-push and the `tenant-isolation` job of `pb-schema-guard.yml` run it; `yarn eco-store:pb:scenarios:test` checks that each scenario fails without its fix. `REVIEW.md` now leaves to the reviewer only what the scenarios do not cover (META-65, ([#123kjkdu758](https://app.clickup.com/t/123kjkdu758)))

## [2026-12-20] - The skip link speaks the language of the app and reads in dark mode (A11Y-013)

### Fixed

- **The "skip to main content" button and what a screen reader announces after it follow the language of the app**, in eco-store, eco-admin and llecoop; both were fixed Catalan, and the button now reads "Saltar al contingut principal" (A11Y-013, ([#86cajqptn](https://app.clickup.com/t/86cajqptn)))
- **The focused skip link can be read in dark mode**: its text was black on the dark surface (A11Y-013, ([#86cajqptn](https://app.clickup.com/t/86cajqptn)))

## [2026-12-20] - The breadcrumbs are a named landmark that marks the current page (A11Y-020)

### Fixed

- **The breadcrumbs of a product and of an order have a name of their own** among the navigation landmarks, in the language of the store (A11Y-020, ([#123kjkdp4ww](https://app.clickup.com/t/123kjkdp4ww)))
- **The breadcrumb of the page on screen is marked as the current one for a screen reader**: the product name, or a link only when it points at that page (A11Y-020, ([#123kjkdp4ww](https://app.clickup.com/t/123kjkdp4ww)))

## [2026-12-20] - A static check of the PocketBase hooks (META-64)

### Added

- **`yarn pb-hooks:check` reads every `pb_hooks/*.pb.js` before it runs**, in the pre-commit on the staged hooks and in CI: it fails on a top-level identifier read inside a handler (undefined there at run time, as in PRV-04d and BUG-018), on an `on*` handler path that ends without `e.next()` or a thrown error, and on a `catch` whose only calls go to `console`. An exception takes `// pb-hooks:check allow <rule>: <reason>` on the line before; `yarn pb-hooks:test` tests it. The `pb_hooks` item of `REVIEW.md` goes, since the check now covers it (META-64, ([#123kjkdu757](https://app.clickup.com/t/123kjkdu757)))

### Changed

- **The errors the hooks catch go to the PocketBase logger**, which the dashboard keeps, instead of only to `console`: sixteen catches in `cycle_cron`, `on_create_order`, `on_email_change` and `on_password_reset`. In `on_create_order`, the catch of the order items no longer shadows the event (META-64, ([#123kjkdu757](https://app.clickup.com/t/123kjkdu757)))

## [2026-12-20] - Product thumbnails are named and mark the image on screen (A11Y-019)

### Fixed

- **Each thumbnail of a product is named in the language of the store, counting from 1**: it was read in English ("thumbnail 0") whatever the language (A11Y-019, ([#123kjkdp4wv](https://app.clickup.com/t/123kjkdp4wv)))
- **The thumbnail of the image on screen is marked as the current one for a screen reader**, not only by its border and opacity (A11Y-019, ([#123kjkdp4wv](https://app.clickup.com/t/123kjkdp4wv)))

## [2026-12-20] - Selection menus announce the chosen option (A11Y-015)

### Fixed

- **The theme, language and sort menus tell a screen reader which option is chosen**: their items are radio menu items with a checked state, and each menu has a name. Until now only bold text, opacity or a check icon showed it (A11Y-015, ([#123kjkdgyje](https://app.clickup.com/t/123kjkdgyje)))

## [2026-12-20] - One formatter per file type in the editor (META-63)

### Changed

- **Format on save runs Prettier for every file type Prettier checks**: `.vscode/settings.json` gives JSON, JSONC, CSS, SCSS (open as `tailwindcss`), Markdown, JavaScript and YAML the Prettier formatter that TypeScript and HTML already had, in place of the built-in JSON and CSS formatters and markdownlint, so a save writes what `yarn format:check` expects. It also sets `files.insertFinalNewline` and `files.trimFinalNewlines`, so a saved `.claude/settings.json` keeps its final newline, and keeps trailing spaces in Markdown, as `.editorconfig` says (META-63, ([#123kjkdu744](https://app.clickup.com/t/123kjkdu744)))

## [2026-12-20] - Address and delivery method are native radio buttons (A11Y-017)

### Fixed

- **The delivery method and the address of an order are chosen with real radio buttons**: each group is one Tab stop, the arrow keys and Space choose, and a screen reader announces the role, the checked state, the cost of a method and the address lines. Enter no longer selects a card (A11Y-017, ([#123kjkdgyjg](https://app.clickup.com/t/123kjkdgyjg)))
- **A disabled address card can no longer be selected from the keyboard, and Enter on "Edit address" no longer selects the address too** (A11Y-017, ([#123kjkdgyjg](https://app.clickup.com/t/123kjkdgyjg)))
- **The default address is said in words**, not only shown with a star (A11Y-017, ([#123kjkdgyjg](https://app.clickup.com/t/123kjkdgyjg)))
- **Each "Edit address" button is announced with the name of its address** (A11Y-017, ([#123kjkdgyjg](https://app.clickup.com/t/123kjkdgyjg)))

## [2026-12-20] - A search term that is too short can be cleared (A11Y-014)

### Fixed

- **The clear button of the search field is no longer disabled while the term is shorter than the minimum length**: in the product search of the orders page, a single typed character can now be cleared with it (A11Y-014, ([#86cazpfv6](https://app.clickup.com/t/86cazpfv6)))

## [2026-12-20] - Nx and commits in the Claude Code sandbox (META-61)

### Changed

- **Nx runs in the Bash sandbox without its daemon**: `.claude/settings.json` sets `NX_DAEMON=false`, `NX_ISOLATE_PLUGINS=false` and `NX_NO_CLOUD=true`, so a sandboxed `yarn nx test` no longer waits about 70 s on a socket the sandbox refuses (2 s instead), and `git commit` runs outside the sandbox, where its pre-commit can start PocketBase. The commands that write the index work sandboxed in a worktree entered with `EnterWorktree` (META-61, ([#123kjkdu5r4](https://app.clickup.com/t/123kjkdu5r4)))

## [2026-12-20] - One emptiness check for objects and arrays (TECH-14)

### Changed

- **The emptiness checks of the tenant store, the PocketBase list parameters and the llecoop filters use `isEmpty`**, so they no longer build a key or entry array to read its length (TECH-14, ([#86cajqptd](https://app.clickup.com/t/86cajqptd)))
- **`isEmpty` reads the length of an array and reports an object without a prototype as empty when it has no keys**; a class instance is still never empty (TECH-14, ([#86cajqptd](https://app.clickup.com/t/86cajqptd)))

## [2026-12-20] - Lighter formatting of table cells (TECH-13)

### Changed

- **The shared formatters do less work per table cell**: a key with no dot is read directly, a dotted path is split once and cached, and the formatter options are no longer merged into a new object on every call (TECH-13, ([#86cajqpt6](https://app.clickup.com/t/86cajqpt6)))

## [2026-12-20] - The mobile navigation bar, screen reader and keyboard (A11Y-021)

### Fixed

- **A signed-in member can open the account menu of the mobile bar with the keyboard**: the item was a link with no destination, which Tab skipped. It is now a button that says it opens a menu and whether it is open (A11Y-021, ([#123kjkdp4wx](https://app.clickup.com/t/123kjkdp4wx)))
- **The icons of the mobile bar are hidden from screen readers**, so the cart item no longer reads its name twice (A11Y-021, ([#123kjkdp4wx](https://app.clickup.com/t/123kjkdp4wx)))

## [2026-12-20] - An update can no longer move a record to another owner or cooperative (SEC-10)

### Fixed

- **Update rules pin the fields that say whose a record is**: outside `GLOBAL_ADMIN`, an update that changes `user` on `user_addresses`, `user_fiscal_profiles`, `carts` and `orders`, `tenant` on `carts`, `products`, `product_categories`, `tenant_addresses` and `orders`, `client` on `tags`, or `active` and the storefront slug `normalizedName` on `tenants` is refused (`@request.body.<field>:changed = false`, which also catches the `user+` and `tenant+` relation modifiers); sending the same value still works. It also stops an update from clearing another member's default address through the `single_default_address` hook. The tenant-isolation suite lists 17 fewer open leaks, 15 of SEC-10 and 2 of SEC-09 (SEC-10, ([#123kjkdp22v](https://app.clickup.com/t/123kjkdp22v)))

## [2026-12-20] - A disabled link button is still a link (TECH-15)

### Fixed

- **A disabled link button keeps the link role**: without its `href` it was no longer a link to a screen reader, and its `aria-label` was not allowed there (TECH-15, ([#86cazpfwd](https://app.clickup.com/t/86cazpfwd)))

## [2026-12-20] - Comparing entries checks that both objects have the key (BUG-013)

### Fixed

- **Two objects with different keys are no longer equal when the values are `undefined`**: `areObjectEntriesEqual` now requires every key of the first object to be an own key of the second (BUG-013, ([#123kjkdp4uy](https://app.clickup.com/t/123kjkdp4uy)))

## [2026-12-20] - Disabled state of the shared button (TECH-15)

### Fixed

- **The shared button follows a `disabled` given as an Observable**, which used to leave it always disabled. A disabled link button loses its `href`, leaves the tab order and looks disabled, and the icons of the button are hidden from screen readers (TECH-15, ([#86cazpfwd](https://app.clickup.com/t/86cazpfwd)))

## [2026-12-20] - The confirm dialog escapes its parameters (SEC-07)

### Fixed

- **Every parameter of a confirm dialog message is escaped unless it is a number**, not only strings, so an array or an object can no longer carry markup. A message given as `SafeHtml` is shown as it is instead of going through translation (SEC-07, ([#86cajqprk](https://app.clickup.com/t/86cajqprk)))

## [2026-12-20] - llecoop order tables escape the product unit (SEC-08)

### Fixed

- **The unit text of a product is escaped** in the two llecoop order tables that build their cells as trusted HTML (SEC-08, ([#86cajqprw](https://app.clickup.com/t/86cajqprw)))

## [2026-12-19] - Edits that are hard to undo ask first (META-48)

### Added

- **Each path has a risk lane** (`tools/risk-lanes.json`): 1 reversible and contained, 2 reversible but wide, 3 hard to undo. Claude Code asks before it edits a lane 3 file: the PocketBase schema and hooks, the controls and what judges the work, deploys, CI, the lockfile and Yarn settings, MCP servers and `.env` files. The Stop check names the lane 2 and 3 files of the branch with what each lane asks for, and `yarn risk-lanes:test` covers the map, its reader and that report (META-48, ([#123kjkdrw7g](https://app.clickup.com/t/123kjkdrw7g)))

### Changed

- **The task audit also runs on a small branch** that changes a `.ts`, `.html` or PocketBase file of lane 2 or 3 (META-48, ([#123kjkdrw7g](https://app.clickup.com/t/123kjkdrw7g)))
- **The known violations of the accessibility suite are in one file**, `known-violations.ts`, so that an edit to the list asks first (META-48, ([#123kjkdrw7g](https://app.clickup.com/t/123kjkdrw7g)))

## [2026-12-19] - Sol·licituds is in the accessibility suite (META-43)

### Added

- **The Playwright accessibility suite covers eco-admin's Sol·licituds**: both trays, the detail of each kind of request, its dialogs, the alert of a reply that was not sent and the undo snackbar, at the three sizes, with the keyboard behavior of the dialogs and the snackbar; one known failure is listed, the name of the calendar's month button (2.5.3, A11Y-030) (META-43, ([#123kjkdrq8p](https://app.clickup.com/t/123kjkdrq8p)))

## [2026-12-19] - The buttons of an expandable table name their row (A11Y-012)

### Fixed

- **The button that opens a row's detail says which row, and whether it is open**: it was named "expand row" for every row; it now carries the row's name in its label and tooltip, and `aria-expanded`. The expand column's header is a text for screen readers instead of a hidden one with conflicting attributes (A11Y-012, ([#86cajqptj](https://app.clickup.com/t/86cajqptj)))
- **A sort is announced with the column's title**, not its sort id, in the tables that keep the default texts (A11Y-012, ([#86cajqptj](https://app.clickup.com/t/86cajqptj)))

### Changed

- **The controls of the shared table are translated**: the headers of the actions and expand columns and the names of the expand buttons come from `common.actions`, `common.details`, `common.a11y.expandRow` and `common.a11y.collapseRow`, or from the keys given in a new `controlTexts` input. eco-store and eco-admin have them in their translation files, and llecoop, which draws these controls, got its first one, with those keys only (A11Y-012, ([#86cajqptj](https://app.clickup.com/t/86cajqptj)))
- **The rows of the shared table are bound with `[rows]`**, no longer `[data]`; every table of the repo was updated (A11Y-012, ([#86cajqptj](https://app.clickup.com/t/86cajqptj)))
- **The last English texts of the shared table are in Catalan**: the loading text by default (nasa-images passes its English one) and the message of a table with no columns; a table with no caption no longer gets the name "tabular data" (A11Y-012, ([#86cajqptj](https://app.clickup.com/t/86cajqptj)))

## [2026-12-16] - The tenant-isolation check no longer fails at random (META-55)

### Fixed

- **A superuser password that started with a dash broke the isolation check**: about 1 time in 64 PocketBase read the random password as a flag, created no superuser and still exited 0, so the run stopped later on `PATCH /api/settings: 401`. The password now has a fixed prefix (META-55, ([#123kjkdu02n](https://app.clickup.com/t/123kjkdu02n)))
- **A failed sign-in says why**: the run stops with the status and answer of the sign-in and with what PocketBase printed; the self-test covers it (META-55, ([#123kjkdu02n](https://app.clickup.com/t/123kjkdu02n)))

## [2026-12-16] - One default address per user again (BUG-018)

### Fixed

- **Saving a default address unmarks the previous one again**: since the hook's two handlers were given a shared helper declared at the top of the file, which PocketBase does not define inside a handler, every save threw and was only logged, so a user could keep several default addresses (PRV-04c). The helper now lives inside the handler, which also passes the event on and reports a failure to the PocketBase log. Addresses already saved twice as default stay so until the user saves one of them again (BUG-018, [#123kjkdrpu8](https://app.clickup.com/t/123kjkdrpu8)).

## [2026-12-13] - The eco a11y suite on a faster machine (META-54)

### Fixed

- **The loading text of eco-store keeps its contrast**: it no longer pulses, in the loading overlay and in the screen shown before the app starts. Halfway through each pulse it read at 3.5:1 in light and 3.8:1 in dark (1.4.3). The accessibility suite now waits for that overlay to leave before it scans; on the Mac mini it scanned while the overlay faded out and failed 8 of its 87 tests (META-54, [#123kjkdtfb1](https://app.clickup.com/t/123kjkdtfb1)).

## [2026-12-13] - Local parallelism on the new Mac (META-53)

### Changed

- **Local Nx runs follow the machine**: the `--max-parallel` pins left the local scripts and the pre-push, so `NX_PARALLEL` decides. An ignored `.env.local` sets it, with `VITEST_MAX_WORKERS`, and `worktree-setup` links it into worktrees. On 18 cores at 8 × 2, a cold pre-push over every project went from about 270 s to 140 s. CI keeps `--parallel=3` (META-53, [#123kjkdtf85](https://app.clickup.com/t/123kjkdtf85)).

## [2026-12-13] - Tenant-isolation suite (META-44)

### Added

- **A script checks who can reach what in the eco PocketBase**: `yarn eco-store:pb:isolation` loads the schema and hooks into a throwaway instance and runs every actor of two cooperatives against every collection and action. The pre-push and `pb-schema-guard.yml` run it when the backend changes. Its first run lists 20 open cases, all of them SEC-09 or SEC-10, which stay open until those tasks close them (META-44, [#123kjkdrw7a](https://app.clickup.com/t/123kjkdrw7a)).

## [2026-12-09] - Angular 21.2 patch (META-52)

### Security

- **Angular moved to the last 21.2 patch**: the framework to 21.2.27, CDK and Material to 21.2.14, the CLI, build and SSR packages to 21.2.32. It closes the 21 high advisories the audit reported on `@angular/*`, among them SSRF through the request host and XSS in server-side rendering, which eco-store does in production; four transitive advisories close with them. The audit baseline drops from 169 to 144 (META-52, [#123kjkdt7jn](https://app.clickup.com/t/123kjkdt7jn)).

## [2026-12-09] - Pre-push: test and build together (META-47)

### Changed

- **The pre-push runs the affected tests and the production build in one Nx call**, so a build starts while the last tests run and Nx boots once: about 10 s less on every push, 40 s less on a cold push that builds one app (META-47, [#123kjkdrw7f](https://app.clickup.com/t/123kjkdrw7f)).

## [2026-12-08] - Supply chain (META-45)

### Added

- **Dependabot** proposes, once a month and grouped by family, updates of the npm packages and of the GitHub Actions; majors of Angular, Nx and NgRx stay with `nx migrate` (META-45, [#123kjkdrw7d](https://app.clickup.com/t/123kjkdrw7d)).
- **A secret scan before every commit**: the pre-commit runs gitleaks on the staged changes and stops a commit that adds a token, key or password, showing where without showing it; `gitleaks:allow` on a line lets a fixture through (META-45, [#123kjkdrw7d](https://app.clickup.com/t/123kjkdrw7d)).
- **A dependency audit in CI**: `yarn audit:delta` fails when `yarn npm audit` reports a high or critical advisory that `tools/audit-baseline.json` does not hold. The baseline starts with the 169 known today (META-45, [#123kjkdrw7d](https://app.clickup.com/t/123kjkdrw7d)).

### Changed

- **Every GitHub Action is pinned by commit SHA**, with its version in a comment; `ad-m/github-push-action` moved from `master` to v1.3.0 (META-45, [#123kjkdrw7d](https://app.clickup.com/t/123kjkdrw7d)).
- **The PocketBase MCP server starts pinned versions** of `dotenv-cli` and `@fadlee/pocketbase-mcp`, which receive the local admin credentials (META-45, [#123kjkdrw7d](https://app.clickup.com/t/123kjkdrw7d)).

## [2026-12-08] - Eco Admin: the member allowlist (AP-1 1.4)

### Added

- **The allowlist of a cooperative, in the panel**: «Socis» has a «Llista blanca» tab with the addresses that may create an account in the store, paged by the server, with a search by address and a filter by state (pending, used, revoked) that counts each state within the search. The address, the day it was added and its use order the list, newest first by default. The filter, the order, the page and its size live in the address; on a narrow page the four states are one button with a menu (AMBR-04, [#123kjkdp4m3](https://app.clickup.com/t/123kjkdp4m3)).
- **Adding addresses to the allowlist**: «Afegeix a la llista blanca» reads the addresses out of whatever is pasted, says how many it found and how many are on the list already, and adds up to 100 at a time, one after another, with its progress on screen. When a run fails, the addresses that did not go in are back in the field, and sending them again is safe (AMBR-04, [#123kjkdp4m3](https://app.clickup.com/t/123kjkdp4m3)).
- **Revoking, restoring and deleting an invitation, and editing its note**, from the menu of each row. Each dialog stays open until the server answers, and says so when the write was refused, could not be confirmed, or the row changed first. An invitation used by an account that still exists carries a lock and no menu; once that account is gone, it can only be deleted (AMBR-04, [#123kjkdp4m3](https://app.clickup.com/t/123kjkdp4m3)).
- **A revocation cannot land on an invitation used meanwhile**: the request repeats the stored address, which the collection's rule accepts only while the invitation is unused, so the server refuses it (AMBR-04, PRV-05a, [#123kjkdp4m3](https://app.clickup.com/t/123kjkdp4m3)).
- **The member allowlist's state and entity**: `ecoAdminAllowlistStore` in the new `@plastik/eco-admin/members/data-access`, and `EcoMemberAllowlistEntry` with `ecoMemberAllowlistStatus()` in `@plastik/eco/entities` (AMBR-04, [#123kjkdp4m3](https://app.clickup.com/t/123kjkdp4m3)).
- **The shared table takes a template for a column's cells** (`plastikTableCell`), a column fixed at the end (`stickyEnd`), a column title for screen readers only (`isTitleVisuallyHidden`), its loading text (`loadingText`) and a name for its scroll container (`scrollRegionLabel`), which makes the container a region the keyboard can reach while the table is clipped sideways; `--plastik-mdc-table-min-width` sets the width below which it scrolls and `--plastik-mdc-table-header-bg-color` fills the header row; `sortTexts` gives the texts of sorting to a translated interface, with the column named by its title, and `--plastik-mdc-table-sort-hint-opacity` shows the arrow of a sortable column before it is sorted. All optional: a table that uses none renders as before ([#123kjkdp4m3](https://app.clickup.com/t/123kjkdp4m3)).
- **A shared filter bar** (`plastik-shared-filter-bar`, in the new `@plastik/shared/filter-bar/ui`): a strip whose filters are the fields of a Formly config, with a line at its end that says what they leave and a button that clears them while one is set. It comes with the `filter-chips` field type, a few exclusive choices as pills with their counts. Narrower than 60rem it is compact by itself: the choices are one button with a menu, and the clear button its icon; a control that has the focus when the bar changes form hands it to its other form. The allowlist is its first consumer; its search and its states are now one Formly config ([#123kjkdp4m3](https://app.clickup.com/t/123kjkdp4m3)).
- **The accessibility suite audits the allowlist**: the list, the menu of a row and the add dialog with an address already on the list, at 320 px light, 320 px dark and 1280 px ([#123kjkdp4m3](https://app.clickup.com/t/123kjkdp4m3)).

### Changed

- **«Socis» in eco-admin is a section with two views**, «Socis» and «Llista blanca», switched by two pills under the title; a line under the title says what the view on screen is for. «Socis» keeps the provisional text until the members list lands (AP-1 1.2, [#123kjkdp4m3](https://app.clickup.com/t/123kjkdp4m3)).
- **The shared chip is shorter**: `plastik-shared-chip` pads its label by `py-1` instead of `py-2.5`, in every app that draws it ([#123kjkdp4m3](https://app.clickup.com/t/123kjkdp4m3)).
- **`ecoPbDate` in `@plastik/eco/util` reads a PocketBase date**; it replaces `ecoAdminPbDate`, which only the requests library could use ([#123kjkdp4m3](https://app.clickup.com/t/123kjkdp4m3)).

### Fixed

- **The button that clears the search of Sol·licituds has a name**: it was announced as `common.form.clear`, a key missing from both language files of eco-admin ([#123kjkdp4m3](https://app.clickup.com/t/123kjkdp4m3)).

## [2026-12-06] - Eco Admin: answering requests and messages (AP-1 1.1b)

### Added

- **A reply written in the panel**: «Respon» on a contact message, which resolves it, and «Respon al soci» on an account deletion, an acknowledgment that can carry the planned date and leaves the request pending; once answered, the button reads «Respon amb una nova data» and asks for the day. The dialog starts from a text in the language the person wrote in (Catalan, Spanish or English), writes the chosen day into it, quotes the message it answers and says which address the email goes to (AREQ-07, AREQ-04, [#123kjkdp4kz](https://app.clickup.com/t/123kjkdp4kz)).
- **A reply goes out when the «Desfés» notice closes**: for six seconds, undoing writes nothing, and the text is there the next time the dialog opens. Closing or reloading the tab in those seconds sends what was held, a dismissal included, and closing the session does not stop it: it goes out signed by whoever confirmed it. The notice never announces a send that is then lost (AREQ-07, [#123kjkdp4kz](https://app.clickup.com/t/123kjkdp4kz)).
- **A write that fails says why and gives the text back**: an alert tells apart an email that could not be sent, a request with no address to answer, the cooperative's hourly cap, a send already on its way and a refusal that needs a new reason, and goes back to the reply or to the request with what was written. When the email went out and the request changed meanwhile, the alert says so and offers no second send. A write that got no answer is read again, and when the request reads as it was the panel says that it does not know, never that nothing was saved: the email may still be on its way (AREQ-07, [#123kjkdp4kz](https://app.clickup.com/t/123kjkdp4kz)).
- **Discarding a contact message**: «Descarta» in the side sheet and a «×» on each pending message row, behind a short confirm with no reason field, and with «Desfés» (AREQ-08, AREQ-03, [#123kjkdp4kz](https://app.clickup.com/t/123kjkdp4kz)).

### Changed

- **«Desfés» no longer needs a pointer or a race**: Control+Z, or Command+Z on a Mac, undoes from anywhere but a field being typed in, a screen reader hears the shortcut with the notice, and the six seconds stop while the notice has the pointer or the focus. It applies to the dismissals of the inbox too (AREQ-03, AREQ-07, [#123kjkdp4kz](https://app.clickup.com/t/123kjkdp4kz)).
- **The side sheet of a pending account deletion shows the reply already sent and its planned date**: the reply appeared only once the request was resolved, and the date nowhere (AREQ-04, [#123kjkdp4kz](https://app.clickup.com/t/123kjkdp4kz)).
- **The shared `textarea-with-counter` field takes `minRows`**, the rows it shows while empty; without it, it stays at one ([#123kjkdp4kz](https://app.clickup.com/t/123kjkdp4kz)).

### Fixed

- **«Algú s'hi ha avançat» no longer answers every 404**: it said that nothing had been mailed even when the email had gone out and only the write was refused (AREQ-03, [#123kjkdp4kz](https://app.clickup.com/t/123kjkdp4kz)).
- **A dismissed request no longer comes back as pending** when the list could not be read again after the write (AREQ-03, [#123kjkdp4kz](https://app.clickup.com/t/123kjkdp4kz)).
- **A dismissal that fails keeps its reason**: the notice named no cause and the reason had to be written again. The reason written in the side sheet now belongs to the request it was written for, and another request opens with the field empty. What one administrator wrote is never offered to another who signs in in the same tab (AREQ-03, [#123kjkdp4kz](https://app.clickup.com/t/123kjkdp4kz)).
- **A request card fits a 320 px screen**: a long email or message excerpt widened the card past the screen, and the «×» of a message went out of reach with it. The age and the «×» now share the line under the text (AREQ-01, AREQ-08, [#123kjkdp4kz](https://app.clickup.com/t/123kjkdp4kz)).

## [2026-12-05] - Eco PocketBase: the reply to a request is mailed (NOT-07)

### Added

- **The reply an administrator writes on a request reaches the person by email**: in the cooperative's name and with the cooperative's address to answer to, in the language of the request, under a line that says what is being answered. A dismissed account deletion also says where to complain (RGPD art. 12.4). The email carries the administrator's text and nothing the person typed in the form (NOT-07, [#123kjkdrgtu](https://app.clickup.com/t/123kjkdrgtu)).
- **A reply is saved only once the mail server accepts it**: the email goes out before the request is written, and a send that fails leaves the request as it was and tells the panel, so «Resposta enviada» means an email went out. While the mail server is down, no reply can be recorded. The same reply written twice is mailed once, and two administrators answering one request at the same time send one email; while that email is on its way, any other change to the request waits. A refused account deletion needs its reason as a new reply, so the email never shows an earlier acknowledgment as the reason, and a member's deletion or exit is answered at the account's current address (NOT-07, [#123kjkdrgtu](https://app.clickup.com/t/123kjkdrgtu)).
- **A cooperative sends at most 30 of these emails an hour**, so one administrator's account cannot mail any text to any address without limit from the platform's address. The cooperative's name goes into the sender field without commas or angle brackets, which would add a second sender (NOT-07, [#123kjkdrgtu](https://app.clickup.com/t/123kjkdrgtu)).
- **A new planned date on a pending account deletion is mailed as a short notice** when it is written without a reply and falls on another day (NOT-07, AREQ-09, [#123kjkdrgtu](https://app.clickup.com/t/123kjkdrgtu)).

## [2026-12-05] - Eco Admin: the requests inbox (AP-1 1.1)

### Added

- **Sol·licituds, the requests inbox of eco-admin**: the pending requests in two sections, account deletions first and then signups and exits, and the contact messages in batches of 25; the resolved ones, paged; one request in a side sheet over the list. An account deletion always shows its legal deadline, one calendar month from the day it arrived, which turns amber at 14 days and red at 21 (AREQ-01, AREQ-02, [#123kjkdp4ky](https://app.clickup.com/t/123kjkdp4ky)).
- **Dismissing a request, with «Desfés»**: a signup or an exit through a dialog with an optional reason, which can also be recorded as the reply to the person; an account deletion only with a reason, always recorded as the reply. No email goes out yet: the NOT-07 hook that mails a reply does not exist. Nothing is written until the notice closes, and a request someone else resolved first says who did (AREQ-03, [#123kjkdp4ky](https://app.clickup.com/t/123kjkdp4ky)).
- **The side navigation counts the requests that wait for a reply**, and a dot tells when contact messages are pending (AREQ-01, [#123kjkdp4ky](https://app.clickup.com/t/123kjkdp4ky)).

## [2026-12-04] - Eco PocketBase: the collections of the requests inbox and the member allowlist (B-35, B-36)

### Added

- **`tenant_requests`, the collection behind the eco-admin requests inbox**: signup requests and messages from anyone, erasure and membership-termination requests only from the signed-in member. The server writes the status, the link to the member account (which only the cooperative's tenant admins see), and the times a request was resolved and first answered; the API rules keep each of them out of the request body. A contact message dismissed without a reply is deleted 12 months after its dismissal (AQ-12) (B-35, [#123kjkdrgtp](https://app.clickup.com/t/123kjkdrgtp)).
- **`member_allowlist`, the addresses a cooperative invites to register**: only its tenant admins read and write it. One row per address in any case; the server writes when an invitation was revoked, the API cannot write the fields of the registration that used it, and a row linked to an account cannot be deleted (B-36, [#123kjkdrgtq](https://app.clickup.com/t/123kjkdrgtq)).

## [2026-12-02] - Task state in ClickUp, specifications in the repo (META-06)

### Changed

- **ClickUp alone holds which tasks exist, their status, priority, order and blocks**: the three `TASKS.md` lost their status marks, priorities, «Current focus», changelogs and versions, and keep what each task specifies or found, with its ClickUp ID (META-06, [#123kjkdpqjq](https://app.clickup.com/t/123kjkdpqjq)).
- **`yarn tasks:check` compares tasks with tickets**: it fails on a task, a decision or a requirement without a ClickUp ticket, and on any state in a TASKS doc. With ClickUp data, `sync-eco-store-tasks.cjs` also fails on a cited ticket that is in no list, and lists the open tickets no doc names; it no longer compares statuses (META-06, [#123kjkdpqjq](https://app.clickup.com/t/123kjkdpqjq)).
- **The rulings of 2026-11-11 are in eco-admin `REQUIREMENTS.md`** (AQ-03, AQ-08, AQ-10, AQ-12, AQ-21), and each server gap of §5.3 names its ticket (META-06, [#123kjkdpqjq](https://app.clickup.com/t/123kjkdpqjq)).

### Removed

- **`apps/eco-store/BACKLOG.md`**: its rows are ClickUp tickets, and what only it said moved to `apps/eco-store/TASKS.md` (META-06, [#123kjkdpqjq](https://app.clickup.com/t/123kjkdpqjq)).

## [2026-12-02] - Eco Store: the icons of the auth screens are drawn whole (AP-0 0.7d)

### Fixed

- **The icon of the error alert on the eco-store login sat low and was cut at the foot**, and so was every other icon of the login and of the «email sent» screen. Those two routes did not provide `MAT_ICON_DEFAULT_OPTIONS`, so their icons took Material's `material-icons` class, which no stylesheet defines, and inherited a 36px line in a 24px box. The storefront now provides the Material Symbols font set once, in its application config, and the layout route and three auth routes drop their copies (AP-0 0.7d, [#123kjkdrgnn](https://app.clickup.com/t/123kjkdrgnn)).

### Changed

- **The accessibility suite fails on an icon cut by its box and audits a refused sign-in**: every audited screen of eco-store and eco-admin checks that no font icon has a line taller than its box, both apps get «the sign-in screen after a refused password», and the walk with Tab waits for the page to stop scrolling before it reads where focus is (AP-0 0.7d, [#123kjkdrgnn](https://app.clickup.com/t/123kjkdrgnn)).

## [2026-11-29] - Eco Admin: the emailed code of the login (AP-0 0.7, part 3)

### Added

- **A second step in the eco-admin login**: after a right password both administrator roles are asked for the code PocketBase emails them (8 digits, 3 minutes), on the same card and the same route, as design Round 42 froze it. One field takes what is typed or pasted and keeps its digits, so the whole line of the email can be pasted; another code can be asked for 30 seconds after the last one, from a button that stays in the tab order and counts the seconds down; the way back keeps the address. Each answer has its state: a wrong or expired code, too many attempts, no answer, a code that could not be asked for and a login that ran out (AP-0 0.7, [#123kjkdp4kw](https://app.clickup.com/t/123kjkdp4kw)).
- **`loginCodeFormConfig()` and `codeField()`** in `@plastik/auth/config/util`, the form of a login code on the shared Formly types, and the `loginCode` validation message in `@plastik/shared/form/util` (AP-0 0.7, [#123kjkdp4kw](https://app.clickup.com/t/123kjkdp4kw)).
- **The accessibility suite audits the code step and the two ends of a password reset** in eco-store and eco-admin; its PocketBase fixture answers the second step of a login and a reset, and it checks that the code field can be filled by the browser or by a paste (WCAG 3.3.8) (AP-0 0.7, [#123kjkdp4kw](https://app.clickup.com/t/123kjkdp4kw)).

### Changed

- **`users` asks every administrator for a second factor** (B-34): `otp` and `mfa` are on, with `mfa.rule` = `role != 'PARTNER'`, and the email of the code is written in Catalan with no cooperative's name. A member of a cooperative signs in with the password alone, as before. An administrator who signs in on the storefront is told that the account needs a second step the storefront does not have (AP-0 0.7, [#123kjkdp4kw](https://app.clickup.com/t/123kjkdp4kw)).
- **The end of a password reset sits in a box of its type** in eco-store and eco-admin: `success` once the password is changed, and `warning` for a link that no longer works, which was typed as an error. The shared auth screen paints the box with the status binding (`data-status`) and the icon of the type (AP-0 0.7, [#123kjkdp4kw](https://app.clickup.com/t/123kjkdp4kw)).
- **The e2e tests of eco-admin sign in by impersonation**: `signedInAs` asks the local PocketBase, as its superuser, for a session of the test user, since a password alone no longer signs an administrator in. It needs `POCKETBASE_DEV_ADMIN_EMAIL`, the superuser's password and `ECO_ADMIN_<ROLE>_EMAIL` (`apps/eco-admin/README.md`) (AP-0 0.7, [#123kjkdp4kw](https://app.clickup.com/t/123kjkdp4kw)).

### Removed

- **`auth.login.error.secondStep` in eco-admin's language files**: the panel has the second step now. The storefront keeps the key (AP-0 0.7, [#123kjkdp4kw](https://app.clickup.com/t/123kjkdp4kw)).

## [2026-11-29] - One color per state in both eco apps (AP-0 0.6e)

### Added

- **Status pairs of the frozen `Eco Admin DS` §06 as tokens**: `--status-<variant>-bg` and `--status-<variant>-fg` for success, info, warning, error, neutral and inverse in `libs/eco/styles`, which eco-store and eco-admin both load (AP-0 0.6e, [#123kjkdr9b8](https://app.clickup.com/t/123kjkdr9b8)).
- **One place binds a variant to its colors**: the vocabulary `StatusVariant` (`@plastik/core/entities`) and the status binding of `libs/eco/styles`, where `[data-status='<variant>']` gives an element `--status-bg`, `--status-fg` and `--status-edge` (`bg-status-bg text-status-fg border-status-edge`), and `--status-ink` (`text-status-ink`) for a variant shown as text with no fill under it (the text of the surface under `prefers-contrast: more`). A component carries the attribute and names no color (AP-0 0.6e, [#123kjkdr9b8](https://app.clickup.com/t/123kjkdr9b8)).
- **`inverse` type of `plastik-shared-chip`**, the dark neutral of a closed cycle (AP-0 0.6e, [#123kjkdr9b8](https://app.clickup.com/t/123kjkdr9b8)).
- **Three checks on the binding**: the rule `status-token` of `yarn eco-conventions:check`, which also reads `libs/shared` and `libs/core` (their staged files in the pre-commit too) and fails on whatever only the binding may write; a unit test of eco-admin that every type is bound once and to its own pair; and a test of the accessibility suite that every bound variant reads at 4.5:1 or more on its fill and, as text alone, on five surface roles, in light and in dark, with and without `prefers-contrast: more` (AP-0 0.6e, [#123kjkdr9b8](https://app.clickup.com/t/123kjkdr9b8)).

### Changed

- **Every state has one color in eco-store**: the chips, the alerts, the notifications, the status filter of the orders and the step labels of the delivery form take the fill and the text of their variant from the status binding, instead of five recipes of their own, as the canvas draws them (AP-0 0.6e, [#123kjkdr9b8](https://app.clickup.com/t/123kjkdr9b8)).
- **A chip has a colored edge only in `tertiary`**: the other types lose theirs (the 400 step of each palette in light, the 600 in dark), since a pair of §06 is a fill and a text. The border stays, transparent, so no chip changes size. The subtitle of an alert is no longer dimmed to 85 % opacity, which lowered its contrast (AP-0 0.6e, [#123kjkdr9b8](https://app.clickup.com/t/123kjkdr9b8)).
- **The old price of the cart's price notice** is no longer dimmed to 70 % opacity: it read at 4.1:1, under the 4.5:1 of WCAG 1.4.3, and now reads as the rest of the notice (AP-0 0.6e, [#123kjkdr9b8](https://app.clickup.com/t/123kjkdr9b8)).
- **eco-store and eco-admin depend on `core-styles-util-tailwind4` in the Nx graph** (`implicitDependencies`): a change to the Tailwind theme, which names the `status-*` utilities, now rebuilds and retests both (AP-0 0.6e, [#123kjkdr9b8](https://app.clickup.com/t/123kjkdr9b8)).
- **`AlertType` and `NotificationType` are written in lowercase and derive from `StatusVariant`** (`'success'`, no longer `'SUCCESS'`): a state has one spelling in a chip, a banner and a notification, and nothing translates one into the other (AP-0 0.6e, [#123kjkdr9b8](https://app.clickup.com/t/123kjkdr9b8)).
- **The shared components carry their type in `data-status`**: the classes `chip-<type>`, `plastik-alert--<type>`, `type-<type>`, `select-type-<type>` and the form label's `valid-message`, `error-message` and `pending-message` are gone; select one with `[data-status='<type>']` (AP-0 0.6e, [#123kjkdr9b8](https://app.clickup.com/t/123kjkdr9b8)).
- **llecoop binds no variant**: its alerts lose the fill and the color of their type, and the count of its text areas no longer changes color near the limit; both show in the text color around them. The app is discontinued and kept as reference code, so it gets no binding of its own (AP-0 0.6e, [#123kjkdr9b8](https://app.clickup.com/t/123kjkdr9b8)).
- **The states that were still painted by hand take the binding too**: the shipping strip of the delivery step (`info` while an amount is missing, where it took a tint of the error palette, and `success` once shipping is free, where it took one of the brand color), the trial badge of the header (`warning`, and `error` once the trial is over, as the trial banner; it had no fill, since its two color utilities did not exist), the error box of the image cropper and the count of a text area near its limit, shown as text. The divider of the store-window chip takes the text color of the chip, at 30 % (AP-0 0.6e, [#123kjkdr9b8](https://app.clickup.com/t/123kjkdr9b8)).
- **An icon in an element that carries a variant takes the color of its text**: the binding says it once (`--mat-icon-color: currentColor`), and the five shared components that each repeated the rule lose it. The unit test and the accessibility test of the binding check it (AP-0 0.6e, [#123kjkdr9b8](https://app.clickup.com/t/123kjkdr9b8)).

### Fixed

- **The error box of the image cropper** read at 2.2:1 in dark (the 500 step of the error palette on a 10 % tint of itself): on the `error` pair it reads at 7.0:1 or more in both schemes, the mark of its close button included (AP-0 0.6e, [#123kjkdr9b8](https://app.clickup.com/t/123kjkdr9b8)).
- **The count of a text area near its limit** read at 1.8:1 in light for the warning and at 2.2:1 in dark for the error; as the ink of its variant it reads at 5.0:1 or more (AP-0 0.6e, [#123kjkdr9b8](https://app.clickup.com/t/123kjkdr9b8)).
- **The close button of a notification** vanished on the dark fills: the library draws its mark in black at half opacity, 1.0:1 to 1.9:1 there. It is now a mask over the text color of the bar, 5.0:1 or more in both schemes, with a system color under a forced palette and a layer of the text color under the pointer. The accessibility suite checks the mark against the stylesheet of the library, so an upgrade that renames what the rule relies on fails it (AP-0 0.6e, [#123kjkdr9b8](https://app.clickup.com/t/123kjkdr9b8)).

## [2026-11-27] - One order chip per state in both eco apps (AP-0 0.6c, AREF-10)

### Changed

- **eco-store order chips follow the frozen `Eco Admin DS` §06**: new icons, `info` for confirmed and preparing, `primary` for ready, and «A punt» and «Lliurada» instead of «Preparada» and «Rebuda», so a state has one name in both apps (design round 25). Labels are sentence case; the chip still draws them in capitals (AP-0 0.6c, [#123kjkdp4ku](https://app.clickup.com/t/123kjkdp4ku)).

### Fixed

- **An `EXPIRED` order gets a chip** («Caducada», neutral) instead of a blank one, and the orders filter lists it (AP-0 0.6c, [#123kjkdp4ku](https://app.clickup.com/t/123kjkdp4ku)).

## [2026-11-27] - Status chips for every eco state machine (AP-0 0.6c, AREF-10)

### Added

- **Status chip maps in `@plastik/eco/entities`** for cycle, payment, membership, request and allowlist states: label key, icon and colour per state from the frozen `Eco Admin DS` §06, built by `ecoStatusChipMaps` from one config per family. A spec checks the cycle, payment and membership states against `pb_schema.json` (AP-0 0.6c, [#123kjkdp4ku](https://app.clickup.com/t/123kjkdp4ku)).
- **`EcoStoreOrderCycleStatus`**, **`EcoTenantRequestStatus`** and **`EcoMemberAllowlistStatus`**: the first types for `order_cycles`, `tenant_requests` and `member_allowlist` (AP-0 0.6c, [#123kjkdp4ku](https://app.clickup.com/t/123kjkdp4ku)).
- **`info` type of `plastik-shared-chip`**, on the `--info-*` palette, for the DS's blue states (AP-0 0.6c, [#123kjkdp4ku](https://app.clickup.com/t/123kjkdp4ku)).
- **eco-admin translations** (`ca`, `es`): `cycles.status.*`, `payments.status.*`, `members.status.*`, `requests.status.*`, `allowlist.status.*` (AP-0 0.6c, [#123kjkdp4ku](https://app.clickup.com/t/123kjkdp4ku)).

## [2026-11-27] - Eco Admin: application shell (AP-0 0.7, part 2)

### Added

- **eco-admin application shell**, in the new library `@plastik/eco-admin/layout`: the side navigation, the top bar and the main landmark of every signed-in view. From 976 px up the rail is 256 px, or 72 px with icons and tooltips, remembered per user; it loads at its final width and only slides when the user folds or expands it. Below, it stays at 72 px and «menu» opens the navigation as Material's `mat-sidenav` in `over` mode, a modal dialog closed by Escape, the scrim, its close button or a swipe, with the focus back on «menu». «menu» is the rail's header: the mark and the panel's names as one button, with a fold icon at its end, or the mark alone in the folded rail. The top bar carries the title of the view, the shared language and theme menus and the account menu with «Tanca la sessió»; on a phone-sized bar its gaps close so the account menu always fits (AP-0 0.7, [#123kjkdp4kw](https://app.clickup.com/t/123kjkdp4kw)).
- **Platform rail for global administrators**: three entries, a rail that stays dark in both themes, painted with Material roles under `color-scheme: dark`, headed «Eco Platform · Superadmin»; the top bar has no SUPERADMIN chip, and the rail no scope note (AP-0 0.7, [#123kjkdp4kw](https://app.clickup.com/t/123kjkdp4kw)).
- **The two rails as data** in `@plastik/eco-admin/layout-config`: `ECO_ADMIN_TENANT_NAV`, `ECO_ADMIN_PLATFORM_NAV` and `EcoAdminNavigation`, which picks the rail by role and hides Cicles while the tenant has no cycles section (AP-0 0.7, [#123kjkdp4kw](https://app.clickup.com/t/123kjkdp4kw)).
- **eco-admin routes for every section**: `/tauler`, `/sol-licituds`, `/socis`, `/comandes`, `/lliuraments`, `/cicles`, `/productes`, `/categories`, `/botiga` and `/estadistiques` for a tenant administrator, `/cooperatives`, `/catalegs` and `/idiomes` for a global one, each on a provisional view titled with its section. `/` and any unknown path go to the home of the role, a role is sent home from the other's sections, and the session is checked again on every move between sections, so one that expired goes to the login with its `returnUrl` (AP-0 0.7, [#123kjkdp4kw](https://app.clickup.com/t/123kjkdp4kw)).
- **`SwipeToCloseDirective`** (`plastikSwipeToClose`) in the new library `@plastik/shared/util/swipe-to-close`: a swipe to the left closes a panel that slides in from the left, such as a `mat-sidenav` in `over` mode, which Material closes on Escape and on its backdrop only. The panel follows the finger, closes past `swipeCloseThreshold` (80 px by default) and slides back otherwise; a vertical drag stays a scroll. The slide back is a Web Animation, so `mat-drawer` never takes it for the end of its own animation. eco-admin's drawer uses it; eco-store's mobile sidenav is the same case and does not yet (AP-0 0.7, [#123kjkdp4kw](https://app.clickup.com/t/123kjkdp4kw)).
- **`ECO_ADMIN_APP_NAME` and `ECO_ADMIN_PLATFORM_NAME`** in `@plastik/eco-admin/entities`, in place of its placeholder: the page title, the auth screens and the rail read the app's names from one place (AP-0 0.7, [#123kjkdp4kw](https://app.clickup.com/t/123kjkdp4kw)).
- **eco-admin translations** (`ca`, `es`): `shell.nav.*`, `shell.topBar.*`, `shell.account.*` and `shared.translation.selectLanguage` (AP-0 0.7, [#123kjkdp4kw](https://app.clickup.com/t/123kjkdp4kw)).

### Fixed

- **eco-admin section routes written out** in `app.routes.ts` instead of built from the rails, which `tools/feature-map.cjs` could not read (CI `feature-map:check`). A route spec checks they match the rails, and the map now gives each section the one role its guard lets in (AP-0 0.7, [#123kjkdp4kw](https://app.clickup.com/t/123kjkdp4kw)).
- **eco-admin shell buttons named after what they show** (WCAG 2.5.3, found by the eco a11y suite): the account button's name starts with the user's initials, and the navigation header keeps the space between «El Llevat» and «Eco Admin» that Angular stripped. The suite's sign-in check now expects `/tauler` (AP-0 0.7, [#123kjkdp4kw](https://app.clickup.com/t/123kjkdp4kw)).

### Changed

- **eco-admin provisional view**: it renders inside the shell, headed with the section's name, and loses its sign-out button to the account menu (AP-0 0.7, [#123kjkdp4kw](https://app.clickup.com/t/123kjkdp4kw)).
- **eco-admin Material Symbols subset** (`index.html`): it lists the icons of the shell, which otherwise rendered as their names (AP-0 0.7, [#123kjkdp4kw](https://app.clickup.com/t/123kjkdp4kw)).
- **eco-admin paints only with Material roles**: `--eco-admin-page-background` and `--eco-admin-on-surface-muted`, the last two fixed colours of `_base.scss`, are gone. The page is `surface-container-low` in light, as before, and `surface-container-lowest` in dark (#151812, one step lighter than #11140e; the pre-paint script of `index.html` follows). Muted text and the leading icon of every eco field are `on-surface-variant`, which closes the point about that variable left open in [#123kjkdqcee](https://app.clickup.com/t/123kjkdqcee) (AP-0 0.7, [#123kjkdp4kw](https://app.clickup.com/t/123kjkdp4kw)).
- **eco-admin REQUIREMENTS v0.4.52 and TASKS v0.1.156**: the shell is the admin's own library, not `core/cms-layout`; row 0.7 records part 2, its departures and what waits (AP-0 0.7, [#123kjkdp4kw](https://app.clickup.com/t/123kjkdp4kw)).

## [2026-11-27] - Claude Code sessions get the Nx env and a sandbox exclusion list (META-33)

### Changed

- **`.claude/settings.json` sets `NX_WORKSPACE_ROOT_PATH=""` and `NX_DEFAULT_OUTPUT_STYLE=static` for every session.** Sessions inherited the main checkout's path in `NX_WORKSPACE_ROOT_PATH`, so Nx in a worktree read the main checkout's branch, graph and cache until the variable was unset by hand; an empty value makes Nx use the working directory. Static output prints a failed task's log instead of hiding it (META-33, ([#123kjkdr15q](https://app.clickup.com/t/123kjkdr15q))).
- **`sandbox.excludedCommands` runs `gh`, `git fetch`, `git pull`, `git push`, `git ls-remote`, `git worktree` and the Angular builds (`yarn nx run *:build*`, `yarn nx build *`, `yarn *:build*`) outside the sandbox.** Inside it `gh` and SSH git fail on the keychain, `git worktree` cannot write `.git/worktrees`, and the builds fail with no error. The commands still go through the permission prompts. A call is excluded only when every command in it matches, and one with `cd`, a redirect to a file or a heredoc stays sandboxed, so a push redirected to a log still needs the sandbox off. `.claude/CLAUDE.md` ("Session settings") says so (META-33, ([#123kjkdr15q](https://app.clickup.com/t/123kjkdr15q))).

## [2026-11-27] - plastikaweb loses its broken accessibility script (META-41)

### Removed

- **`yarn plastikaweb:a11y`, `plastikaweb:a11y:run` and `preplastikaweb:a11y`.** They ran Pa11y with `apps/plastikaweb/.pa11yci.json`, which does not exist, so the script built the app and then failed before checking anything; no hook or CI job ran it. plastikaweb has no accessibility check now; `plastikaweb:http-server`, which serves its production build, stays. Root `CLAUDE.md` names `nasa-images:a11y` as the only Pa11y script left (META-41, ([#123kjkdr4vz](https://app.clickup.com/t/123kjkdr4vz))).

## [2026-11-27] - The Claude Code guard checks pipes, commit messages and the PocketBase stop (META-32)

### Changed

- **`.claude/hooks/guard.sh` blocks `git commit` and `git push` piped into another command.** The pipe returns the last command's exit code, so a hook that failed read as success. A command that reads `PIPESTATUS` (bash), `pipestatus` (zsh) or sets `pipefail` still passes (META-32, ([#123kjkdr15p](https://app.clickup.com/t/123kjkdr15p))).
- **A commit message commitlint rejects is blocked before the pre-commit runs**, not after it: `.claude/hooks/commit-msg-check.mjs` reads the message from an existing `-F` file, a heredoc that writes it or feeds `-F -`, or the `-m` values, and runs commitlint on it (2 to 3 s). `git commit -F` from a relative path or from `$TMPDIR`, which is another folder in the unsandboxed shell where commits run, is blocked (META-32, ([#123kjkdr15p](https://app.clickup.com/t/123kjkdr15p))).
- **The guard reads command words, not text.** Heredoc bodies and quoted strings no longer trip it, so a `grep` pattern or a commit message that names a hook flag or PocketBase passes; `bash -c` and `eval`, whose quoted text runs, are still read whole. It now asks before `eco-store:pocketbase:stop`, and before a `kill` or a copy of `pb_data` anywhere in the command, a loop body included (META-32, ([#123kjkdr15p](https://app.clickup.com/t/123kjkdr15p))).
- **`yarn guard:test` runs 46 cases in CI** (the Lint Affected step); 18 of them fail on the previous guard. Replayed against the 6,854 Bash commands of the last 12 sessions, the guard changes 98 decisions: pipes and `$TMPDIR` messages now blocked, one 104-character header that commitlint had rejected after the pre-commit, and greps that no longer ask. A plain command costs about 55 ms in the guard instead of 40 (META-32, ([#123kjkdr15p](https://app.clickup.com/t/123kjkdr15p))).

## [2026-11-27] - The eco-admin dev server picks up changed SCSS partials (META-36)

### Changed

- **`yarn eco-admin:serve` runs a SCSS watcher next to the dev server.** The dev server rebuilt the global stylesheet only when `apps/eco-admin/src/styles/styles.scss` itself changed: an edit to a partial, the app's `_base.scss` or one from a library such as `_eco_auth_card.scss`, never reached the served `styles.css` (30 s, measured). `eco-admin:watch-scss` touches the entry when a partial changes, in the app or in the style include paths (`libs/eco/styles/src`, `libs/core/styles/util/{material,tailwind4}/src`, the hot-toast styles); the change now arrives in 4 to 6 s. The Nx target is `eco-admin:serve:app`, and `nx run eco-admin:serve`, which the e2e uses, starts the server alone (META-36, ([#123kjkdr15v](https://app.clickup.com/t/123kjkdr15v))).

## [2026-11-27] - The product chips are one list item each (A11Y-029)

### Fixed

- **The chips on the product page (ECO, NOVETAT, OFERTA) nested two list items:** the static `role="listitem"` filled the chip's `role` input and also stayed on its host element, so the chip's inner span was a list item inside another list item, not inside the list (WCAG 1.3.1, axe `aria-required-parent`). The product page now binds `[role]`, so only the span is a list item. The eco a11y suite no longer lists the chips as a known violation, and passes 33 of 33 ([#123kjkdr4vx](https://app.clickup.com/t/123kjkdr4vx)).

## [2026-11-25] - The terms note under the sign-in forms is readable (A11Y-027)

### Fixed

- **The note «En continuar, acceptes els nostres Termes i Política de Privadesa» under the sign-in and recovery forms drops its `opacity-70`:** 3.79:1 before in light and 4.46:1 in dark, 8.46:1 and 6.81:1 now (WCAG 1.4.3). The owner-name footer of the same shared auth card had the same opacity and loses it too. The eco a11y suite no longer lists the note as a known violation, and passes 33 of 33 ([#123kjkdr4vv](https://app.clickup.com/t/123kjkdr4vv)).

## [2026-11-25] - Dark mode follows the system everywhere in the eco apps (A11Y-026)

### Fixed

- **Tailwind's `dark:` now applies when the OS is in dark mode and no theme is chosen, not only with the dark theme picked in the toggle.** With the default «system» theme, every `dark:` shade in eco-store and eco-admin (about 50 uses, from the store chips to the login screens) stayed light while the Material roles around it turned dark. In dark mode the cart summary's category label rises from 1.22:1 to about 6.3:1 and the «kg» unit of the quantity selector from 1.17:1 to 8.48:1 (WCAG 1.4.3) ([#123kjkdr4vu](https://app.clickup.com/t/123kjkdr4vu)).
- **The avatar initials use Material's primary-container roles instead of fixed shades:** 1.36:1 before in dark mode, 6.68:1 now, and 13.25:1 in light. The eco a11y suite no longer lists the three nodes as known violations, and passes 33 of 33 ([#123kjkdr4vu](https://app.clickup.com/t/123kjkdr4vu)).

## [2026-11-25] - The eco-store build no longer asks the hosted PocketBase anything (TECH-18)

### Fixed

- **The production build of eco-store made 7 requests to the production PocketBase, for a tenant named `localhost`, and timed out prerendering an auth route whenever PocketBase answered slowly** (`ci.yml` on 2026-11-23, `eco-a11y.yml` on 2026-11-24). At build time, on the server with no request, the tenant store no longer looks the tenant up and the product list asks for nothing; the browser loads both as before. Measured locally: 0 requests instead of 7, and the five prerendered pages come out with the same HTML ([#123kjkdr4w5](https://app.clickup.com/t/123kjkdr4w5)).

## [2026-11-24] - eco-admin's end-to-end suite moves from Cypress to Playwright (META-40)

### Changed

- **`apps/eco-admin-e2e` runs on Playwright, and no eco app uses Cypress any more.** `yarn eco-admin:e2e` starts `eco-admin:serve` on port 4204 and runs the suite in the system Chrome; `yarn eco-admin:e2e:local` opens Playwright's UI mode. The target is not cached, since the suite will read and write the local PocketBase ([#123kjkdr20r](https://app.clickup.com/t/123kjkdr20r)).
- **`cy.loginAs(role)` became the `signedInAs` option (`test.use({ signedInAs: 'TENANT_ADMIN' })`).** It still signs in only to `http://127.0.0.1:8090`; the credentials move from `CYPRESS_ECO_ADMIN_<ROLE>_*` to `ECO_ADMIN_<ROLE>_EMAIL` and `_PASSWORD`, read from the shell or from `apps/eco-admin-e2e/.env`, which git ignores. The sign-in request goes through Node's `fetch`, so Playwright's trace and report never hold them ([#123kjkdr20r](https://app.clickup.com/t/123kjkdr20r)).

### Fixed

- **The suite's only spec looked for the login fields by ids the Material rebuild of AP-0 0.7b removed**, so it had failed since then without anyone noticing: no hook or CI job runs it. It now finds them by their accessible names, and passes ([#123kjkdr20r](https://app.clickup.com/t/123kjkdr20r)).

## [2026-11-24] - The Playwright suite replaces Pa11y in eco-store and eco-admin (META-40)

### Changed

- **The pre-push runs the eco a11y suite (`eco-a11y-e2e`) whenever Nx finds it affected, instead of Pa11y on eco-store changes only.** It now covers eco-admin too, and every lib either app uses; it reuses the production builds the hook just made and is cached when nothing changed. `.github/workflows/eco-a11y.yml` runs it after each CI run on `develop`, in place of `eco-store-pa11y.yml` and `eco-admin-pa11y.yml`, and uploads the HTML report when it fails ([#123kjkdr20r](https://app.clickup.com/t/123kjkdr20r)).

### Removed

- **Pa11y from eco-store and eco-admin:** both `.pa11yci.json`, both workflows and the `eco-store:a11y*`, `eco-admin:a11y*` and `*:http-server` scripts. nasa-images, llecoop and plastikaweb keep Pa11y ([#123kjkdr20r](https://app.clickup.com/t/123kjkdr20r)).
- **`apps/eco-store-e2e`**, the Cypress project that held only the generator's spec, and its `eco-store:e2e` scripts. eco-admin keeps its Cypress project, which its REQUIREMENTS ask for ([#123kjkdr20r](https://app.clickup.com/t/123kjkdr20r)).

## [2026-11-24] - eco-store and eco-admin screens audited in the state users see them (META-40)

### Added

- **`apps/eco-a11y-e2e`: a Playwright suite that audits 11 screens of eco-store and eco-admin with axe and every WCAG 2.2 AA rule, at 320 px light, 320 px dark and 1280 px (33 tests, about two minutes).** It reaches what Pa11y cannot: a loaded product page, a cart with a product, the delivery step and the profile signed in, eco-admin signed in, and the PWA install sheet. PocketBase is answered from fixtures, so it needs no PocketBase. It also checks 2.4.11 with a walk with Tab, 3.3.8 on both sign-in screens, 1.3.5 on the profile and 3.3.7 on the delivery step. Run it with `yarn eco-a11y:e2e`; it runs next to Pa11y, and no hook or CI job runs it yet ([#123kjkdr20r](https://app.clickup.com/t/123kjkdr20r)).
- **Its first run found what Pa11y let through**, now listed in the specs as known violations, each limited to its nodes: in dark mode, text on a fixed palette shade at 1.2 to 1.4:1 (cart category, the «kg» unit, the avatar initials); the terms note at 3.8:1; the desktop header buttons and the rating link, whose names leave out their visible text (2.5.3); and the product chips, list items with no list (1.3.1) ([#123kjkdr20r](https://app.clickup.com/t/123kjkdr20r)).

## [2026-11-24] - The browser can fill in the profile name and phone (A11Y-025)

### Fixed

- **The eco-store profile form marks the user's name `autocomplete="name"` and phone `autocomplete="tel"`, where both had `off`.** Browsers and assistive tools can now recognise and fill in the two fields (WCAG 1.3.5). The name's minimum drops from 8 characters to 2, as in the address form's recipient name: «Ana Gil» (7) was rejected before and is accepted now. The new specs fail on the old configuration and pass on the new one ([#123kjkdr261](https://app.clickup.com/t/123kjkdr261)).

## [2026-11-24] - The avatar cropper works without dragging, and its controls have names (A11Y-016, A11Y-024)

### Fixed

- **Four buttons (left, up, down, right) move the image under the avatar crop area: the single-pointer alternative to dragging that WCAG 2.5.7 asks for.** Before, only a drag or the arrow keys on the crop frame moved it. Each press moves the image a twentieth of its zoomed size and stops where its edge meets the crop area's edge, so the crop never has an empty side; the button then turns `aria-disabled` and keeps focus. Measured in Chrome with a 600 × 400 test image at 1280 px: 5 presses bring the image's left edge onto the crop area's (53 px), and the cropper's output starts with the image's red left band; at zoom 2 the up and down buttons open and stop on the image's bottom and top edges. Same at 360 px ([#123kjkdr25x](https://app.clickup.com/t/123kjkdr25x)).
- **A dragged image follows the pointer and keeps its place when zoomed.** The transform is now in pixels and bound both ways, as ngx-image-cropper asks for with `allowMoveImage`: a 30 px drag moved the image 95.6 px before (the library adds pixels to a `%` offset) and 30 px after, and zooming no longer recentres a dragged image ([#123kjkdr25x](https://app.clickup.com/t/123kjkdr25x)).
- **Every icon-only control of the cropper has a name and a matching tooltip** (zoom out, zoom in, the four pan buttons, closing an error), and so do the zoom slider and the pan group, in ca, es and en (WCAG 4.1.2). The zoom buttons stop at the slider's range, 1 to 4 in steps of 0.1; before, they went below 1. The avatar button's hard-coded Catalan name «Canviar foto de perfil» left out the text it shows on hover; its name now starts with that text in each language («Puja una imatge per al teu perfil», WCAG 2.5.3), and the text also shows on keyboard focus. axe on the crop step: 0 violations ([#123kjkdgyjf](https://app.clickup.com/t/123kjkdgyjf)).

## [2026-11-24] - A focused control no longer hides under the fixed header or the mobile bar (A11Y-023)

### Fixed

- **The eco-store shell's scroller (`mat-sidenav-content`) gets `scroll-pt-28` and, below `md`, `scroll-pb-24`: the same room `main` (`mt-28`) and the footer (`mb-24`) already leave for the fixed header and the bottom bar.** The page scrolls there, not in the document, so the `scroll-padding-top: 120px` on `html` protected nothing; it is gone (the auth pages that scroll the document have no fixed bar). Before, a control focused with Tab 8 px under the scroller's top edge stayed entirely behind the header (1280 px), and one 60 px above the bottom edge behind the bar (640 and 320 px), because Chrome does not scroll a control it thinks is visible (WCAG 2.4.11). After, Chrome scrolls both clear in every case, at 1280, 640 and 320 px ([#123kjkdr25w](https://app.clickup.com/t/123kjkdr25w)).

## [2026-11-24] - The closed-store chip keeps its icon readable in dark mode (A11Y-022)

### Fixed

- **The icon of `plastik-shared-chip` takes the chip's text colour, and the `tertiary` type uses Material roles (`bg-sys-tertiary-container`, `text-sys-on-tertiary-container`).** The icon's own `light-dark()` colour follows `color-scheme`, which the default «system» theme takes from the OS, while the chip's `dark:` classes need the `.dark` class. With the OS in dark mode the closed-store chip kept its light background and its icon turned light: 1.12:1, the Pa11y failure that blocked eco-store pushes in the evening (macOS switches to dark at night, when the store is closed). Pa11y on `/botiga` in dark mode, store closed: 2 failures out of 2 before, 0 out of 2 after; light mode 0 out of 2. Contrast now 13.2:1 in light mode and 6.92:1 in dark ([#123kjkdr15y](https://app.clickup.com/t/123kjkdr15y)).

## [2026-11-24] - Pa11y checks WCAG 2.2 target size in eco-store and eco-admin (META-39)

### Changed

- **The `.pa11yci.json` of eco-store and eco-admin check every page a second time, as `<url>#axe`, with axe and its one WCAG 2.2 rule, `target-size` (2.5.8).** Pa11y passes `"rules": ["target-size"]` through to axe: on a test page with two 10 px buttons axe reports both with the rule and none without it. HTML_CodeSniffer, the runner the pages kept, throws on that option («not a valid WCAG 2.1 rule»), so each runner gets its own entry, and the `#axe` fragment keeps pa11y-ci from filing both results under one URL. Measured on develop's production builds at 320 px: no `target-size` failure in either app, and HTML_CodeSniffer still at 0. The rest of axe found what HTML_CodeSniffer does not: `color-contrast` in both apps, and in eco-store `aria-dialog-name`, `aria-hidden-focus` and `aria-required-children`, most of them on the PWA install sheet that opens in a fresh browser. The axe entries ignore those four rules until their tasks are fixed, so the eco-store pre-push, the only a11y gate, passes: 14 of 14 pages twice, in 25 s instead of about 12 (META-39, ([#123kjkdr177](https://app.clickup.com/t/123kjkdr177))).

## [2026-11-24] - Long runs survive: SSH keepalive, no idle sleep, one Nx cache for tests (META-35)

### Changed

- **Git's SSH connections get keepalives.** `tools/scripts/worktree-setup.cjs` sets the shared `core.sshCommand` to `ssh -o ServerAliveInterval=30 -o ServerAliveCountMax=6`, unless it already holds another command, so pushes no longer need `GIT_SSH_COMMAND`. Git opens the connection before the pre-push and sends the pack after it, and a long pre-push outlasted an idle connection (exit 141 after "All checks passed"). Measured against GitHub: a push connection left idle for 15 minutes was closed by GitHub without keepalives (exit 255) and ended normally with them (exit 0) (META-35, ([#123kjkdr15u](https://app.clickup.com/t/123kjkdr15u))).
- **A `SessionStart` hook runs `caffeinate -i -w <session pid>` on macOS**, so idle sleep (about 30 minutes) no longer pauses a long hook, push or test run that a session started. Checked with headless sessions: a `caffeinate` bound to the session's process ran while it lived and was gone once it ended (META-35, ([#123kjkdr15u](https://app.clickup.com/t/123kjkdr15u))).
- **`.husky/pre-push` no longer passes `--cache` to the affected tests.** Nx caches `test` on its own: a second run read from the cache with or without the flag, so a second push without changes already ran no test. The flag only reached vitest as an argument and gave the pre-push cache entries of its own, which a `yarn nx test` run by hand never reused. `affected:lint` keeps its `--cache`, which ESLint uses for its own per-project cache (META-35, ([#123kjkdr15u](https://app.clickup.com/t/123kjkdr15u))).

## [2026-11-24] - A new worktree runs the setup with node (META-34)

### Fixed

- **A new worktree runs `node tools/scripts/worktree-setup.cjs --branch <type>/<task-id>-<words>`, not `yarn worktree:setup`.** Yarn runs no script in a checkout that has not been installed, and installing is part of what the script does: in a fresh worktree `yarn worktree:setup` stopped with «Couldn't find the node_modules state file» before reaching it. AGENTS.md, the root CLAUDE.md and the script's usage line now give the `node` command, and `yarn worktree-setup:test` checks the two docs. Found by the first run on this repository: a fresh worktree off develop was ready in 67 s with that one command (`yarn install` included), its first non-Markdown commit went through develop's hooks in 12 s (the pre-commit started and stopped its own PocketBase), and a line added only to that worktree's `.husky/pre-commit` stopped its commit (META-34, ([#123kjkdr15t](https://app.clickup.com/t/123kjkdr15t))).

## [2026-11-24] - Every checkout runs its own git hooks; a worktree is ready in one command (META-34)

### Added

- **`yarn worktree:setup` (`tools/scripts/worktree-setup.cjs`): every checkout runs its own `.husky` hooks.** Husky's `core.hooksPath`, a setting all worktrees share, named the main checkout's `.husky/_`, so a worktree committed and pushed through the main checkout's hooks, whatever its own branch held. The script writes a dispatcher into the shared git folder (`.git/husky-dispatch`) and points `core.hooksPath` at it. Git runs each hook from the top of the checkout that triggers it, and the dispatcher runs that checkout's `.husky/<hook>` the way husky's runner does (`node_modules/.bin` on the PATH, `sh -e`, `HUSKY=0`, husky's failure messages). A checkout without a `.husky` folder cannot commit, merge or push, and says why. The ticket asked for a relative `core.hooksPath` instead; `.husky/_` is ignored and no worktree has one, so git would have run no hook there and said nothing. In a linked worktree the same command links `apps/eco-store/.env` and the PocketBase binary, `pb_data` and `pb_migrations` from the main checkout, renames the branch with `--branch` (checked against `branchNameLint.json`; it will not finish on a `worktree-*` branch, the name `EnterWorktree` gives) and runs `yarn install --immutable` when `node_modules` is missing. `yarn husky-install`, and with it `yarn install:local`, runs it for the hooks only (META-34, ([#123kjkdr15t](https://app.clickup.com/t/123kjkdr15t))).
- **`yarn worktree-setup:test`** (`tools/scripts/test-worktree-setup.mjs`), in CI's Lint Affected step: 22 cases on throwaway repositories with a main checkout on husky's absolute path, a worktree whose hooks differ from it and one without `.husky`, through real `git commit` and `git push`. The first case reproduces the old behaviour: the worktree's commit runs the main checkout's hooks. All 14 planted mutations fail it; a fifteenth survived because it changed a check of banned branch names that could never fire, which is now removed (META-34, ([#123kjkdr15t](https://app.clickup.com/t/123kjkdr15t))).

## [2026-11-24] - `task-audit` skill: review of a finished branch before its PR (META-23)

### Added

- **The `task-audit` skill (`.agents/skills/task-audit`, linked from `.claude/skills`) and its read-only `audit-lens` agent (`.claude/agents/audit-lens.md`, Sonnet, medium effort).** Ported from NewWebSite with three lenses instead of eight: code (forms on Formly and Material, shared code before new, signals, layering), accessibility (WCAG 2.2 AA beyond the lint and Pa11y) and PocketBase and tenants (API rules, tenant isolation, hooks). For branches with 10 or more code files: the repo's checks run first and their output reaches the lenses as facts, then the main thread re-verifies the findings and gives one report to triage before any fix (META-23, ([#123kjkdqv3e](https://app.clickup.com/t/123kjkdqv3e))).
- **Measured on the PR #1558 branch** (70 files), replayed headless: of the five issues fixed after that merge it reported three (the hand-written inputs, the native buttons, the reactive form instead of Formly), folded the fourth (the screen's own stylesheet) into their fixes, and lost the fifth (`autocomplete="username"` on an email field) in its own triage, which now keeps a finding that applies a lens rule. It also flagged the raw hex that META-15 later marked, and the three of its other findings checked by hand hold. 3.05 USD (2.55 Opus, 0.50 Sonnet), about 5 minutes. The lenses state rules the repo learned from that PR, so this shows they apply them, not that they find what nobody knew (META-23, ([#123kjkdqv3e](https://app.clickup.com/t/123kjkdqv3e))).

## [2026-11-24] - Form-field eval (META-22)

### Added

- **`tools/evals/form-field/`: an eval of the form rules.** `run.mjs` asks headless Claude Code, in five throwaway worktrees that load only the project settings and no MCP server, for a delivery-method filter on the eco-store orders list; `grade.mjs` grades what each run leaves with a script: the field in the Formly config, no hand-written control, translated labels in `ca`, `es` and `en`, `i18n:validate` and the orders tests. On develop (`67767793`, Sonnet) 5 of 5 runs passed, for 2.59 USD. The README says what that leaves unproven: the status filter next to the new field can be copied, so the case cannot fail; the second batch after an edit to the rules was not run (META-22, ([#123kjkdqv3d](https://app.clickup.com/t/123kjkdqv3d))).

## [2026-11-24] - Commit-msg check for the ClickUp ID, the task ID and the CHANGELOG bullet (META-22)

### Added

- **`.husky/commit-msg` runs `tools/scripts/check-commit-refs.cjs` after commitlint**, for three rules commitlint cannot see: the branch's ClickUp ID in the header; a task ID in the header of a commit that stages eco code (a family of `tools/scripts/task-homes.json`, or an eco-admin row such as `AP-0 0.7`); and, for a `feat`, `fix` or `perf` with code, a CHANGELOG.md bullet added on the branch that names the ClickUp task, which later commits of the branch reuse. Replayed over develop's last 150 PRs, it would have refused 2 of the 98 commits since 2026-11-01 and 46 of the 163 before. A worktree runs it only once the main checkout has develop's hooks (META-22, ([#123kjkdqv3d](https://app.clickup.com/t/123kjkdqv3d))).
- **`yarn commit-refs:test`** (`tools/scripts/test-commit-refs.mjs`), in CI's Lint Affected step: 53 checks on throwaway git repositories, four of them through `git commit` itself (`-a`, two commits that name their paths, `--amend`). All 13 planted mutations fail it (META-22, ([#123kjkdqv3d](https://app.clickup.com/t/123kjkdqv3d))).

## [2026-11-24] - Shorter CLAUDE.md files (META-38)

### Changed

- **Root `CLAUDE.md`, loaded on every call: 30,821 → 16,068 bytes.** The full ESLint rule list moved to `documentation/code-style.md` "Lint rules", and the root keeps what to know before writing code. The inferred `lint` and `test` targets and the generator defaults moved to `documentation/nx-architecture.md`. Command lists that `package.json` and AGENTS.md already hold shrank to the commands agents get wrong. Tables became lists. The sections that repeated `.claude/CLAUDE.md` or another section are gone, and the Design Context moved to `apps/eco-store/CLAUDE.md` (META-38, ([#123kjkdr15x](https://app.clickup.com/t/123kjkdr15x))).
- **`apps/eco-store/CLAUDE.md`: 26,868 → 18,989 bytes.** The library tree and the stale route map gave way to `yarn nx show projects` and `tools/feature-map.json`, and the hook table to `POCKETBASE.md`, which now lists all seven hooks with their task IDs. The schema-label rules and the pre-commit export point to AGENTS.md. The typography table points to the eco tokens, and the duplicated gotcha is gone. The task-doc commit rules no longer contradict the pre-commit, which rejects task docs committed with code (META-38, ([#123kjkdr15x](https://app.clickup.com/t/123kjkdr15x))).

### Fixed

- **Root `CLAUDE.md` module boundaries:** `scope:core` and `scope:shared` may also import any `type:util` or `type:entity` library, as `eslint.config.mjs` says. `.mcp.json` holds the pocketbase and playwright servers, not Nx's. **eco-store gotcha 2:** `yarn eco-store:local` first stops every PocketBase and whatever holds port 4200 (META-38, ([#123kjkdr15x](https://app.clickup.com/t/123kjkdr15x))).

## [2026-11-24] - `pb:sync` no longer defaults to staging (META-37)

### Changed

- **`yarn eco-store:pb:sync` refuses to run without `POCKETBASE_ENV`.** It used to overwrite the staging schema when the variable was missing. Now only `development` (the local PocketBase) and `staging` are accepted; anything else, or nothing, exits with code 2 and names both, before any network call. The variable is read before `apps/eco-store/.env`, so a value in that file cannot choose the target (META-37, ([#123kjkdr15w](https://app.clickup.com/t/123kjkdr15w))).
- **`pocketbase-schema.yml` sets `POCKETBASE_ENV: staging` on its sync step**, which relied on the old default. Root `CLAUDE.md` and `apps/eco-store/POCKETBASE.md` show the variable in the command (META-37, ([#123kjkdr15w](https://app.clickup.com/t/123kjkdr15w))).

### Added

- **`yarn pb-sync:test`** (`tools/scripts/test-pb-sync-env.mjs`), in CI's Lint Affected step: nine checks on a copy of the script that has no environment files, so even a broken gate cannot reach a server. It covers the refused values, a value set only in `.env`, the two accepted targets, and the two callers (the deploy workflow and `populate-pocketbase.js`). All seven planted mutations fail it (META-37, ([#123kjkdr15w](https://app.clickup.com/t/123kjkdr15w))).

## [2026-11-24] - Target WCAG 2.2 AA in every app (META-21)

### Changed

- **The accessibility target is WCAG 2.2 AA in every app, not 2.1 AA** (owner's decision): root `CLAUDE.md`, `documentation/accessibility.md`, `GEMINI.md`, `apps/eco-store/CLAUDE.md` and the eco-admin design brief (0.2.48, which already applied 2.5.8). The docs also say what the tools miss: Pa11y's `WCAG2AA` means 2.1 AA at most, and axe-core's only 2.2 rule is `target-size`, so the other criteria 2.2 adds are checked by hand. eco-store's published statement stays 2.1 AA until an audit (META-21, ([#123kjkdqv3b](https://app.clickup.com/t/123kjkdqv3b))).

## [2026-11-24] - Fix what the Claude docs got wrong (META-21)

### Fixed

- **`apps/eco-store/CLAUDE.md` said `orders.createRule` pins the tenant.** It does not: only `carts.createRule` has `tenant = @request.auth.tenant`, so a member can still create an order for another tenant until SEC-09 lands. It also no longer calls eco-admin «not yet built» (META-21, ([#123kjkdqv3b](https://app.clickup.com/t/123kjkdqv3b))).
- **Root `CLAUDE.md`:** plastikaweb is Angular, not Astro, and has no `plastikaweb:preview`; `yarn eco-store:pb:sync` pushes to staging unless `POCKETBASE_ENV=development`; the CI/CD section now lists every workflow, says `ci.yml` also runs on pull requests and that Nx Cloud is often out of credits; Tech Stack points to `package.json` instead of listing stale versions; the commit skill's name is spelled right and a stray `[text](CLAUDE.md)` is gone. Cypress gets one line: no hook or CI runs it and it is no acceptance check (META-21, ([#123kjkdqv3b](https://app.clickup.com/t/123kjkdqv3b))).
- **`commitizen-git-flow`** no longer tells agents to `git add . && git commit --amend` after a failed hook (that rewrites the previous commit) or to suggest `--no-verify`. It states the 500-character body limit, where the CHANGELOG and task docs go, the real CHANGELOG format, and the `eco-admin` scope (META-21, ([#123kjkdqv3b](https://app.clickup.com/t/123kjkdqv3b))).
- **`apps/eco-store/POCKETBASE.md`** links the real `single_default_address.pb.js` hook (META-21, ([#123kjkdqv3b](https://app.clickup.com/t/123kjkdqv3b))).

### Added

- **`.claude/CLAUDE.md` lists nine more places where a generic skill disagrees with this repo:** `private` fields, rxjs, `ng generate` and `yarn eco-lib`, the Vitest setup, Tailwind palette colours, injection tokens, i18n libraries, fonts and the WCAG version. The empty `<claude-mem-context>` block is gone (META-21, ([#123kjkdqv3b](https://app.clickup.com/t/123kjkdqv3b))).
- **`apps/eco-store/SSR.md`:** asset responses carry the same security headers as the worker's, through the `_headers` file, so check with `wrangler dev` on a `build-cf` artifact (META-21, ([#123kjkdqv3b](https://app.clickup.com/t/123kjkdqv3b))).

## [2026-11-24] - Reproduce a failing eco page in the browser (META-20)

### Added

- **The `eco-page-check` skill (`.claude/skills/eco-page-check`).** From «the X page fails» to the failure in a browser. It finds the page with `yarn feature-map:find`. It asks the user before it touches the local PocketBase, and never stops one it did not start. It serves the checkout, on another port when the usual one belongs to someone else. It signs in through the page's form as a throwaway user, meets the page's `needs`, and reads the snapshot, the console, the network calls and a screenshot. Then it deletes the user. It also records what the first run taught: an error Angular catches goes to `ErrorHandlerService`'s notification, not to the console (META-20, ([#123kjkdqv3a](https://app.clickup.com/t/123kjkdqv3a))).
- **A `playwright` server in `.mcp.json`:** `@playwright/mcp@0.0.84` through `npx`, so `yarn.lock` is untouched. It runs a headless Chrome whose profile lives in memory, so it never touches the user's own Chrome or its sessions. Screenshots go to `.playwright-mcp/`, which git ignores (META-20, ([#123kjkdqv3a](https://app.clickup.com/t/123kjkdqv3a))).
- **`tools/scripts/eco-test-user.cjs`:** `create` makes a verified, `ACTIVE` user of El Llevat (`--role` for eco-admin). `delete` removes its carts and orders, which would block the delete, and then the user. It signs in as the local superuser from `apps/eco-store/.env` without printing those credentials. It talks only to `127.0.0.1`, and deletes only `page-check-` users. **`yarn eco-test-user:test`**, in CI, runs it against a fake PocketBase: each of 8 deliberate bugs fails it (META-20, ([#123kjkdqv3a](https://app.clickup.com/t/123kjkdqv3a))).
- **`yarn feature-map:find <words>`:** the pages whose app, path, title, component, project or file contain every word, with their full URL, from the routes as they are now (META-20, ([#123kjkdqv3a](https://app.clickup.com/t/123kjkdqv3a))).

### Changed

- **The map serves eco-store with `yarn eco-store:serve`, not `yarn eco-store:local`,** which stops any PocketBase and whatever holds port 4200 (META-20, ([#123kjkdqv3a](https://app.clickup.com/t/123kjkdqv3a))).

## [2026-11-24] - A map of the eco pages (META-20)

### Added

- **`tools/feature-map.json`, generated by `yarn feature-map` (`tools/scripts/feature-map.cjs`).** From the `appRoutes` of eco-store and eco-admin it follows every `children`, `loadChildren` and `loadComponent` with the TypeScript parser, through aliases, barrels and re-exports. Per page: the URL path, the title key, who may open it (`signed-in` with roles, `anonymous` or `public`), what else it needs (a cart with products, a tenant that ships...), the guards, the project, the component and its file, the specs beside it, the routes file, the layout and the named outlets such as the sidenav. Redirects are listed with absolute targets, and each app gives its dev URL and serve command. Today: 27 pages (22 eco-store, 5 eco-admin) and 4 redirects, out of 71 TypeScript files, in about 1 s (META-20, ([#123kjkdqv3a](https://app.clickup.com/t/123kjkdqv3a))).
- **It stops rather than guess:** an import it cannot resolve, a route shape it does not know, or a guard that neither its access table nor its condition table lists ends it with exit 2, so a new guard has to say what it asks for before the map can call a page public (META-20, ([#123kjkdqv3a](https://app.clickup.com/t/123kjkdqv3a))).
- **`yarn feature-map:check`** in CI's Lint Affected step fails when the committed map differs from the routes, listing the pages added, removed and changed. **`yarn feature-map:test`**, also in CI (5 s): a fixture workspace with every route shape the script follows, the six cases that must stop it, the drift report, and checks on the real tree. Each of 13 deliberate bugs in the script fails it (META-20, ([#123kjkdqv3a](https://app.clickup.com/t/123kjkdqv3a))).
- **Root `CLAUDE.md`:** one row in «Where things actually live» points to the map (META-20, ([#123kjkdqv3a](https://app.clickup.com/t/123kjkdqv3a))).

## [2026-11-24] - A generator for new eco libraries (META-19)

### Added

- **`yarn eco-lib` (`tools/generators/eco-lib`).** A local Nx generator, run by path so it needs no alias and no dependency. It asks for app (`eco-store`, `eco-admin` or `eco`), domain, type and name, runs `@nx/angular:library`, and writes the names of the eco-admin scheme (the owner's choice; existing libraries keep theirs), both tags, the alias, `eslint.config.mjs` and `vite.config.mts` as the other eco libraries have them, flat `src/` files (a component with an axe spec for feature and ui, routes for feature, a placeholder export for the rest) and a README stub (META-19, ([#123kjkdqv38](https://app.clickup.com/t/123kjkdqv38))).
- **What it no longer leaves to fix by hand:** `@nx/angular:library` here edits `.gitignore`, the root `eslint.config.mjs` (which makes every project affected) and `nx.json`, writes the alias with a `./`, calls `angular()` without `tsconfig.spec.json`, leaves out the root `vitest-setup.ts` and the `json-summary` coverage CI reads, and doubles the selector prefix (`eco-admin-eco-admin-…`). The generator puts those three files back and writes the rest right (META-19, ([#123kjkdqv38](https://app.clickup.com/t/123kjkdqv38))).
- **Acceptance:** five libraries made with it (the five types, the three apps, `core`, one without a name) pass lint in both profiles, test, `tsc` on both tsconfigs, Prettier, markdownlint, `nx-tags:check`, `eco-conventions:check` and `lint:delta` (0 warnings) with no manual edit, in 11–17 s each (META-19, ([#123kjkdqv38](https://app.clickup.com/t/123kjkdqv38))).
- **`yarn eco-lib:test`**, run in CI (17 s): the names and the refused options, and the generator on the real workspace in memory (the files per type, the root files untouched, the alias, the collisions it stops on). Each of 11 deliberate bugs in the generator fails it (META-19, ([#123kjkdqv38](https://app.clickup.com/t/123kjkdqv38))).

### Changed

- **Root `CLAUDE.md`:** «Naming Conventions» and «Generating Libraries» become one shorter «Naming and Generating Libraries» that sends eco libraries to the generator; the `nx g` example for other libraries takes the folder as Nx 24's positional argument. 30,439 → 30,129 bytes (META-19, ([#123kjkdqv38](https://app.clickup.com/t/123kjkdqv38))).

## [2026-11-24] - Eco template and style conventions as a check (META-15)

### Added

- **`tools/scripts/check-eco-conventions.cjs` (`yarn eco-conventions:check`).** Over the templates and styles of `libs/eco*` and `apps/eco-*`, it fails on an `<input>`, `<select>` or `<textarea>` without `matInput` or `matNativeControl`, and on a hex colour or a `--mat-sys-*` declaration outside the token sources (`_eco_tokens.css` and the eco-store `*-theme.css` files). Each `::ng-deep` is listed as info. Comments are blanked first; `/* eco:check allow <rule>: <reason> */` on the line before is a justified exception (META-15, ([#123kjkdqv34](https://app.clickup.com/t/123kjkdqv34))).
- **Where it runs:** in the pre-commit, on the staged eco files read from the copy of the index, and as a failing check in CI's Lint Affected step, which is the gate while worktrees run the main checkout's hooks. On the real tree it reads 435 files in 0.4 s (META-15, ([#123kjkdqv34](https://app.clickup.com/t/123kjkdqv34))).
- **`yarn eco-conventions:test`**, run in CI: a clean fixture full of near misses, one fixture per rule, the markers, `--files` routing and the fatal cases. Each of 18 deliberate bugs in the script fails it (META-15, ([#123kjkdqv34](https://app.clickup.com/t/123kjkdqv34))).

### Changed

- **The four hex colours of `apps/eco-admin/src/styles/_base.scss`** (the admin page background and muted text, which have no Material role in `eco_tokens`) carry an allow marker with that reason; the owner chose the marker over moving them or replacing them with other colours (META-15, ([#123kjkdqv34](https://app.clickup.com/t/123kjkdqv34))).

## [2026-11-24] - ESLint warnings may not grow on touched files (META-18)

### Added

- **`tools/scripts/lint-delta.cjs` (`yarn lint:delta`).** For each file a branch touches (committed, uncommitted or untracked, renames followed), it lints the version on disk and the version at the merge base with `origin/develop` (or `--base <ref>`) with the same config, and fails when the file has more warnings than before. The warnings a file already had never block a change to it; the report lists the rules that grew and only the warning texts that are new. Always the fast profile. `--scope-only` classifies the touched files (ts, html, scss, i18n, docs, other) for the task-audit skill (META-23); `--json`; exit 0, 1 or 2 (META-18, ([#123kjkdqv37](https://app.clickup.com/t/123kjkdqv37))).
- **Where it runs:** in the pre-push for non-Markdown pushes, before the tests, and as a failing check in CI's Lint Affected step. That was the owner's choice: pushes from worktrees run the main checkout's hooks, so until that checkout has this step, CI is the gate (META-18, ([#123kjkdqv37](https://app.clickup.com/t/123kjkdqv37))).
- **`yarn lint:delta:test`**, run in CI. It has 15 cases on fixture repos, and three deliberate bugs each fail it: keeping `ESLINT_TYPED`, renames taken as new files, listing every warning of a grown rule. On the real repo, the 99 files META-17 touched give 110 → 110 warnings in 24 s. A file with 4 `id-denylist` warnings passes when edited and fails with a fifth, which is the only one listed (META-18, ([#123kjkdqv37](https://app.clickup.com/t/123kjkdqv37))).

## [2026-11-23] - The Angular rules of `.claude/CLAUDE.md` are lint errors (META-17)

### Added

- **Angular rules at error in every project, specs included.** `@angular-eslint/prefer-signals`, `prefer-inject`, `prefer-output-emitter-ref` and `prefer-output-readonly` on TypeScript; `template/prefer-control-flow` and `template/button-has-type` on templates; `no-restricted-syntax` selectors for `standalone: true` in a decorator, `@HostBinding`/`@HostListener`, the `NgClass`/`NgStyle` import and `ngClass`/`ngStyle` in templates. Counted before the change: 207 signal properties without `readonly`, 1 `@Input`, 38 buttons without `type`, 21 `output()` without `readonly`, 5 `ngClass`/`ngStyle`; 0 for the others (META-17, ([#123kjkdqv36](https://app.clickup.com/t/123kjkdqv36))).
- **NG1053 caught at lint time.** A `#` field set by `input()`, `model()`, `output()`, `outputFromObservable()` or a signal query, or a `private` one set by the first four, is a lint error; only `ng build` caught it before (META-17, ([#123kjkdqv36](https://app.clickup.com/t/123kjkdqv36))).

### Changed

- **The sweep, in the same commit:** `readonly` on 207 signal properties (ESLint's own fix, limited to that rule) and on 21 outputs, `type="button"` on 38 buttons (none sits in a `<form>`; the two submit buttons already had their type), `input.required()` for the last `@Input`, and `[style.x]` bindings for the 5 `ngStyle`. Type-checking all 1,361 TypeScript files of `apps/` and `libs/` finds no assignment to a property made `readonly`. llecoop is swept too (META-17, ([#123kjkdqv36](https://app.clickup.com/t/123kjkdqv36))).
- **The private-fields rule skips fields set by Angular's initializer APIs**, where `#` does not compile; `yarn lint:profiles` checks that a `private` query is not reported (META-17, ([#123kjkdqv36](https://app.clickup.com/t/123kjkdqv36))).

### Removed

- **13 component-class rules from the root `*.html` block**, which had nothing to check in a template. `prefer-output-readonly` moved to TypeScript; 8 never ran anywhere (`no-input-prefix`, `component-max-inline-declarations`, the deprecated `no-conflicting-lifecycle`, `relative-url-prefix`, `use-component-selector`, `use-injectable-provided-in`, `no-queries-metadata-property`, `component-class-suffix`), and the other 5 still reach Angular projects through nx's `flat/angular` preset (META-17, ([#123kjkdqv36](https://app.clickup.com/t/123kjkdqv36))).

## [2026-11-23] - Every library carries a scope and a type tag (META-16)

### Added

- **`tools/scripts/check-nx-tags.cjs` (`yarn nx-tags:check`).** Each `libs/**/project.json` that git lists (tracked or untracked, ignores applied) needs a `scope:*` tag that a `sourceTag` of the root `eslint.config.mjs` names and a `type:*` tag, or no app can import the library. Errors: `missing-scope`, `missing-type`, `empty-tag`, `unknown-scope`; `--json`; exit 0, 1 or 2. It reads the scopes from the text of the config, in 0.14 s for 183 libraries, where importing the config takes about 3 s. It is the first step of the pre-push and of CI's Lint Affected step (META-16, ([#123kjkdqv35](https://app.clickup.com/t/123kjkdqv35))).
- **`yarn nx-tags:test`**, run in CI: 14 cases on fixture workspaces in temporary git repos, each error code and exit 2 included, plus the real tree, and a check that the scopes read from the text are those of the imported config. Two deliberate bugs in the check (no `unknown-scope`, single quotes only) each fail it (META-16, ([#123kjkdqv35](https://app.clickup.com/t/123kjkdqv35))).

### Fixed

- **Four libraries had no valid tags:** `core/styles/util/{material,tailwind-preset,tailwind4}` had none, and `core/util/cypress-commands` had `scope:core` and an empty string. All four now carry `scope:core` and `type:util`. Before: 8 errors in 4 of 183 libraries; after: none (META-16, ([#123kjkdqv35](https://app.clickup.com/t/123kjkdqv35))).

## [2026-11-23] - One list of the ESLint rules (META-31)

### Fixed

- **`documentation/code-style.md` listed five of the rules, and got some wrong.** It said `no-console` warns (it is an error), credited `@angular-eslint/schematics` (not installed) and linked `accessibility.md` with a broken path. Its "Lint rules" section now points to the list in the root `CLAUDE.md` and says how to print the rules of one file (META-31, ([#123kjkdqzvb](https://app.clickup.com/t/123kjkdqzvb))).
- **The root `CLAUDE.md` list now matches the config.** JSDoc is not required "for public APIs": a missing block on a `function` declaration is a warning, exported or not, and other declarations need none. `no-console` also applies to Cypress files. Each rule now gives its severity, and the template rules say they cover inline templates too (META-31, ([#123kjkdqzvb](https://app.clickup.com/t/123kjkdqzvb))).

## [2026-11-23] - The private-fields ESLint rule fires (META-29)

### Fixed

- **The rule against the `private` modifier on class fields never fired.** Its `no-restricted-syntax` selector in the root `eslint.config.mjs` named `ClassProperty`, a node that typescript-eslint v8 calls `PropertyDefinition`, so it matched nothing while `CLAUDE.md` presented it as enforced. It now selects `PropertyDefinition[accessibility='private']`. It stays limited to fields, as `CLAUDE.md` now spells out: private methods and constructor parameter properties keep the modifier (19 and 3 today). No class field uses `private`: the 191 lint tasks pass with no finding from the rule, and the fast profile still reports 0 errors and 656 warnings (META-29, ([#123kjkdqzv8](https://app.clickup.com/t/123kjkdqzv8))).

### Added

- **`yarn lint:profiles` checks that the rule fires.** In the fast profile it lints a virtual file under `libs/` and expects the rule to report the line of its `private` field and nothing else: not its `#` field, not its `private` method. With the selector put back to `ClassProperty`, the script fails (META-29, ([#123kjkdqzv8](https://app.clickup.com/t/123kjkdqzv8))).

## [2026-11-23] - Dead Jest configs removed (META-30)

### Removed

- **The 18 `jest.config.cts` files** of nine eco-store and nine shared libraries. Jest is not installed, the `jest.preset.js` they point to does not exist, and those projects test with Vitest. Their `**/jest.config.cts` entry in `TS_UNTYPED` of the root `eslint.config.mjs` goes with them, and so does its mention in `CLAUDE.md`. Before and after: Nx lists the same 197 projects and the same `lint` and `test` targets for the 18, and ESLint reports the same findings on them, 104 warnings in the fast profile and 107 in the typed one, no error. The `jest.config.*` entries of the tsconfig `exclude` lists and of the `production` named input in `nx.json` stay: they match nothing, and editing them would make most projects affected (META-30, ([#123kjkdqzv9](https://app.clickup.com/t/123kjkdqzv9))).

## [2026-11-23] - Claude Code checks its own changes before ending a turn (META-14)

### Added

- **`.claude/hooks/stop-check.mjs`, a Claude Code `Stop` hook.** When Claude ends a turn, the hook checks the files changed since the session started, untracked ones included: ESLint with the fast profile (errors only) on the files lint-staged lints, markdownlint on the Markdown files, `prettier --check` on all of them, `vitest related` in each project with changed TypeScript for at most two projects (an HTML template counts as its component), and `yarn tasks:check` when a task doc changed. It also reports each line added in `apps/` or `libs/` that silences a check instead of fixing it (`eslint-disable`, `@ts-ignore`, `@ts-expect-error`, `@ts-nocheck`, `prettier-ignore`, `.skip` or `.only` in a test), once: in a trial run Claude first cleared a `no-console` error with an `eslint-disable` comment. A failure exits 2, so Claude Code keeps the turn open and hands Claude the findings. If they are still there at the next stop, the turn ends, the user gets a one-line message, and those files are not checked again until they change. Above 60 changed files, or two projects with tests, it skips those checks and says which command to run instead (META-14, ([#123kjkdqv33](https://app.clickup.com/t/123kjkdqv33))).
- **A `SessionStart` hook** (the same script) records the files already modified when a session starts, with their content hash, so work in progress from before the session is never checked as if Claude had written it. Each check remembers the content hash of the files it passed. Measured on a worktree: a turn without new changes adds 0.4 s; a lint error in one eco-store library is reported in 27 s, its fix checked in 20 s (ESLint and `vitest related` in parallel); a Markdown or task-doc change takes 2.5 s (META-14, ([#123kjkdqv33](https://app.clickup.com/t/123kjkdqv33))).

### Changed

- **`lint-staged.config.mjs` exports `ESLINT_FILES` and `MARKDOWN_FILES`**, so the Stop hook lints the same files as the pre-commit. `.claude/CLAUDE.md` says what the hook checks (META-14, ([#123kjkdqv33](https://app.clickup.com/t/123kjkdqv33))).

## [2026-11-23] - ESLint without type information in the hooks (META-13)

### Changed

- **ESLint builds no TypeScript program by default.** The root `eslint.config.mjs` gave every file but the specs `parserOptions.project`, so each lint task, and each ESLint call of the pre-commit with a TypeScript file other than a spec staged, built one program of the whole monorepo from `tsconfig.base.json` (about 1,600 files). Hooks, editors and local runs now lint without one: a lint task takes 2.0–2.9 s instead of 6.8–8.2 s (10 projects, one at a time), all 190 tasks with 3 in parallel 178 s instead of 685 s, and the pre-commit's ESLint call on one staged file about 2 s instead of 7 s (META-13, [#123kjkdqv32](https://app.clickup.com/t/123kjkdqv32)).
- **The three rules that need type information run in CI only:** `@typescript-eslint/no-deprecated`, `@typescript-eslint/prefer-readonly` and the boolean selector of `@typescript-eslint/naming-convention`. They run with `ESLINT_TYPED=1`, which CI's «Lint Affected» step and `yarn lint:ci` set. That profile types each file with its own project's tsconfig through typescript-eslint's project service: a lint task takes 4.1–7.7 s, and all 190 tasks 516 s. Both profiles report what the old config did across the 190 tasks: the typed one the same 675 warnings, the fast one the same minus the 19 of those three rules. Without a program, `cypress/unsafe-to-chain-command` also leaves chains that start at a helper function to CI; none exists today (META-13, [#123kjkdqv32](https://app.clickup.com/t/123kjkdqv32)).
- **Files the project service cannot place** would stop the typed lint with a parse error: it looks in the nearest `tsconfig.json`, the tsconfigs that one references and any `tsconfig.json` further up (the repo has none), never in `tsconfig.base.json`. The typed profile types them with the options of `tsconfig.base.json` (`TS_DEFAULT_PROJECT`): the e2e Vite and Vitest configs, which sit in an unreferenced `tsconfig.spec.json`; the eco-store scripts, which no project tsconfig takes in; and the test-only mock store of `product-categories/data-access`, which its `tsconfig.lib.json` excludes. The 18 dead `jest.config.cts` files and Wrangler's `worker-configuration.d.ts` lint without types in both profiles; the three rules found nothing in them (META-13, [#123kjkdqv32](https://app.clickup.com/t/123kjkdqv32)).
- **The Nx lint cache also hashes `ESLINT_TYPED` and the ESLint plugin packages**, through a `targetDefaults` entry for the `@nx/eslint/plugin` targets that keeps their inferred inputs (`"..."`). A CI run with `ESLINT_TYPED=1` thus never reuses a fast result, and upgrading `typescript-eslint`, `angular-eslint` or `typescript` invalidates the lint results. Until now a lint task hashed `eslint` and the npm packages that its project and the projects it depends on import (`@nx/eslint-plugin` in 188 of 190 tasks), but not `typescript` or the plugins only the root config loads (META-13, [#123kjkdqv32](https://app.clickup.com/t/123kjkdqv32)).
- **`CLAUDE.md`, `AGENTS.md`, `documentation/code-style.md` and `lint-staged.config.mjs`** say that the hooks skip those rules, which report in CI and with `yarn lint:ci`; `CLAUDE.md` and `AGENTS.md` list `yarn lint:ci` among the lint commands (META-13, [#123kjkdqv32](https://app.clickup.com/t/123kjkdqv32)).

### Added

- **`yarn lint:profiles`** (`tools/scripts/test-eslint-profiles.mjs`) lints a fixture with both profiles. The typed one must report exactly the three findings the fixture marks; the fast one none, without throwing. In the fast profile it also reads every block of the 191 tracked ESLint configs, whatever files the block targets, and probes a virtual file of each TypeScript extension in the 190 project folders that have one: none may turn on a rule that needs types or ask for a TypeScript program. CI runs it in the lint step, where it also fails if `ESLINT_TYPED` is not `1` (META-13, [#123kjkdqv32](https://app.clickup.com/t/123kjkdqv32)).

### Removed

- **`tsconfig.eslint.json`**: only the old `parserOptions.project` read it (META-13, [#123kjkdqv32](https://app.clickup.com/t/123kjkdqv32)).

## [2026-11-22] - Explicit tsconfig for Analog in the Vite configs (META-26)

### Fixed

- **CI printed 178 «Unable to resolve tsconfig» errors from `@analogjs/vite-plugin-angular`** in its first Nx step, while every task passed. Since Nx 24, `@nx/vitest` resolves each `vite.config.mts` outside Vitest to infer the targets. There Analog does not know it is under test, looks for `tsconfig.app.json`, and libraries have none. The 185 configs now call `angular({ tsconfig: 'tsconfig.spec.json' })`, the file Analog already used inside Vitest, so tests compile as before. Building the graph from scratch prints none of them; `CLAUDE.md` and `AGENTS.md` ask for the option in new libraries (META-26, [#123kjkdqv9g](https://app.clickup.com/t/123kjkdqv9g)).

## [2026-11-22] - Nx 24.0.6, with inferred lint and test tasks (META-26)

### Changed

- **Nx 23.3.2 → 24.0.6, Nx packages only**, through `nx migrate 24.0.6` and its 14 migrations, run with `--no-agentic --no-create-commits`: without them, Nx 24 detects an agent and makes its own checkpoint commit with `--no-verify` (META-26, [#123kjkdqv9g](https://app.clickup.com/t/123kjkdqv9g)).
- **`lint` and `test` are inferred tasks.** The 186 `project.json` files that used them lose their `@nx/eslint:lint` and `@nx/vitest:test` targets. `@nx/eslint/plugin` now runs `eslint .` and the newly registered `@nx/vitest` plugin runs `vitest run` (`testMode: "run"`), both cached, and `passWithNoTests` moves to a `targetDefaults` entry filtered by plugin. The `@nx/vitest` plugin excludes `apps/*-e2e/**`, so the same 191 projects have `lint` and the same 184 have `test`. `store-window` and `shared-countdown-util` lose their own `lintFilePatterns` (`.ts` and `.html` only) and lint the whole project like the rest, with the same warnings. `llecoop-triggers` sets `"nx": { "includedScripts": [] }`, because its `package.json` scripts `test` and `lint` call `nx test` and `nx lint` on itself and would otherwise replace the inferred targets (META-26, [#123kjkdqv9g](https://app.clickup.com/t/123kjkdqv9g)).
- **The 188 Vite and Vitest configs** use Vite's own `resolve.tsconfigPaths` instead of `nxViteTsPaths()`, and the 187 that had it drop `nxCopyAssetsPlugin()`. No project builds with Vite, so there were no assets to copy (META-26, [#123kjkdqv9g](https://app.clickup.com/t/123kjkdqv9g)).
- **Dev servers and `serve-static` targets get `readyWhen: { signal: true }`** from the migrations, and `serve-static` now depends on `build`. No hook, workflow or script calls `serve-static`. The `nxReadySignal()` plugin the migration also added to seven Vite configs was removed: it only feeds `@nx/vite/plugin`, which this workspace does not register (META-26, [#123kjkdqv9g](https://app.clickup.com/t/123kjkdqv9g)).
- **`nx.json`** gets `affected.legacy: true` from the migration, so `nx affected` keeps selecting whole projects, as in Nx 23, instead of individual affected tasks (META-26, [#123kjkdqv9g](https://app.clickup.com/t/123kjkdqv9g)).
- **`nasa-images-e2e` and `llecoop-e2e`** lose `@nx/cypress:cypress` and run the inferred, cached `cypress run`, like the other three e2e projects. Their `cypress.config.ts` start the web server with `npx nx`. The scripts that pass `--watch` (`*:e2e:local`, `e2e:all`, `e2e:ci`) now exit 1 for them too, as they already did for the other three. They were not checked or fixed: Cypress e2e are out of scope (META-26, [#123kjkdqv9g](https://app.clickup.com/t/123kjkdqv9g)).
- **`CLAUDE.md` and `AGENTS.md`** explain that a generated library has `"targets": {}` and must not get `lint` or `test` by hand. A single spec now runs with `nx test <project> <file> --passWithNoTests=false`, the path relative to the project root: Vitest rejects `--testFile`, and without the flag a path that matches nothing passes. Both point at `node_modules/@nx/<plugin>/dist/PLUGIN.md`, where the file really is, and `.agent/rules/nx-style.md` names Nx 24.0.6 instead of 21.2.0 (META-26, [#123kjkdqv9g](https://app.clickup.com/t/123kjkdqv9g)).

### Removed

- **`tasksRunnerOptions`** in `nx.json`, the legacy `nx-cloud` runner with an empty token. `nxCloudId` stays, and CI keeps falling back to `NX_NO_CLOUD` when the free quota runs out (META-26, [#123kjkdqv9g](https://app.clickup.com/t/123kjkdqv9g)).

## [2026-11-22] - Nx 23.3.2 (META-26)

### Changed

- **Nx 23.0.2 → 23.3.2, Nx packages only.** `nx migrate 23.3.2` also proposed Angular 22.1, TypeScript 6.0.3, Cypress 15.21.2, NgRx 22 and `angular-eslint` 22.8. Those changes, and the 18 migrations that come with them or need them, were left out by hand: the 10 from Angular, CDK and Material, 5 from `@nx/angular` that require Angular 22, 2 that require TypeScript 6, and `upgrade-to-cypress-16`. Of the 9 that ran, only one changed files (META-26, [#123kjkdqv9g](https://app.clickup.com/t/123kjkdqv9g)).
- **The 188 `vite.config.mts` and `vitest.config.mts` files** use `import.meta.dirname` instead of `__dirname` for `root`, as Vite's native config loader expects (META-26, [#123kjkdqv9g](https://app.clickup.com/t/123kjkdqv9g)).
- **`CLAUDE.md` names Nx 23.3.2, Vitest 4.1.5 and `@analogjs/vitest-angular` 2.9.7** (META-26, [#123kjkdqv9g](https://app.clickup.com/t/123kjkdqv9g)).

## [2026-11-22] - Nx 23.0.2, with Vite 8 for Vitest (META-26)

### Changed

- **Nx 22.7.1 → 23.0.2**, through `nx migrate 23.0.2` and its 25 migrations, none of which changed a file. `nx` and the twelve `@nx/*` packages move together, and `@nrwl/nx-cloud` goes from 19.1.3 to 19.1.5. Angular 21.2.9, TypeScript 5.9.3 and Cypress 15.14.2 stay where they were. Every project keeps the same targets: 191 with `lint`, 184 with `test`, 7 with `build`, 5 with `e2e` and 5 with `serve-static` (META-26, [#123kjkdqv9g](https://app.clickup.com/t/123kjkdqv9g)).
- **`vite` `^7.0.0` → 8.3.8**, the only third-party update the migration brings. It reaches Vitest, Analog and the Nx Vite plugins. Angular builds and dev servers keep the 7.3.2 that `@angular/build` 21.2.9 pins in its own copy (META-26, [#123kjkdqv9g](https://app.clickup.com/t/123kjkdqv9g)).
- **`@analogjs/vite-plugin-angular` and `@analogjs/vitest-angular` ^2.5.0 → ^2.9.7.** With Vite 8, the 2.5.0 test plugin hands every file to Oxc as JavaScript (`lang: 'js'`). Every spec then fails before it runs, on the `import type` in `vitest-setup.ts`. 2.9.7 passes `ts` or `tsx` per file and lists Vite 8 among its peers (META-26, [#123kjkdqv9g](https://app.clickup.com/t/123kjkdqv9g)).

## [2026-11-22] - Legacy Nx settings and scripts removed before the Nx 23 migration (META-26)

### Removed

- **Dead `nx.json` settings.**
  - `defaultProject: "llecoop"`: no command reached it, because the root project `plastikspace` contains every folder.
  - The `targetDefaults` for `@nx/jest:jest`, `@angular-devkit/build-angular:browser` and `@nx/js:tsc`, executors that no target uses.
  - The two `sharedGlobals` entries. One pointed at a `.cursorrules` file that does not exist. The other, `.cursor/rules/*.mdc`, made any edit to that file invalidate every cached task.
  - The project graph of the 197 projects is the same before and after (META-26, [#123kjkdqv9g](https://app.clickup.com/t/123kjkdqv9g)).
- **Root `package.json` scripts and the Zed task that ran without a project.**
  - `start`, `test`, `test:watch`, `test:coverage` and `lint` worked only through `defaultProject`. The Zed task «NG: Serve (Default Project)» ran `nx serve` the same way.
  - `affected:apps`, `affected:libs`, `affected:dep-graph` and `workspace-generator` call Nx commands that no longer exist.
  - `update` ran `nx migrate latest`, which from Nx 23.1 also upgrades Angular, TypeScript and Cypress.
  - `test:all` and `affected:test` stay, but drop `--ci`, `--run-in-band` and `--code-coverage`, flags Vitest does not define; `test:all` keeps coverage through `--coverage` (META-26, [#123kjkdqv9g](https://app.clickup.com/t/123kjkdqv9g)).
- **`@nrwl/cli` 15.9.3 and `@nx/powerpack-license`.** No file used them. `@nrwl/cli` installed two extra copies of nx 15.9.3. `yarn.lock` loses 39 entries and gains none (META-26, [#123kjkdqv9g](https://app.clickup.com/t/123kjkdqv9g)).

## [2026-11-22] - Remove Verdaccio and the root `local-registry` target (META-27)

### Removed

- **The `local-registry` target of the root project**, its `.verdaccio/config.yml` and the `verdaccio` dev dependency, which takes 90 of the 3,450 `yarn.lock` entries with it (3,360 left; no other entry changes version). The target ran a local npm registry for publishing packages, and the workspace publishes none. Each run pointed the user-level npm and Yarn configs at `http://localhost:4873/` and put them back only from its exit and signal handlers, so a run killed before they ran, or whose npm reset failed, left every `yarn install` on the machine failing. The root project `plastikspace` stays, now with no target, so the graph keeps its 197 projects, and `.markdownlint-cli2.yaml` and `.cursorignore` no longer list the folder (META-27, [#123kjkdqwqp](https://app.clickup.com/t/123kjkdqwqp)).

## [2026-11-22] - ESLint 10 with flat config (META-25)

### Changed

- **ESLint 10.15 with flat config, and the same rules as before.** The root `eslint.config.mjs` and 190 project `eslint.config.mjs` files, each of which spreads the root one, replace the 191 `.eslintrc.json` files and the root `.eslintignore`, without `FlatCompat`. On `nx run-many -t lint`, every project reports the same errors and warnings, rule by rule, as with ESLint 8.57 (2,672 files, 0 errors, 675 warnings), and every file linted today resolves to the same rules, except where ESLint changed `eslint:recommended`: six rules added (`no-constant-binary-expression`, `no-empty-static-block`, `no-unassigned-vars`, `no-unused-private-class-members`, `no-useless-assignment`, `preserve-caught-error`, whose nine findings are fixed, see below), `no-inner-declarations` dropped, `no-new-symbol` replaced by `no-new-native-nonconstructor`, and two new default options, which change no count today: `no-constant-condition` no longer reports `while (true)`, and `no-shadow-restricted-names` also reports a binding named `globalThis`. ESLint 9 began reporting `eslint-disable` comments that disable nothing; that stays off (`reportUnusedDisableDirectives: 'off'`) until they are cleaned up (META-25, [#123kjkdqv9f](https://app.clickup.com/t/123kjkdqv9f)).
- **Two rule families have new names.** `deprecation/deprecation` is now `@typescript-eslint/no-deprecated`, and the NgRx rules come from `@ngrx/eslint-plugin` as `@ngrx/*`. The root config lists the 25 rules of the former `eslint-plugin-ngrx` recommended set that still exist: `select-style` and `no-effects-in-providers` are errors, the rest warn. `no-effect-decorator` and `no-effect-decorator-and-creator` went away with the `@Effect` decorator. The store rules now also check a store kept in a field that is not private (`protected readonly store = inject(Store)`); a store kept in `#store` is still not checked (META-25, [#123kjkdqv9f](https://app.clickup.com/t/123kjkdqv9f)).
- **The former `.eslintignore`, and what the root `ignorePatterns` of eslintrc, which matched every file, left out, become global ignores.** Eight of that file's eleven lines are in the root config, each written `**/<name>`, since the file matched them at any depth. Two, `apps/eco-store/pocketbase` and `apps/eco-store/scripts`, moved to the eco-store config; `scripts` keeps its own config and the `eco-store-scripts` lint target. The last, `**/ .wrangler/`, a typo for `.wrangler/`, is gone. One block of the root config stands for what the root pattern still skipped, the part no project config took back: every file at the root, every folder beside `apps/` and `libs/` (`dist`, `tmp`, `tools`, `.agent`...) and the eight paths under them that no ESLint config covers today (`apps/llecoop-firebase`, five style and asset libs, `libs/shared/table/index.ts` and `libs/shared/testing`). That block and the eco-store one are pinned with `basePath`: a pattern without it resolves from the folder of the config ESLint finds for the file, but from the workspace root under the Nx executor, which passes the project config itself. Measured over 2,982 paths, every tracked file of either tree with an extension ESLint lints and 16 made-up ones in ignored or missing folders, ESLint 10 skips what ESLint 8 skipped from the workspace root, whether it looks each file up or is handed the file's project config, as the Nx executor is, except the files under `apps/eco-store/scripts` (13 in each tree) and three made-up paths in new folders under `apps/` and `libs/`. A root run that names that folder or its files now lints them with the folder's config instead of skipping them; `eslint .`, `eslint apps` and `eslint apps/eco-store` still skip the folder, since ESLint 10 judges a folder with its parent's config, lint-staged leaves it out of ESLint, and the `eco-store-scripts` target lints it from inside, as before. A new folder or file under `apps/` or `libs/` without an ESLint config is linted with the root one, and a directory run that starts above a project (`eslint .`, `eslint libs`) goes into the projects below it, all but `apps/eco-store/scripts`, where ESLint 8 found no file (META-25, [#123kjkdqv9f](https://app.clickup.com/t/123kjkdqv9f)).
- **Spec files lint without a TypeScript program**, as the root `CLAUDE.md` says they do: under eslintrc, the merge of the `parserOptions.project` arrays gave the Angular specs one anyway. The only rule on specs marked as needing types, `@typescript-eslint/naming-convention`, runs there without its one type-aware selector, as before. They keep the Jest globals of the former `env: { jest: true }`, three of them (`fdescribe`, `pit`, `require`) listed by name, since the `globals` package has dropped them from its Jest set (META-25, [#123kjkdqv9f](https://app.clickup.com/t/123kjkdqv9f)).
- **`nx.json`**: the inputs of `@nx/eslint:lint` are `default`, `^default` and the root `eslint.config.mjs`, instead of the root `.eslintrc.json`, `.eslintignore`, `eslint.config.js` and `tools/eslint-rules/**/*`, which does not exist; the `production` set leaves out `eslint.config.mjs` instead of `.eslintrc.json` and `eslint.config.js` (META-25, [#123kjkdqv9f](https://app.clickup.com/t/123kjkdqv9f)).
- **`eslint` ~10.15.0** (from ~8.57.0), **`eslint-plugin-jsdoc` ^63.3.3** (from ^61.5.0) and **`eslint-plugin-cypress` ^7.1.0** (from ^3.5.0), whose own flat `configs.recommended` the e2e configs apply before the root config, as their `.eslintrc.json` did (META-25, [#123kjkdqv9f](https://app.clickup.com/t/123kjkdqv9f)).
- **Docs**: `CLAUDE.md`, `documentation/code-style.md`, `documentation/nx-architecture.md` and `documentation/accessibility.md` name the flat configs and the new rule ids (META-25, [#123kjkdqv9f](https://app.clickup.com/t/123kjkdqv9f)).

### Added

- **`typescript-eslint` 8.59.1, `angular-eslint` 21.3.1 and `@ngrx/eslint-plugin` 21.1.0**, the flat-config entry points of the plugins in use; **`@eslint/js` ^10.0.1**, which the Nx flat presets import and ESLint 10 no longer installs; and **`espree` ^11.2.0 and `globals` ^17.14.0**: `espree` parses the JavaScript files of `plastikaweb`, `nasa-images-e2e` and the eco-store scripts, as their `.eslintrc.json` said, and `globals` gives the scripts their Node globals and the specs their Jest globals (META-25, [#123kjkdqv9f](https://app.clickup.com/t/123kjkdqv9f)).

### Removed

- **`eslint-plugin-deprecation` and `eslint-plugin-ngrx`**, and with them `@typescript-eslint/experimental-utils` and the 5.62 and 7.18 copies of `@typescript-eslint/utils` in `yarn.lock` (META-25, [#123kjkdqv9f](https://app.clickup.com/t/123kjkdqv9f)).
- **Every `.eslintrc.json` and the root `.eslintignore`**, and `documentation/img/ngrx-linter.png`, the screenshot of `eslint-plugin-ngrx` in the code-style guide (META-25, [#123kjkdqv9f](https://app.clickup.com/t/123kjkdqv9f)).

### Fixed

- **The nine findings of the rules ESLint 10 adds to `eslint:recommended`.** Three injected dependencies that nothing read are gone (in `cart-summary`, `eco-store-orders-detail` and `CountdownService`). `MatThemeToggleService` creates its theme effect in the constructor instead of keeping it in a private field that nothing read; it works as before, and its spec fails without it. Four initial values that every path overwrote before reading them are gone (two in `download-pocketbase.js`, one each in `calculateStoreWindowStatus` and `ErrorHandlerService`). The error thrown when a tenant cannot be loaded keeps the original one as its `cause` (META-25, [#123kjkdqv9f](https://app.clickup.com/t/123kjkdqv9f)).

## [2026-11-22] - Cache and coverage paths of the eco-store orders feature libs (META-28)

### Fixed

- **`libs/eco-store/orders/feature/{created,detail,list}/vite.config.mts`** climbed four levels where their projects sit five deep, so their Vite cache and coverage went to `libs/node_modules/.vite/...` and `libs/coverage/...`, which no rule ignores. `created` also left out its own folder, so its coverage folder was the parent of those of `detail` and `list`: Vitest empties its coverage folder when it starts, and a `created` run beside `detail` deleted the files `detail` was writing (CI on PR #1570 failed on `eco-store-orders-detail:test` that way). Both paths now end in `coverage/<project>` and `node_modules/.vite/<project>` at the root, like the other 185 configs, and CI's coverage summary counts these three projects for the first time (META-28, [#123kjkdqwrm](https://app.clickup.com/t/123kjkdqwrm)).

## [2026-11-20] - Fast git hooks: lint-staged in pre-commit (META-12)

### Changed

- **`.husky/pre-commit` checks the staged content only**, through lint-staged (`lint-staged.config.mjs`): ESLint `--fix` limited to problem and layout fixes, markdownlint and Prettier on what is staged, one process per tool for each chunk of about a thousand files. `tasks:check` and `i18n:validate` run on a copy of the index, so they read what is being committed. It no longer runs `nx affected --target=lint` against `develop`, markdownlint over all ~200 docs or `nx format:write --affected`, and it no longer ends with `git add -A`: unstaged files stay out of the commit, and the task-doc guard reads the staged set. Paths with a double quote are handled. A worktree on a branch older than META-12, where `yarn install` cannot add lint-staged, uses the lint-staged and `lint-staged.config.mjs` of the checkout the hook runs from. When TypeScript under `apps/` or `libs/` is staged, the hook first brings the Nx project graph up to date (`nx show projects`, 1.5–3.5 s warm): ESLint's module-boundaries rule reads it, and without one it skipped itself behind a warning nobody saw. When Nx cannot build the graph, the commit stops and shows Nx's reason. Untracked files are never added; the hook lists them after the commit, and in a commit that names its paths it lists only what neither the real index nor the commit tracks. Measured on a 4-core machine: a one-line change in a feature lib went from 199 s to 63 s, one in `libs/core/entities` from 45 min to 49 s, and a Markdown-only commit from 20 s to 8 s (META-12, [#123kjkdqv31](https://app.clickup.com/t/123kjkdqv31)).
- **The PocketBase schema export in the pre-commit** reuses a PocketBase that already answers on :8090 instead of opening the same `pb_data` with a second process. When it has to start its own, it waits for `/api/health` instead of `sleep 3` and always stops it, also when the export fails. Every worktree exports the same local PocketBase, whose schema can hold edits made for another branch, so an export that differs from the staged schema joins the commit only when the commit already stages eco code (files under `apps/eco-*` or `libs/eco*`, Markdown aside), and only after every other check has passed, so a commit the hook stops leaves nothing staged. The hook records the export it stages, and a new `.husky/post-commit` deletes that record once a commit lands with it. When the commit stops later instead (commitlint, an empty message), the next commit unstages the export and decides again, or keeps it when nothing else is staged or `ALLOW_SCHEMA_ONLY=1` is set, since emptying the index would make git record an empty commit; an export that a stopped `git commit -a` left only on disk is put back. Any other commit keeps `pb_schema.json` as it was and warns, and so does a commit that names its paths (`git commit <paths>`, some IDEs), where git would keep the export out of the real index. A schema staged by hand is kept and not exported; staged without eco code, it stops the commit unless `ALLOW_SCHEMA_ONLY=1`. During a merge (a squash merge too), cherry-pick, revert or rebase the hook neither exports nor unstages the schema; a squash still follows the schema-only rule, since git cannot tell one in progress from the `SQUASH_MSG` an abandoned squash leaves behind, and the hook says how to recover from that. Next to a real merge or cherry-pick, the hook names that `SQUASH_MSG`, which git puts in the commit message. A failed export or Ctrl-C puts the file back (META-12, [#123kjkdqv31](https://app.clickup.com/t/123kjkdqv31)).
- **`.husky/pre-push`** no longer repeats the affected lint; CI runs it on every pull request and every push to develop. Format check, affected test, build and a11y stay. Test and build now use the same range as the format check (the upstream, or the merge-base with `origin/develop`) instead of the local `develop`, the changed-file list compares with three dots, so a branch is no longer charged with what develop changed, and the hook warns when tracked files differ from `HEAD` or untracked files are present, since tests and builds run on the files on disk. It reads the refs being pushed: a push of a branch other than the checked-out one stops, since the checks would test another commit, and so does a tag pushed to a branch; deletions and pushes outside `refs/heads/` (tags, notes) pass without checks. A branch whose upstream is gone from the remote (merged with `--delete-branch`, then pruned) is checked from its merge-base with `origin/develop`, as one without an upstream; a push whose upstream shares no history with `HEAD` stops instead of running on a range that means nothing (META-12, [#123kjkdqv31](https://app.clickup.com/t/123kjkdqv31)).
- **Both hooks pin `NX_WORKSPACE_ROOT_PATH`** to the checkout they run in and set `NX_NO_CLOUD`. Editor and agent sessions can export that variable pointing at the main checkout, which made Nx in a worktree read the main checkout's git state and project graph: a one-line change was reported as affecting all 197 projects (META-12, [#123kjkdqv31](https://app.clickup.com/t/123kjkdqv31)).

### Added

- **`lint-staged` 16.4.0** as a dev dependency; the 17.x line needs Node 22.22.1 or later. A checkout that has not run `yarn install` since gets a clear error from the pre-commit instead of an `npx` download (META-12, [#123kjkdqv31](https://app.clickup.com/t/123kjkdqv31)).
- **A PR check for `pb_schema.json`** (`.github/workflows/pb-schema-guard.yml`, `tools/scripts/check-pb-schema-change.cjs`) on pull requests into develop. It posts a per-collection summary of the schema change and fails when the schema changes without any eco code (Markdown does not count), or loses a collection or a field: the staging sync drops a removed field with its data, and never deletes a removed collection, which stays on staging without the file describing it. Like the sync, it finds a collection by id or else by name, so a collection whose id changed under the same name is no removal, and a relation is compared through that pairing. View fields are matched by name, since PocketBase gives them new `_clone_` ids each time a view is saved. The `pb-schema` label acknowledges the schema of the head it was added at, which the run of that event records in a comment; any later run whose schema differs from that head's, as the check reads it (new view ids or a new order do not count), removes the label, even when the check passes, to be added again once the new summary is reviewed. A record written before the label's latest addition (that run was dropped, or could not write) does not count, and neither does a label with no record. A re-run of an older run stops once the head has moved on, and otherwise takes the labels the pull request has now. Runs for one pull request take turns. Every problem also shows as an annotation. Its 36 fixture tests (`tools/scripts/test-pb-schema-check.sh`) run first (META-12, [#123kjkdqv31](https://app.clickup.com/t/123kjkdqv31)).

### Fixed

- **`tools/scripts/validate-i18n-keys.cjs`** skipped every directory whose absolute path contained `node_modules`, `dist` or `.nx`, so a checkout under such a path checked no file and passed. It now looks at each directory's own name (META-12, [#123kjkdqv31](https://app.clickup.com/t/123kjkdqv31)).

## [2026-11-20] - Eco Admin: login on Angular Material, password recovery and one auth screen for both eco apps (AP-0 0.7b)

### Added

- **eco-admin password recovery**, in the new library `@plastik/eco-admin/auth/recovery`: `/recuperar-contrasenya`, `/recuperar-contrasenya-enviada` and `/restablir-contrasenya`, on the shared forms and the shared screen. The reset mail brings an administrator who asked from the panel back to the panel (AP-0 0.7b, eco-store PRV-03, [#123kjkdqcdc](https://app.clickup.com/t/123kjkdqcdc)).
- **`AUTH_SCREEN_DEFAULTS`** in `@plastik/auth/entities`: what surrounds the form of every auth view (mark, name, the line under it, the classes of the card, its foot, the way back of an installed app), said once per application. `provideEcoAdminAuthScreen()` and `provideEcoStoreAuthScreen()` provide it (AP-0 0.7b, eco-store PRV-03, [#123kjkdqcdc](https://app.clickup.com/t/123kjkdqcdc)).
- **`AuthFormFacade.error()`, `success()` and `clearError()`**, with the messages every login and every password reset share (`AUTH_LOGIN_ERRORS`, `AUTH_RESET_PASSWORD_MESSAGES`), in `@plastik/auth/entities` (AP-0 0.7b, [#123kjkdqcdc](https://app.clickup.com/t/123kjkdqcdc)).
- **`PocketBaseRequestPasswordFacadeService`** and **`PocketBaseResetPasswordFacadeService`** in `@plastik/auth/pocketbase/data-access`: the two recovery steps, written once for every PocketBase app (AP-0 0.7b, [#123kjkdqcdc](https://app.clickup.com/t/123kjkdqcdc)).
- **`eco-shake-on-error`** in `libs/eco/styles`: the card of an auth view shakes when a notice of failure appears. CSS only, off under `prefers-reduced-motion: reduce` (AP-0 0.7b, eco-store PRV-03, [#123kjkdqcdc](https://app.clickup.com/t/123kjkdqcdc)).
- **`eco_form_field`** in `libs/eco/styles`: the form field of the eco platform, loaded by eco-store and eco-admin from their global stylesheets (AP-0 0.7b, eco-store PRV-03, [#123kjkdqcdc](https://app.clickup.com/t/123kjkdqcdc)).
- **`eco_auth_card`** in `libs/eco/styles`: the fill and the hairline edge of the card of the auth views, one rule for both apps. Each app names the fill that stands apart from its page in `--eco-auth-card-background`: eco-admin its card colour, eco-store a surface role at 80%. **The storefront's card changes with it**: it gains the hairline edge in both themes, and in dark its fill goes from `surface-container-low`, darker than the page, to `surface-container-highest` (AP-0 0.7b, eco-store PRV-03, [#123kjkdqcdc](https://app.clickup.com/t/123kjkdqcdc)).
- **`provideFormlyAddons()`** in `@plastik/shared/form/util`: the `addons` wrapper and its extension on their own, for a route that wants a leading or trailing icon without the whole Formly Material set (AP-0 0.7b, [#123kjkdqcdc](https://app.clickup.com/t/123kjkdqcdc)).
- **`LoginFormConfigOptions`** for `loginFormConfig()` in `@plastik/auth/config/util`: an app changes how the two login fields look and writes no form of its own. Without options the form is the shared one (AP-0 0.7b, [#123kjkdqcdc](https://app.clickup.com/t/123kjkdqcdc)).
- **`PasswordMatchOptions`** for `passwordMatchValidator` in `@plastik/shared/form/password`: the keys of the two passwords. Without them, the keys of the profile form, as before (AP-0 0.7b, [#123kjkdqcdc](https://app.clickup.com/t/123kjkdqcdc)).
- **eco-admin translations** (`ca`, `es`): `common.form.*`, read by the shared field types, and the keys of the recovery views (AP-0 0.7b, [#123kjkdqcdc](https://app.clickup.com/t/123kjkdqcdc)).
- **`alwaysEnabled`** for `SubmitFormConfig` (`@plastik/core/entities`), read by `plastik-shared-form-feature`: the submit is never disabled, so it stays in the tab order. A submit on an invalid form sends nothing, shows the message of each field and moves the focus to the first invalid one. The three shared auth configs set it, so **every auth form of eco-store and eco-admin keeps its submit enabled** (AP-0 0.7b, [#123kjkdqcdc](https://app.clickup.com/t/123kjkdqcdc)).
- **eco-store login: a way in for visitors who are not members yet.** Under the form, «Encara no ets sòcia?», an invitation to write and the cooperative's address (`tenants.email`, now typed on `EcoStoreTenant`) as a `mailto:` link with the subject filled in (`auth.login.join.*`). It is not drawn while the cooperative has no address, and it stands in for the membership request until eco-store PRV-06 exists (AP-0 0.7b, eco-store INI-02, [#123kjkdqcdc](https://app.clickup.com/t/123kjkdqcdc)).

### Changed

- **`plastik-auth-feature`** (`@plastik/auth/feature`) is now the screen of every auth view of eco-store and eco-admin: a Material card with the mark and the name of the application, the heading of the view, the notice of how the last attempt ended, the form and the theme control. A view hands it `isLoading`, `error` and `success`; what surrounds the form (name, line under it, mark, foot, classes of the card, way back) is said once per application under `AUTH_SCREEN_DEFAULTS`, and how the card looks is CSS: the fill and the hairline edge of `eco_auth_card` (AP-0 0.7b, eco-store PRV-03, [#123kjkdqcdc](https://app.clickup.com/t/123kjkdqcdc)).
- **eco-admin login**: rebuilt like the storefront's, part for part. A route (`ecoAdminAuthLoginRoutes`) that carries the facade, the shared `loginFormConfig()` and the Formly providers; a thin view over the shared screen; no stylesheet and no hand-written `<input>`. Formly travels in the chunk of the screen, not in the main bundle (AP-0 0.7b, [#123kjkdqcdc](https://app.clickup.com/t/123kjkdqcdc)).
- **Shared auth forms** (`loginFormConfig()`, `requestPasswordFormConfig()`, `resetPasswordFormConfig()`): one look for every field. The label rests inside the field and floats with the focus or a value, each field leads with an icon, and every field keeps the room of one message line. The login fields carry a `name` and an `autocomplete` value, so a browser or a password manager can fill them. **The auth forms of eco-store change with it** (AP-0 0.7b, eco-store PRV-03, [#123kjkdqcdc](https://app.clickup.com/t/123kjkdqcdc)).
- **How an attempt ended is said inside the card, in both apps, never in a toast.** The notice takes the focus and goes away when a field is edited. **eco-store:** the login no longer raises a toast on a wrong password, and the password reset says how it ended on the screen, in place of a toast and an automatic redirect (AP-0 0.7b, eco-store PRV-03, [#123kjkdqcdc](https://app.clickup.com/t/123kjkdqcdc)).
- **eco-store recovery views** now extend the shared recovery facades and only add the activity bar (AP-0 0.7b, eco-store PRV-03, [#123kjkdqcdc](https://app.clickup.com/t/123kjkdqcdc)).
- **Reset view, both apps**, on the states of the mock «10 Superadmin/Vista Recuperació»: «Contrasenya canviada» and «Aquest enllaç ja no serveix» are drawn in place of the heading — a heading, one sentence and one filled link, with no coloured box — through the new `outcome` input of `plastik-auth-feature`, which also gives them the focus. The form goes away with either (`AuthFormFacade.canSubmit()`, new and optional): an address with no token and a refused attempt both end on the second one. The view offers the way back to `/accedir` until the password is changed, and its texts are the mock's («Tria una contrasenya nova», «Desar la contrasenya»…). A notice of `plastik-auth-feature` keeps its link under its text at every width: beside it, inside the card, the text was squeezed into a third of the line (AP-0 0.7b, eco-store PRV-03, [#123kjkdqcdc](https://app.clickup.com/t/123kjkdqcdc)).
- **Same texts in both apps** for the login and the recovery views (AP-0 0.7b, eco-store PRV-03, [#123kjkdqcdc](https://app.clickup.com/t/123kjkdqcdc)).
- **eco-admin**: the line under the name is «Tauler d'administració» / «Panel de administración» (AP-0 0.7b, [#123kjkdqcdc](https://app.clickup.com/t/123kjkdqcdc)).
- **The eco form-field look is opt-in.** `_core_input_material.scss` offers it as the mixin `material-form-field` and writes nothing out by being loaded; `eco_form_field` asks for it. Fields are 48px high through `--mat-field-height`, with a 12px outline radius, a 500-weight label and the password toggle as a 44×44 button. **The storefront's fields change with it**; `--admin-row-h` of eco-admin is now `--mat-field-height` (AP-0 0.7b, eco-store PRV-03, [#123kjkdqcdc](https://app.clickup.com/t/123kjkdqcdc)).
- **Browser bar colour** (`<meta name="theme-color">`): the theme control of `@plastik/shared/mat-theme-toggle` reads it from the stylesheet, as the computed background of `<body>`, on every theme change. No colour is written in TypeScript. **The bar of eco-store changes colour**: it now matches the page (`#ecefe5` light, `#272b22` dark) instead of a pair that matched it in neither theme (AP-0 0.7b, eco-store PRV-03, [#123kjkdqcdc](https://app.clickup.com/t/123kjkdqcdc)).
- **eco-admin**: the Material Symbols subset of `index.html` covers every icon the app draws (AP-0 0.7b, [#123kjkdqcdc](https://app.clickup.com/t/123kjkdqcdc)).
- **`field-translate`** (`@plastik/shared/form/util`) also translates `props.description` (AP-0 0.7b, [#123kjkdqcdc](https://app.clickup.com/t/123kjkdqcdc)).

### Removed

- **`@plastik/eco-store/auth/container`**: the storefront's auth container moved into `plastik-auth-feature` (AP-0 0.7b, eco-store PRV-03, [#123kjkdqcdc](https://app.clickup.com/t/123kjkdqcdc)).
- **eco-admin**: the login's own stylesheet, its fields file and the reactive form of the first login (AP-0 0.7b, [#123kjkdqcdc](https://app.clickup.com/t/123kjkdqcdc)).
- **The register link under the login, in both apps.** The panel has no public sign-up: «Vista Login» says so since its freeze (AUTH-01). The storefront's link went to `/activar-compte`, which no app serves; eco-store PRV-05b brings one for members, to `/registre` (AP-0 0.7b, [#123kjkdqcdc](https://app.clickup.com/t/123kjkdqcdc)).

### Fixed

- **Formly addons wrapper** (`@plastik/shared/form/util`): an icon addon whose `classes` held more than one class got none of them. They were passed inside a list, and Angular drops a list entry that contains a space. Every class now reaches the icon, so the two icon addons of the cart's shipping form take the colour their configuration always asked for (AP-0 0.7b, [#123kjkdqcdc](https://app.clickup.com/t/123kjkdqcdc)).
- **`password-with-visibility`** (`@plastik/shared/form/password`): the input was named twice when the field had a visible label, once by the form field and once by a screen-reader-only label. The second one is now drawn only without a visible label. The input also takes the `name` of its field (AP-0 0.7b, [#123kjkdqcdc](https://app.clickup.com/t/123kjkdqcdc)).
- **Theme control**: with the theme on `system`, a change of the operating system's scheme now repaints the browser bar (AP-0 0.7b, [#123kjkdqcdc](https://app.clickup.com/t/123kjkdqcdc)).
- **Auth views**: the line under the heading of a view broke leaving one word alone on the last line («…per restablir-la.»). Its lines are now balanced (`text-balance`), in both apps (AP-0 0.7b, eco-store PRV-03, [#123kjkdqcdc](https://app.clickup.com/t/123kjkdqcdc)).

### Notes

A field gets its look from two places and from no feature stylesheet: the eco field style (Material tokens and the inside of the password type, which no Formly option reaches) and the Formly configuration (spacing, label behaviour, addons and their classes).

The reset mail is built by one PocketBase hook, `on_password_reset.pb.js`, for both applications. It links to the panel when the request came from the panel's origin and the account is an administrator's, and to the storefront of the user's cooperative otherwise. The origin is compared with the panel's address worked out from the server settings and is never written into the link. The panel's address outside a local instance (`admin.9botiga.top`) is not deployed yet.

The script that sets the theme before the first paint, in each `index.html`, still writes the two bar colours by hand: no stylesheet exists yet to read them from. The storefront's pair is the default eco theme's, so a tenant with a theme of its own gets its colour once the app runs. `manifest.webmanifest` and `tenant-branding.ts` still say `#f8faf0`.

Open, in [#123kjkdqcee](https://app.clickup.com/t/123kjkdqcee): 48px for every eco field contradicts the 40px / 44px of the eco-admin design brief; the field style names `--eco-admin-on-surface-muted`, which eco-store does not define; the storefront's forms behind the login were not looked at with the new style, and Pa11y was not run.

A password has at most 25 characters, in every form and, with eco-store BUG-016, on the server too (ruled 2026-11-20); BUG-016 also ends the silent cut of a longer paste. llecoop, discontinued and kept as Firebase reference code, draws the reworked shared forms too and was not opened in a browser.

The production build of eco-admin weighs 768.96 kB initial: over its 700 kB warning budget, under the 900 kB error budget.

## [2026-11-20] - Task doc for the Plastikspace home (META-08)

### Added

- **Root `TASKS.md`**, the doc of the `plastikspace` task home in `tools/scripts/task-homes.json` (ClickUp list `1200240000011497`). Version 0.1 holds the META family only: META-06 to META-11, which existed only in ClickUp, and META-12 to META-24, created from the 2026-11-20 review of hook timing and of agent feedback loops, evals and guardrails. It adds an order-and-dependencies table and one short block per open task; the ClickUp ticket keeps the full scope. META-06 Phase 3 adds the rows that move here from the eco docs (META-08, [#123kjkdpqjr](https://app.clickup.com/t/123kjkdpqjr)).

## [2026-11-15] - Lint gate for the eco task docs (META-11)

### Added

- **`tools/scripts/check-task-docs.cjs`**: checks every doc in `tools/scripts/task-homes.json` for the markdownlint table rules MD055, MD056 and MD058 (an unescaped `|` in a cell breaks the column count), for blank lines between two rows of one table, and for a tasks doc and its companions declaring different `Document version`s. Specs keep their own version, and missing docs are notices (META-11, [#123kjkdqcqu](https://app.clickup.com/t/123kjkdqcqu)).
- **`yarn tasks:check`**: the doc check followed by `sync-eco-store-tasks.cjs --all --offline`, which already failed on a task with two different statuses but ran nowhere automatically. CI runs it in the lint step, and the pre-commit runs it whenever a TASKS, BACKLOG or REQUIREMENTS doc changes (META-11, [#123kjkdqcqu](https://app.clickup.com/t/123kjkdqcqu)).
- Six fixture tests in `tools/scripts/test-sync-tasks.sh`: a clean doc with a second table and a code fence passes, and an unescaped pipe, a blank row and a version mismatch each fail it (META-11, [#123kjkdqcqu](https://app.clickup.com/t/123kjkdqcqu)).

## [2026-11-15] - Single-task reader for the eco task docs (META-10)

### Added

- **`tools/scripts/task.cjs`** (`yarn task <ID>`): prints one task from the eco task docs instead of the whole file. It takes a task ID in any case, a ClickUp ID, or a row label such as `0.7` with `--home`. It prints the definition (a heading block with its sub-headings, a `- **ID**` bullet with its children, or a key-column table row as a `column : value` card), then every other line that names the ID. With no definition it exits 2 and lists the mentions or similar IDs, and it names the docs it could not find. `--ref` reads from a git ref and `--full` stops clipping long cells (META-10, [#123kjkdqcmy](https://app.clickup.com/t/123kjkdqcmy)).
- **`specs` in `tools/scripts/task-homes.json`**: `apps/eco-admin/REQUIREMENTS.md` is read by `task.cjs` only; the ClickUp sync never reads it (META-10, [#123kjkdqcmy](https://app.clickup.com/t/123kjkdqcmy)).
- Eleven fixture tests for the reader in `tools/scripts/test-sync-tasks.sh`, starting with the case that made the tool necessary: an ID that only appears in a notes cell exits 2 and shows the mention, never an empty block (META-10, [#123kjkdqcmy](https://app.clickup.com/t/123kjkdqcmy)).

## [2026-11-15] - Claude Code: smaller context and hard guards (META-09)

### Added

- **`.claude/hooks/guard.sh`**, a `PreToolUse` hook wired in `.claude/settings.json`. It blocks Edit/Write on `apps/eco-store/pocketbase/pb_schema.json` and `yarn.lock`, blocks git `commit`/`push`/`merge` that skip the Husky hooks (`--no-verify`, `commit -n` and combined short flags, `HUSKY=0`, `core.hooksPath`), and asks before killing, starting or copying the local PocketBase on :8090. Quoted text and heredoc bodies are ignored, so a commit message that mentions a flag passes (META-09, [#123kjkdqcgt](https://app.clickup.com/t/123kjkdqcgt)).
- **`skillOverrides`** in `.claude/settings.json`: the 18 design skills of the impeccable family are listed by name only, so their long descriptions no longer load in every session (META-09, [#123kjkdqcgt](https://app.clickup.com/t/123kjkdqcgt)).
- **`.claude/CLAUDE.md`**: a section saying the repo's own rules win over a generic skill, with the first known conflict (`angular-forms` recommends Signal Forms; the repo uses Formly with `mat-form-field`), and a section describing the guards (META-09, [#123kjkdqcgt](https://app.clickup.com/t/123kjkdqcgt)).

### Changed

- **Root `CLAUDE.md`** goes from 61.6 KB to 24.0 KB: the `autoskills` block, which repeated the skill list Claude Code already injects and pointed at 12 unlinked skills, is replaced by a short `## Skills` section. The project counts that went stale are gone, three file names are fixed (`.cz-config.cjs`, `decorate-angular-cli.cjs`, `validate-i18n-keys.cjs`), and the line about the nonexistent `jest.preset.js` is dropped (META-09, [#123kjkdqcgt](https://app.clickup.com/t/123kjkdqcgt)).

### Notes

The hook command uses `$CLAUDE_PROJECT_DIR`, which is the main checkout: a session started in a worktree runs the main checkout's `guard.sh`, so the guards are live everywhere only once this is on `develop`. Without `jq` the hook warns and lets every call through.

## [2026-11-11] - Eco Admin: application base and password login (AP-0 0.7, part 1 of 3)

### Added

- **Login screen** at `/accedir`, in the new library `@plastik/eco-admin/auth/login`: own markup on a typed reactive form, a 44×44 password toggle, a submit that stays focusable while it works (`aria-disabled`), and an error block that takes the focus. A wrong password and a store member's account each get their own message; neither raises a toast (AP-0 0.7, [#123kjkdp4kw](https://app.clickup.com/t/123kjkdp4kw)).
- **`@plastik/eco-admin/auth/data-access`**: the admitted roles (`TENANT_ADMIN`, `GLOBAL_ADMIN`), the home of each (`ecoAdminHomeFor`), `ecoAdminSessionGuard`, `ecoAdminAnonymousGuard` and `resolveReturnUrl`, which accepts only a local path as the place to go back to (AP-0 0.7, [#123kjkdp4kw](https://app.clickup.com/t/123kjkdp4kw)).
- **Application base of eco-admin**: PocketBase, translations (`ca`, `es`; ICU; `localStorage['eco-lang']`), the theme applied before the first paint (`localStorage['eco-theme']`), Manrope, the admin-only style variables, toasts, the skip link and the page title «{view} · Eco Admin» (AP-0 0.7, [#123kjkdp4kw](https://app.clickup.com/t/123kjkdp4kw)).
- **Provisional page** behind the session, with a way to sign out, so the login can be tried by hand before the shell exists (AP-0 0.7, [#123kjkdp4kw](https://app.clickup.com/t/123kjkdp4kw)).
- **`cy.loginAs(role)`** in `eco-admin-e2e`: opens a session through the PocketBase API of the local instance, with credentials read from `CYPRESS_ECO_ADMIN_<ROLE>_EMAIL` / `_PASSWORD` and kept out of the command log. `cypress.env.json` is now ignored by git (AP-0 0.7, [#123kjkdp4kw](https://app.clickup.com/t/123kjkdp4kw)).
- **`notifyOnFailure`** option in `PocketBaseLoginOptions` (`@plastik/auth/pocketbase/data-access`). `false` keeps the store from raising its toast when a login fails, for a screen that shows the error itself. The default is unchanged, and so is eco-store (AP-0 0.7, [#123kjkdp4kw](https://app.clickup.com/t/123kjkdp4kw)).
- **`apps/eco-admin/README.md`**, and the eco-admin row in the applications table of the root README (AP-0 0.7, [#123kjkdp4kw](https://app.clickup.com/t/123kjkdp4kw)).

### Changed

- **eco-admin routes**: `/accedir`, `/` and a wildcard replace the empty table of the scaffold. Pa11y now checks `/accedir` too, and the Cypress suite checks that a visitor without a session lands on the login screen (AP-0 0.7, [#123kjkdp4kw](https://app.clickup.com/t/123kjkdp4kw)).

### Fixed

- **`PocketBaseAuthService.loggedIn`** (`@plastik/auth/pocketbase/data-access`) kept its first answer for ever: it was a `computed` over `authStore.isValid`, a plain getter that no signal tracks. It is now a signal that follows the SDK auth store, and `pocketBaseUserProfileStore.checkAuth()` reads the session afresh through the new `refreshLoggedIn()`, so a token that expires by the clock is seen too. eco-store calls `checkAuth()` once, at start, and never met the defect; the eco-admin guards call it on every navigation, and a correct login left the visitor on `/accedir` (AP-0 0.7, [#123kjkdp4kw](https://app.clickup.com/t/123kjkdp4kw)).
- **`mockPocketBase`** (`@plastik/core/api-pocketbase/testing`): its `authStore` gains `onChange`, which the auth service now subscribes to (AP-0 0.7, [#123kjkdp4kw](https://app.clickup.com/t/123kjkdp4kw)).

### Notes

The guards are eco-admin's own. The shared ones send a signed-in visitor to `/` and a visitor of the wrong role to `/` as well, so a stored session of a store member would bounce between the two routes for ever. These close such a session before they redirect.

The route table is temporary. `/tauler` and `/cooperatives` do not exist until the shell lands: the login's navigation falls through the wildcard to the provisional page, and a deep link loses its `returnUrl` on the way.

The frozen login mock is followed except where the schema or the repository disagree with it: no «forgot password» link (no route behind it), no link to the store (the admin does not know the store's domain), and the landmark is `mainContent`, the fragment the shared skip link already uses. A login that asks for a second step gets a plain message; the emailed-code step is the third part of this row.

## [2026-11-11] - Eco Admin: tenant-context store for the signed-in administrator (AREF-03)

### Added

- **`ecoAdminTenantContextStore`** in `@plastik/eco-admin/tenant-context`: a root Signal Store holding the tenant of the signed-in tenant administrator. State `tenant`, `status` and `hasCycles`; derived `tenantId`, `hasTenant`, `tenantName`, `isContinuous` and `hasCyclesSection`. It follows the session by itself: it loads on sign-in or on a restored session and empties on logout (AP-0 0.6 · AREF-03, [#123kjkdp4kr](https://app.clickup.com/t/123kjkdp4kr)).
- **`hasCyclesSection`**: `false` only for a continuous tenant that holds no cycle, the «Operating modes» rule of the design brief. A tenant with an order window never asks `order_cycles`; a continuous one asks for a single id. While the answer is unknown the section stays (AREF-03, [#123kjkdp4kr](https://app.clickup.com/t/123kjkdp4kr)).
- **`ecoAdminTenantContextGuard`**: holds a navigation until the store is settled and always returns `true`. It waits, it never blocks (AREF-03, [#123kjkdp4kr](https://app.clickup.com/t/123kjkdp4kr)).
- **`@plastik/eco-admin/tenant-context/testing`**: path alias for `mockEcoAdminTenantContextStore`, kept out of the library build (AREF-03, [#123kjkdp4kr](https://app.clickup.com/t/123kjkdp4kr)).

### Changed

- **`@plastik/eco-admin/tenant-context`** no longer exports the scaffold's placeholder type alias; it exports the store, the guard and the types `EcoAdminTenantContextState` and `EcoAdminTenantContextStatus` (AREF-03, [#123kjkdp4kr](https://app.clickup.com/t/123kjkdp4kr)).

### Notes

A global administrator has no tenant context. `users.tenant` is a required field, so their record carries a tenant too; the store decides by role and ignores it. The «selector for the global administrator» half of the original AREF-03 wording was dropped by AQ-04 and is not built.

A load that fails leaves `status` at `error` without a notification, and the next `load()` retries. A reload keeps the record it had, also when it fails. An answer is written only while its request is still the running one, so nothing from a previous user or a superseded reload reaches the store. Both requests opt out of the SDK's auto-cancellation (`requestKey: null`), which keys on method and path alone and would let a future Cicles list abort the cycle lookup.

Nothing consumes the store yet, and it has not run against a live PocketBase: eco-admin provides `POCKETBASE_INSTANCE` from AP-0 0.7 on.

## [2026-11-11] - Eco: shared token base in `libs/eco/styles` and the AQ-22 secondary colour (AREF-09)

### Added

- **`libs/eco/styles`** (project `eco-styles`, `scope:eco` + `type:util`): a styles-only library with one file, `src/_eco_tokens.css`, the Material 3 token base of the eco platform. No TypeScript, no path alias, no targets; `project.json` is hand-written because no generator produces a styles-only library (AP-0 0.6b · AREF-09, [#123kjkdp4kt](https://app.clickup.com/t/123kjkdp4kt)).
- **`eco-admin`**: loads `eco_tokens`, so it ships the brand palette for the first time. Its stylesheet had no `--mat-sys-*` colour role before (AREF-09, [#123kjkdp4kt](https://app.clickup.com/t/123kjkdp4kt)).

### Changed

- **`apps/eco-store/src/styles/eco-store-theme.css`** moved to `libs/eco/styles/src/_eco_tokens.css` with `git mv`, byte-identical, and `styles.scss` loads it as `eco_tokens` in the same position. The production stylesheet of the storefront is byte-identical before and after the move (AREF-09, [#123kjkdp4kt](https://app.clickup.com/t/123kjkdp4kt)).
- **`apps/eco-store/project.json`** and **`apps/eco-admin/project.json`**: `libs/eco/styles/src` joins `stylePreprocessorOptions.includePaths`, and both declare `"implicitDependencies": ["eco-styles"]`. A Sass include path creates no edge in the Nx project graph, so without that line `nx affected` would skip both apps when a token changes.
- **`secondary` colour (AQ-22)**: the seed moves from `#749E5D` to `#4c825f`, a leaf green at OKLCH hue 155, 15° away from `primary` where it sat 2° away. 26 lines of `_eco_tokens.css` change, all of them `secondary`: the `50`–`950` palette, the eight colour roles and their six high-contrast values. **The storefront changes colour** wherever it uses a `secondary` role, in light, dark and high contrast (AREF-09, [#123kjkdp4kt](https://app.clickup.com/t/123kjkdp4kt)).

### Notes

The AQ-22 change was ruled on 2026-09-08 and the eco-admin documents recorded it as applied at design round 33. It never reached any branch: the patched file existed only as an unreferenced git object. It lands here in its own commit, so it can be reverted without undoing the move.

Nx module boundaries do not cover this library. `includePaths` is build configuration, not a TypeScript import, so an app outside the eco family that added `libs/eco/styles/src` would build without a warning. The rule is held by review.

## [2026-11-11] - Auth: roles, role guard and second-factor login in the PocketBase data-access library (AREF-06)

### Added

- **`pocketBaseUserProfileStore`**: two computed signals, `isTenantAdmin` and `isGlobalAdmin`, read from the `role` of the signed-in user (AP-0 0.5 · AREF-06, [#123kjkdp4kq](https://app.clickup.com/t/123kjkdp4kq)).
- **`pocketBaseRoleGuard(roles, options?)`**: a guard factory that lets through only signed-in users holding one of `roles`. A visitor with no session goes to `options.loginUrl` (default `/accedir`); a signed-in user with another role goes to `options.redirectTo` (default `/`). It never closes the session (AREF-06, [#123kjkdp4kq](https://app.clickup.com/t/123kjkdp4kq)).

- **Second factor by emailed code** (AQ-05). `PocketBaseAuthService` gains `requestOtp(email)` and `loginWithOtp(otpId, code, mfaId)`. The store gains the `loginChallenge` state and three methods: `requestLoginCode()` (first send and resend), `verifyLoginCode(code, options?)` and `cancelLoginChallenge()`. `login()` resolves `'mfa-required'` when PocketBase answers the password with a 401 carrying `mfaId`, and does not request the code itself. Nothing calls the flow yet: the screen is AP-0 0.7 (AREF-06, [#123kjkdp4kq](https://app.clickup.com/t/123kjkdp4kq)).
- **`verifyLoginCode()` outcomes**: `'authenticated'`, `'role-rejected'`, `'invalid-code'`, `'too-many-attempts'`, `'challenge-expired'` and `'failed'`. The last three come from a run against a local PocketBase 0.36 with `otp` and `mfa` enabled, not from the documentation: a sixth check within three minutes gets a 429 even with the right code, and an expired pending login burns the code and answers the same 400 as a wrong code, with a different message (AREF-06, [#123kjkdp4kq](https://app.clickup.com/t/123kjkdp4kq)).
- **Test mocks**: `requestOTP` and `authWithOTP` in `mockPocketBase` (`@plastik/core/api-pocketbase/testing`); the new signals and methods in `mockPocketBaseUserProfileStore`.

### Changed

- **`pocketBaseUserProfileStore.login()`**: takes an optional `{ allowedRoles }` and resolves to a `PocketBaseLoginOutcome` (`'authenticated' | 'mfa-required' | 'role-rejected' | 'failed'`), where it resolved to nothing before. When the role of the authenticated record is outside `allowedRoles`, the store clears the token PocketBase has just saved, never sets `isAuthenticated`, and resolves `'role-rejected'` with no toast: the message belongs to the calling screen. Called without `allowedRoles` it behaves as before, so the eco-store login is untouched (AREF-06, [#123kjkdp4kq](https://app.clickup.com/t/123kjkdp4kq)).

### Notes

The `users` collection still has `otp` and `mfa` disabled (B-34), so no login asks for a code today. Once B-34 turns them on with `mfa.rule = role != 'PARTNER'`, an administrator signing in through the eco-store storefront will get `'mfa-required'` there too, and the storefront has no screen for the code.

`'challenge-expired'` is read from the text of the server message, because the status and the body are the same as for a wrong code. If PocketBase rewords it, the outcome degrades to `'invalid-code'`.

## [2026-11-11] - Eco: promote the eco-store entities to `libs/eco/entities` (AREF-01)

### Changed

- **`libs/eco/entities`**: now holds the eco domain entities (tenant, product, product category, cart, order), so `eco-admin` can import them through `@plastik/eco/entities`. The five files (`cart.ts`, `order.ts`, `product.ts`, `productCategory.ts`, `tenant.ts`) moved from `libs/eco-store/core/entities/src` with `git mv` and are byte-identical: no type was renamed and no export was added or dropped. The `EcoEntitiesPlaceholder` type from the scaffold is gone (AP-0 0.3 · AREF-01, [#123kjkdp4kn](https://app.clickup.com/t/123kjkdp4kn)).
- **`libs/eco-store/core/entities`**: reduced to a compatibility re-export, `export * from '@plastik/eco/entities'`. The `@plastik/eco-store/entities` alias and the `eco-store-entities` project stay, so the 43 eco-store files that import the alias are untouched. New code imports from `@plastik/eco/entities`. This is the first `scope:eco-store` → `scope:eco` import in the workspace (AREF-01, [#123kjkdp4kn](https://app.clickup.com/t/123kjkdp4kn)).
- **`libs/eco-admin/core/tenant-context`**: its placeholder type is now an alias of `EcoStoreTenant`, not of the removed `EcoEntitiesPlaceholder`. It is still a placeholder until AREF-03, and it keeps the `eco-admin-tenant-context` → `eco-entities` edge in the project graph (AREF-01, [#123kjkdp4kn](https://app.clickup.com/t/123kjkdp4kn)).
- **`libs/eco/entities/README.md`** and **`libs/eco-store/core/entities/README.md`**: the first replaces the generator text with the real contents and importers; the second now describes the re-export. Its old text listed an `EnvironmentConfiguration` export and a re-export of the PocketBase base types, and the library had neither.

### Build

- **`libs/eco/entities/tsconfig.lib.json`**: `composite: true` plus the three project `references` the entities need (`libs/core/entities`, `libs/shared/util/entities`, `libs/shared/util/latinize`), moved here from the eco-store library. **`libs/eco-store/core/entities/tsconfig.lib.json`** now references only `libs/eco/entities/tsconfig.lib.json`. Without the reference the editor reports TS6307 on the re-export, because that project is `composite` and four eco-store libraries reference it.

### Notes

The re-export has no removal date. No task covers rewriting the 43 imports to `@plastik/eco/entities` and deleting `eco-store-entities`.

There is no order-cycle type in the promoted set: REQUIREMENTS §7.2 lists "cycle types" under AREF-01, but eco-store never had one. It is created with the first feature that needs it.

## [2026-11-07] - Eco Store: META-08 task-row maintenance (stale ClickUp IDs, audit rows, status drift)

### Added

- **`apps/eco-store/TASKS.md` → rows for the 2026-10-31 audit tickets**: PRV-05b-C (`123kjkdp22t`) in PRV Pending, SEC-09 (`123kjkdp22u`) and SEC-10 (`123kjkdp22v`) in the Security table, BUG-011 (`123kjkdp22w`) and BUG-012 (`123kjkdp22x`) in the Bugs table. The tickets existed in ClickUp but in no doc; the META-07 baseline listed them as only in ClickUp (META-08, [#123kjkdpqjr](https://app.clickup.com/t/123kjkdpqjr)).
- **`apps/eco-store/TASKS.md` → BUG-015 and BUG-016**: tickets and rows for the two confirmed findings of the 2026-07-21 audit note, which had none. BUG-015 (`123kjkdpxvy`): `phoneValidator` rejects `+34`, spaced and non-Spanish numbers on `user_addresses.phone` and `users.phone`. BUG-016 (`123kjkdpxvz`): password inputs cap at 25 characters and silently truncate pastes. Both are shared with llecoop. Tickets and rows only; no code change (META-08, [#123kjkdpqjr](https://app.clickup.com/t/123kjkdpqjr)).

### Changed

- **`apps/eco-store/TASKS.md` and `apps/eco-store/BACKLOG.md`**: 25 stale ClickUp IDs in TASKS and 18 in BACKLOG re-pointed to the live re-created tickets (`86c9uq…`); history rows keep the old IDs. The duplicate open rows of PRV-05b-A and PRV-05b-B are gone, leaving condensed ✅ rows in PRV Done. The `x-bypass-hooks` note now points to BUG-012, and the audit note's phone and password bullets to BUG-015 and BUG-016. Both docs bumped to v0.54 in lockstep (META-08, [#123kjkdpqjr](https://app.clickup.com/t/123kjkdpqjr)).

### Fixed

- **`apps/eco-store/TASKS.md` → status drift**: PRV-08 and PRV-09 🔄 → 📋 and moved to PRV Pending (neither has a branch or commits; ClickUp has PRV-08 in to do, PRV-09 and UI-04 in backlog); UI-04 🔄 → 📋, its row now says only the `eco-footer` shell exists; VAL-01 🔄 → 🧪, since Q-13 is still open. The password note no longer claims the 25-character cap locks members out at their next login: register, login, reset and `newPassword` all cap at 25, so the truncation is consistent (META-08, [#123kjkdpqjr](https://app.clickup.com/t/123kjkdpqjr)).

## [2026-11-04] - Workspace: generalize the TASKS.md ↔ ClickUp sync across task homes (META-07)

### Added

- **`tools/scripts/task-homes.json`**: one config for the four task homes (Eco Store, Eco Admin, Eco Shared, Plastikspace). Each home pairs its doc and companion docs with a ClickUp list, and the file also lists the 37 ID families plus the families to skip (`G`, `Q`, `AP`, `D`). A home whose `listId` is `null` is checked against its doc only; all four homes have a list today. The script and `/sync-eco-store-tasks` read only this file (META-07, [#123kjkdpqjp](https://app.clickup.com/t/123kjkdpqjp)).
- **`tools/scripts/test-sync-tasks.sh`** → `yarn tasks:test`, now run in CI's "Lint Affected" step: 31 tests on throwaway repos with `--offline` and `--clickup-fixture`, so they need no token and no network. One test fails when a configured doc is missing from `.prettierrc`, `.markdownlint-cli2.yaml` or the pre-commit task-doc regex (META-07, [#123kjkdpqjp](https://app.clickup.com/t/123kjkdpqjp)).

### Changed

- **`tools/scripts/sync-eco-store-tasks.cjs`**: generalized from eco-store only to every home in `task-homes.json` (`--home <key>`, `--all`). The old parser missed several ID shapes and reported drift that did not exist. It now reads:
  - both ClickUp ID formats, `86…` (9 characters) and the newer `123…` (11), so a short git SHA in backticks is not read as a ticket;
  - the `B` family, suffixed IDs (`PRV-05b-A`) and ID lists (`B-02/03`);
  - while ignoring noise like `UTF-8` or `WK33-2026`.

  It adds checks across homes: a row whose ticket is in another home's list, one task in two homes, one task stated open in one place and closed in another, and referral lines (``→ **ID** · `cu` · Home (doc)``) with no row behind one of their IDs. A ClickUp ID that appears only in prose, outside any row (the ticket of question Q-15, say), still claims its ticket: it is listed as a notice, not as drift. New flags: `--ref` (read the docs at a git ref, tolerating docs not created yet), `--offline`, `--clickup-fixture`, `--json`, `--root` and `--config`. `❌` now counts as closed; the old script had no mapping for it. The script stays read-only and keeps its name, so `/sync-eco-store-tasks` still works (META-07, [#123kjkdpqjp](https://app.clickup.com/t/123kjkdpqjp)).

- **`.prettierrc`** and **`.markdownlint-cli2.yaml`**: register `libs/eco/TASKS.md` and the repo-root `TASKS.md`, the docs of the Eco Shared and Plastikspace homes. The Prettier entry is `./TASKS.md`, because a pattern without a slash matches the basename at any depth: a bare `TASKS.md` would also have applied `proseWrap: "never"` to every nested `TASKS.md` (META-07, [#123kjkdpqjp](https://app.clickup.com/t/123kjkdpqjp)).
- **`.husky/pre-commit` → task-doc guard**: now covers every task doc, not only eco-store's: `apps/eco-store/{TASKS,BACKLOG}.md`, `apps/eco-admin/TASKS.md`, `libs/eco/TASKS.md` and the root `TASKS.md`. **Behaviour change**: a commit that mixes `apps/eco-admin/TASKS.md` with non-Markdown files is now rejected; `ALLOW_BACKLOG_MIX=1` still bypasses it. The split instructions now restore the docs with `git checkout 'stash@{0}' -- <docs>` and `git stash drop`, not `git stash pop`. A pathspec stash records the whole working tree, so popping it after the code commit would reapply changes that are already committed (META-07, [#123kjkdpqjp](https://app.clickup.com/t/123kjkdpqjp)).
- **`.claude/commands/sync-eco-store-tasks.md`**: rewritten around the homes config. It covers the new flags, the report sections and finding types, the referral format, how to add a home, and the rule that no tickets are created from only-in-TASKS rows before the baseline run. The hardcoded list ID is gone (META-07, [#123kjkdpqjp](https://app.clickup.com/t/123kjkdpqjp)).

## [2026-11-01] - Eco Store: repair and compact the TASKS/BACKLOG tables

### Fixed

- **Version-history table in `apps/eco-store/TASKS.md` and `apps/eco-store/BACKLOG.md`**: row 0.39 (2026-07-21) carried an unescaped double pipe inside a code span, which split the table into 5 columns against a 3-column header, so GitHub rendered the whole version history as one paragraph. The pipes are now escaped and the text Prettier had mangled is restored ([#86c99dev0](https://app.clickup.com/t/86c99dev0)).
- **Phase-7 table in `apps/eco-store/BACKLOG.md`**: a blank line after row 7.35 (since v0.32) detached rows 7.36–7.53, which rendered as a paragraph instead of 18 table rows. Removed. Both documents bumped to v0.52 in lockstep; no task content changes ([#86c99dev0](https://app.clickup.com/t/86c99dev0)).

### Changed

- **`.prettierrc`**: the `proseWrap: "never"` override from the eco-admin entry below now also covers `apps/eco-store/TASKS.md` and `apps/eco-store/BACKLOG.md`, which shrinks TASKS 240 KB → 106 KB and BACKLOG 174 KB → 73 KB. Every table cell is identical; the only other change is that each file's two-line intro blockquote joins into one line, which renders the same ([#86c99dev0](https://app.clickup.com/t/86c99dev0)).

## [2026-11-01] - Eco Admin: stop Prettier padding the planning-doc tables

### Changed

- **`.prettierrc` → new `overrides` entry for `apps/eco-admin/TASKS.md` and `apps/eco-admin/REQUIREMENTS.md`**: `proseWrap: "never"`. In Prettier 3.8 a markdown table is always padded to its widest cell unless `proseWrap` is `"never"`, which prints tables wider than `printWidth` without padding. One 52.7 KB notes cell was padding all 41 design rows of TASKS.md to ~56 KB each.
- **`apps/eco-admin/TASKS.md`** 2.9 MB → 193 KB and **`apps/eco-admin/REQUIREMENTS.md`** 447 KB → 145 KB, reformatted only: every table cell and every non-table line is byte-identical after trimming, and the rendered output does not change. No document version bump.
- The files were large enough to stall VS Code's extension host (trailing-spaces, markdown-all-in-one, color-highlight), which froze the Source Control view; any edit to the widest cell also rewrote every row of the table in git.
- Out of scope on purpose: `DESIGN-REVIEWS.md` (only 19% padding, and `"never"` would join ~1,440 hand-wrapped prose lines) and the eco-store `TASKS.md`/`BACKLOG.md` (`BACKLOG.md` first needs the stray blank line after row 7.35 removed, or `"never"` would merge the 15 rows below it into one line).

## [2026-11-01] - Eco Store: migrate PocketBase staging hooks deploy from FTP to SFTP (OPS-03)

### Fixed

- **`.github/workflows/pocketbase-schema.yml` → hooks-deploy step**: PockHost retired plain FTP (port 21) for SFTP-only, key-based access, so the schema-sync workflow's final "Deploy Hooks" step began failing with `ECONNREFUSED …:21` on every run (the preceding rule-sync step kept succeeding, so schema changes still reached staging — only `pb_hooks` uploads broke). Replaced `SamKirkland/FTP-Deploy-Action@v4.3.5` (password over FTPS) with `wlixcc/SFTP-Deploy-Action@v1.2.6` (SSH key over SFTP): `port: 2222`, `ssh_private_key` from the new `POCKETBASE_STAGING_SFTP_KEY` secret, `sftp_only: true` (PockHost exposes the SFTP subsystem only — no shell), uploading `pb_hooks/*` to `/eco-botiga/pb_hooks`. The former `POCKETBASE_STAGING_SFTP_PASSWORD` secret is now unused and can be deleted. OPS-03, [#123kjkdp4ht](https://app.clickup.com/t/123kjkdp4ht).
- **Behaviour change (intended, worth noting)**: `wlixcc/SFTP-Deploy-Action` leaves `delete_remote_files` at its default `false`, so a hook file removed or renamed in the repo now stays live on staging until deleted by hand — the old action's remote-sync bookkeeping is not carried over. Flipping `delete_remote_files` to `true` would also delete anything under `/eco-botiga/pb_hooks` that isn't in the repo, so it must not be enabled without first diffing the live directory against the repo.
- **SFTP deploy key lost its trailing newline**: the first SFTP run failed with `Load key "../private_key.pem": error in libcrypto` + `Permission denied (publickey)`. `gh secret set` strips trailing `\r\n` from stdin and the action writes the key with `printf "%s"`, so OpenSSH got a key with no newline after the `END` marker and rejected it. `ssh_private_key` is now a YAML block scalar, which appends that newline whatever way the secret was set (a second newline is harmless, checked locally). Added a comment forbidding `delete_remote_files: true`: `/eco-botiga/pb_hooks` also holds PockHost's own `_ph_*.js` files. `POCKETBASE_STAGING_SFTP_PASSWORD` has been deleted. OPS-03, [#123kjkdp4ht](https://app.clickup.com/t/123kjkdp4ht).

## [2026-10-31] - Eco Store: scope tenant-admin `users` management to PARTNER accounts (PRV-05b-B)

### Security

- **`apps/eco-store/pocketbase/pb_schema.json` → `users.manageRule`, `users.updateRule`, `users.deleteRule`**: the `TENANT_ADMIN` branch of each rule gains `&& role = "PARTNER"`. PRV-05b-A (merged in #1529) closed role/tenant self-promotion but left the tenant-admin branch matching **every** same-tenant account regardless of that account's role — so a `TENANT_ADMIN` could still manage, update or delete another `TENANT_ADMIN`, or a `GLOBAL_ADMIN` that shared its tenant. `manage` is the sharp edge: it resets a password without `oldPassword` and writes `email`/`verified` directly, i.e. full takeover of a peer or senior account inside the tenant. Scoping all three rules to `role = "PARTNER"` leaves a tenant admin able to administer only the partner members of its own tenant. Verified on the shared local PocketBase instance (3 tenants) with throwaway accounts: 28/28 regression checks, a 4-agent adversarial pass, and a 35-attack residual probe (field modifiers `role-`/`+role`/`role+`, value shapes `null`/`[]`/array, key-casing, multipart `@jsonPayload`, `/api/batch`) — every escalation leaves the stored `role`/`tenant` unchanged, while the legitimate TA-manages-PARTNER path still returns `200`/`204`.
- **Side effect (intended)**: the guard also removes a tenant admin's power over its **own** record through the tenant-admin branch (its own role is `TENANT_ADMIN`, not `PARTNER`). Self-service is unaffected — the `id = @request.auth.id` branch still allows a tenant admin to edit its own profile (name update and password change through the `oldPassword` flow both verified `200`). What a TA loses is direct self-`manage`: setting its own password with no `oldPassword`, or writing `email`/`verified` directly, now returns `400` — the password path moves to the `oldPassword` flow and email to PocketBase's separate request-email-change endpoint, neither of which this rule touches. No current UI is affected — eco-store is a public storefront with no tenant-admin surface, and eco-admin is still an AP-0 scaffold.
- **Forward caveat (AQ-18)**: eco-admin REQUIREMENTS AQ-18 proposes a future «Equip» section where a tenant admin creates/disables co-`TENANT_ADMIN` accounts within its own tenant. The `role = "PARTNER"` guard deliberately blocks that today; whoever implements AQ-18 must re-widen the tenant-admin branch (e.g. `(role = "PARTNER" || role = "TENANT_ADMIN")`) **with** a last-admin guard and disable-not-delete semantics. This guard is a security floor, not the final access model.
- Hardens the same §5.2 `users`-rule trust blocker that eco-admin's authorization model depends on: PRV-05b-A (gate G-01) closed self-promotion; this closes same-tenant peer/senior takeover. ClickUp `123kjkdp22r`.

## [2026-10-31] - Eco Store: close `users` role/tenant privilege escalation (PRV-05b-A)

### Security

- **`apps/eco-store/pocketbase/pb_schema.json` → `users.createRule`**: `""` → `null` (superuser only). The empty rule allowed an anonymous `POST /api/collections/users/records` with an arbitrary `role` and `tenant`, i.e. anyone could mint a `GLOBAL_ADMIN`. Closing it outright is safe today: no registration route exists and `PocketBaseAuthService.register()` has no callers. PRV-05b later replaces `null` with its gated allow-list / `OPEN` rule.
- **`users.updateRule`**: `@request.body.role:isset = false && @request.body.tenant:isset = false` on the self branch **and** the `TENANT_ADMIN` branch. The self branch had no body constraints, so any member could PATCH its own `role`/`tenant`; the `TENANT_ADMIN` branch matches the admin's own record too, and a tenant admin self-promoted in testing. Stricter than the PRV-05b spec, which guarded only the self branch; AQ-20 (delivery volunteers are tenant admins) makes the second guard necessary. Verified locally: four escalation attempts rejected, four legitimate profile updates still `200`.
- This is the eco-admin hard gate **G-01** (eco-admin REQUIREMENTS §5.2): eco-admin must not reach a shared environment before it lands.

### Removed

- **`apps/eco-store/public/styles/eco-store-theme.css`**: a byte-identical copy of `src/styles/eco-store-theme.css` that nothing references (no `<link>` in `index.html`, no code import; the styles target bundles only `src/styles/styles.scss`, and `includePaths` does not cover `public/`). The `public/` assets glob shipped it in every build, ~20 KB never requested, and the round-33 secondary reseed had to be applied to both copies by hand. AREF-09 (shared token base) is the structural fix.

### Docs

- **`apps/eco-store/TASKS.md` / `BACKLOG.md` (v0.49)**: PRV-05b-A filed as its own row (ClickUp `123kjkdp1w7`, subtask of PRV-05b); PRV-05b's ClickUp ID corrected from the unresolvable `86c8cjgha` to `86c9uq9vb`; **BUG-010** filed (ClickUp `123kjkdp1wa`) — `orders.tax` carries `max: 100` but holds a euro amount, so any order with more than 100 € VAT is rejected at checkout. The finding dates from 2026-08-15 but only ever lived in an unmerged worktree.

## [2026-08-30] - Eco Admin: application scaffold and `scope:eco` product-family boundary (AP-0 0.1 + 0.2)

### Added

- **`apps/eco-admin` + `apps/eco-admin-e2e`**: the seventh application in the workspace, a CSR SPA (REQUIREMENTS §6 — _"SPA, no SSR (internal tool; no SEO)"_), generated with `@nx/angular:application` on the `@angular/build:application` builder. Serves on **port 4204** (4200-4203 were taken by eco-store, llecoop, nasa-images and plastikaweb). Prefix `eco-admin`, `lang="ca"`, tagged `scope:eco-admin` + `type:app`. Two generator defaults had to be overridden by hand: `nx.json` still declares `unitTestRunner: "vitest"`, which is **not a valid value** in `@nx/angular` v22.7.1 (the choices are `vitest-angular`, `vitest-analog`, `jest`, `none`), so the app and every lib were generated with an explicit `--unitTestRunner=vitest-analog` — the one that yields the `@nx/vitest:test` target the other four apps and 180 libs use — and `@nx/angular:library` did **not** inherit `style: scss` from `nx.json` (only `:application` and `:component` declared it), so it silently writes `.css`, which `--style=scss` prevents. Both generator defaults in `nx.json` are fixed here — `unitTestRunner` on `:application` and `:library` now reads `vitest-analog`, and `:library` gains `style: scss` — so the next generation needs neither flag. `@nx/angular:library` still has no way to skip the component it scaffolds; for an entity or util lib the whole `src/lib/` directory has to be deleted afterwards.
- **`libs/eco/entities` and `libs/eco-admin/core/{entities,tenant-context,layout-config}`**: only the four libraries AP-0 actually consumes, not the ~20-lib tree of REQUIREMENTS §7.3 — empty libs cost a lint and a test target each on every `nx affected` run. All four carry a placeholder type behind their alias rather than an empty barrel, because an empty `index.ts` behind a `tsconfig.base.json` path is a no-op for both lint and typecheck and would leave the new aliases untested. `layout-config` is `type:data-access`, not `type:util`: eco-admin's `VIEW_CONFIG` is role-partitioned **and** domain-conditional (DESIGN-BRIEF §3.10 — «Cicles» appears and disappears with the tenant's cycle mode), so it must read the tenant-context store, which `type:util → [type:util, type:entity]` forbids.
- **`.github/workflows/eco-admin-pa11y.yml`** and the `preeco-admin:a11y` / `eco-admin:a11y` / `eco-admin:a11y:run` script trio, plus `apps/eco-admin/.pa11yci.json`. `ci.yml` needed **no** edit at all: it is entirely `nx affected`, with `llecoop-firebase` as its single hard-coded project name, so lint, test and build pick the new app up on their own. The deploy workflow is deliberately **not** here — `admin.9botiga.top` has no host decided in any document, and REQUIREMENTS §5.2 forbids deploying eco-admin to any shared environment until the eco-store gate PRV-05b-A lands.

### Changed

- **`.eslintrc.json`**: `scope:eco` and `scope:eco-admin` join the `@nx/enforce-module-boundaries` matrix, and `scope:eco` is added to `scope:eco-store`'s allow-list (REQUIREMENTS §7.2 / AREF-08). `scope:eco` is a **new third tier** between `scope:shared` and the app scopes: the eco platform's shared domain layer, importable by eco-store and eco-admin and by nobody else. These rows had to ship with the scaffold rather than in a follow-up, because a tag with no matching `sourceTag` row is covered only by the `* → *` wildcard — it is _unenforced_, the exact opposite of the intent — and because the first promotion (AREF-01) would otherwise break eco-store's own lint the moment it imports from `libs/eco/entities`. Note that the seal against llecoop, nasa-images and plastikaweb needs no rule: their allow-lists are closed and simply never name `scope:eco`. Note also that **every library needs both a `scope:*` and a `type:*` tag** — the rules are ANDed and the `type:app` row lists no app scope, so a scope-only lib cannot be imported by any app.
- **`libs/shared/notification/entities/project.json`**: retagged `scope:core` → `scope:shared`, where it lives (AREF-08 housekeeping). Safe by construction: it is `type:entity`, and `scope:core`, `scope:shared` and every app scope permit both tags, so no existing importer changes.
- **`libs/core/table-with-filtering/project.json`**: `sourceRoot` pointed at `libs/core/layouts/feature/table-with-filtering/src`, a path that does not exist; corrected to `libs/core/table-with-filtering/src`.
- **`CLAUDE.md`**: the alias examples said `@plastikspace/...`, a prefix used **zero** times in the repo against 182 uses of `@plastik/` — corrected, along with the stale project counts (6 apps / 137 libs → 7 / 180) and the scope documentation, which now covers the product-family tier and the both-tags requirement.

### Removed

- **`apps/eco-admin-e2e/src/support/{commands.ts,app.po.ts}`**: the Cypress generator's placeholder `login` command and `getGreeting` page object. The former `console.log`ed a parameter named `password`, which CodeQL reports as `js/clear-text-logging` at **high** severity — not a false positive (the code really does log it) but with no exploitable impact, since it is an e2e support file that is never deployed and, in eco-admin, was never called. The fix is therefore deletion rather than dismissal: the alert closes at the root, and nobody later grows the real login command around a `console.log` of the credentials. `getGreeting` pointed at an `<h1>` the app does not render. Note that the identical boilerplate remains open as alerts #8-#11 on the other four `-e2e` apps; those are pre-existing and not addressed here, and `eco-store-e2e` additionally _calls_ `cy.login(...)`, so it needs the call removed too.

### Notes

The boundary rows are verified by a **negative lint test**, not by `lint --all`. With `libs/eco` still empty and nothing importing it, a full lint pass proves nothing about the new rows — a typo such as `scope:ecoadmin`, or the two allow-lists transposed, would go green. Adding a cross-scope `export * from '@plastik/eco-store/entities'` to `libs/eco-admin/core/entities` fails with the expected `@nx/enforce-module-boundaries` message; the permanent `eco-admin-tenant-context → eco-entities` edge covers the positive direction.

`AREF-09` is registered in REQUIREMENTS §7.2 and TASKS as **0.6b** — numbered to run _before_ the 0.7 shell, which is where the tokens are first needed. The shared M3/OKLCH token block that DESIGN-BRIEF treats as law lives inside `apps/eco-store/src/styles/eco-store-theme.css`, i.e. inside an application, so eco-admin ships no brand palette until it is promoted to `libs/eco/styles`. The trap that decision closes: `stylePreprocessorOptions.includePaths` is build configuration, not TypeScript imports, so pointing eco-admin at `apps/eco-store/src/styles` would work and would create app-to-app coupling that Nx boundaries cannot see.

## [2026-08-29] - Workspace: ESLint naming and statement-padding rules

### Changed

- **`.eslintrc.json`, `cspell.json`, `CLAUDE.md` + 330 source files across `apps/` and `libs/`**: four new TypeScript lint rules and the codebase-wide sweep that satisfies them. `padding-line-between-statements` now requires a blank line before every `return` and after a block of variable declarations; `id-length` (2-40, with `i`/`j`/`x`/`y`/`k`/`v`/`m`/`e`/`t`/`_`/`id`/`db`/`fs` whitelisted) and `id-denylist` (`data`, `info`, `temp`, `val`, `item`, `foo`, `bar`, `baz`) reject one-letter and vague identifiers; `@typescript-eslint/naming-convention` enforces camelCase members, PascalCase types, UPPER_CASE-or-camelCase-or-PascalCase variables, and an `is`/`has`/`can`/`should`/`will` prefix on boolean variables. The boolean selector is type-aware, so it is re-declared without it for `*.spec.ts`: root override sets `parserOptions.project: null` on spec files to keep them off type-aware linting, and a `types`-based selector in that context makes ESLint throw rather than report — it took down `api-pocketbase:lint`, the first project with a spec file, and would have hit every other spec in the workspace. All four rules are **warnings, not errors** — no `maxWarnings` is configured, so they guide new code without gating the lint target. The sweep is overwhelmingly mechanical: of 1421 inserted lines, 1253 are blank lines and only 25 are substantive TypeScript, all of them local renames in eight files (`item` → `cartItem` in `toOrderItemSnapshot`, `val` → `value`, `a`/`b` → `firstAddress`/`secondAddress`, `closed` → `isClosed` on a destructured boolean, `p` → `product`, `s` → `replacer`, `a` → `addr`). `libs/shared/util/latinize` opts out at file level — its character map is a table of accented-glyph keys that no naming convention can describe.

### Fixed

- **`libs/core/util/api-base`**: the automated `id-denylist` rename crossed from a local variable into property names on the _incoming_ error object, breaking `BaseDataService.handleError` for every non-`HttpErrorResponse` backend. `maybe.data` became `maybe.errData` and `'data' in maybe` became `'errData' in maybe`, but nothing ever writes an `errData` property — PocketBase's `ClientResponseError` carries its response body on `.data`. Field-level validation messages from PocketBase silently fell through to the generic `ClientResponseError.message`, and the payload forwarded to callers was always `null`. The reads are restored to the real field name through bracket notation (`maybe['data']`, on a `Record<string, unknown>` cast) — `data` is PocketBase's name for that field, not ours to rename, and writing it as a string literal rather than a property signature also keeps `id-denylist` quiet without a suppression comment. The value it feeds is renamed end to end from `data` to `payload`, so the thrown shape is now `{ message, code, payload, originalError }`; no consumer in the workspace reads that object's fields, so the rename is contained. There is no spec for `base-data.service.ts`, which is why nothing caught the regression.

### Build

- **`libs/core/entities`, `libs/shared/util/entities`, `libs/shared/util/latinize`, `apps/llecoop-e2e`**: `composite: true` added to the three lib tsconfigs, required by TypeScript for the project `references` declared in `libs/eco-store/core/entities/tsconfig.lib.json`; `apps/llecoop-e2e` moves from `module: commonjs` to `module: preserve`, matching the rest of the workspace. Not part of the lint work, folded in because they were already in the tree.

## [2026-07-21] - Eco Store: PRV-04b/04d — address form constraints vs. schema

### Fixed

- **`apps/eco-store/pocketbase` (`user_addresses` + `user_fiscal_profiles`), `libs/eco-store/profile/{addresses,fiscal-data}`**: the `city` field rejected real Catalan municipalities. Both collections required a minimum of 5 characters, which excludes Vic, Olot, Reus, Salt, Sort, Alp and Bot — and Ea (Bizkaia, 2 characters) is Spain's shortest. The minimum is now 2 on both the schema and both forms, verified against the running API (Vic accepted, a single character still rejected). The address book's form was additionally **out of sync with its own schema in both directions**: it declared `minLength: 2, maxLength: 25` against a schema of `min: 5, max: 50`, so a member in Vic passed client validation and then hit a raw API error, while a real municipality name longer than 25 characters (Santa Margarida i els Monjos, 28) could not be typed at all. Client and schema now agree at 2/50. Separately, `user_addresses.address` capped input at 50 characters against an unbounded schema; because Formly binds `maxLength` to the native attribute, a full address with floor, door and stairwell ("Carrer de la Mare de Déu del Coll, 74, 3r 2a, escala B", 54 characters) was **silently truncated as the member typed**, with no error shown, and the courier received the shortened value. Raised to 100. Surfaced by a form-vs-schema constraint audit across all nine PocketBase-backed eco-store forms; two further confirmed findings (the `phone` validator rejecting `+34600123456` and spaced formats, and password inputs silently truncating pastes past 25 characters) are recorded in `apps/eco-store/TASKS.md` and still need their own tickets (PRV-04b/PRV-04d, [#86c99dev0](https://app.clickup.com/t/86c99dev0)).

## [2026-07-20] - Eco Store: PRV-04d — fiscal profile (Dades fiscals)

### Added

- **`apps/eco-store/pocketbase` (`user_fiscal_profiles` + `tenants.fiscalDataEnabled`), `libs/core/entities`, `libs/shared/pocketbase-user-fiscal-profiles`, `libs/shared/auth/pocketbase/data-access`, `libs/eco-store/profile/{fiscal-data,feature}`, `libs/shared/form/util`**: members can capture a fiscal identity for future invoicing, following the target design from the 2026-07-18 redesign (PRV-04d, see the `[2026-07-18]` entry below). New `user_fiscal_profiles` collection (`user` relation with a **unique** index, `fiscalName`, `nif`, `address`, `city`, `zip`) holds the identity as one unit and enforces cardinality **0..1** per member — a deliberate departure from the earlier per-address typology. A new PocketBase hook, `validate_fiscal_profile.pb.js`, is the actual control: it normalizes and re-validates the NIF/NIE/CIF checksum server-side on every create/update and rejects a bad value with a 400, so the client-side `nifValidator` (retained from the redesign, now `DNI/NIE/CIF` with checksum across 18 tests) is UX only, never the source of truth. The feature is opt-in and gated behind a new `tenants.fiscalDataEnabled` flag: profile gets a separate "Dades fiscals" section (`libs/eco-store/profile/fiscal-data`, sidenav entry + `receipt_long` icon) mounted at `/perfil/dades-fiscals` behind a `canMatch` tenant guard (`ecoStoreFiscalDataCanMatchGuard`) that redirects to `dades-personals` when the flag is off — a member whose tenant doesn't request fiscal data sees zero added fields. `pocketBaseUserProfileStore` gains `getFiscalProfile()`/`saveFiscalProfile()`, create-or-update by presence of an existing record, with success/error toasts. ca/es/en i18n throughout. **Deferred to the invoicing work**: `orders.billing` (fiscal-tuple snapshot written at invoice issuance) and checkout's "necessito factura" toggle — a member cannot yet attach fiscal data to an order. Known follow-up recorded in `apps/eco-store/TASKS.md` (no BUG ticket filed — ClickUp unauthorized this session): the `x-bypass-hooks` test-harness header is inert in the pre-existing `normalize_user_name.pb.js` and `on_create_order.pb.js` hooks — both read the non-existent `e.httpContext`. Simply correcting the path to `e.requestEvent.request` (the field the new hook reads) is **not** the fix: `on_create_order.pb.js` recomputes `subtotal`/`tax`/`shipping`/`total` from database prices as checkout's anti-price-tampering control, and its bypass check has no auth gate, so a header-only correction would let any authenticated customer send `x-bypass-hooks: true` to skip total recomputation and set their own order total. The fix must additionally gate the bypass on superuser authentication — `e.requestEvent.hasSuperuserAuth()`, confirmed working on PocketBase 0.36.7 and adopted by `validate_fiscal_profile.pb.js` itself — which the seed/staging scripts (`seed-local.js`, `seed.ts`, `push-to-staging.ts`) already satisfy since they authenticate as superuser before sending the header (PRV-04d, [#86c99dev0](https://app.clickup.com/t/86c99dev0)).

## [2026-07-18] - Eco Store: PRV-04d — fiscal identity model redesigned

### Changed

- **`libs/core/entities`, `libs/eco-store/profile/addresses`, `libs/shared/address-card/ui`, `libs/shared/auth/pocketbase/data-access`, `apps/eco-store/pocketbase`**: the billing-address typology shipped on this branch (`addressType: SHIPPING | BILLING | BOTH` on `user_addresses`, plus a per-address `nif` and an independent `defaultBilling` flag with its own hook constraint) was rejected on review and reverted. It conflated a role an address plays **in a transaction** with an intrinsic property of the address — `orders.address` already proves the role is decided per order at checkout — and it bound the tax ID to the address rather than the person, duplicating it across every billing-flagged row with no source of truth (a BCNF/3NF violation whose update, insertion and deletion anomalies were all reachable). It also could not produce a valid invoice: the field copy offered "DNI, NIE o CIF" while the schema had nowhere to store a razón social, and a full Spanish invoice needs the recipient's name, NIF **and** domicilio as one unit. `BOTH` was an unsound discriminator — one enum value denoting the union of the other two, so no consumer could switch on it, and the repo already carried three different encodings of that union across four call sites. The address book is restored to plain delivery locations with a single `default`, which additionally fixed a user-visible regression in the purchase flow: tenant pickup points share the `UserContact` type but were never migrated, so the address card rendered the literal untranslated string `address.card.type.undefined` at checkout, and their default-ordering sort had silently become a no-op after the `default` → `defaultShipping` rename was applied to only one of the two collections. `pickDefaultShippingAddress` no longer filters by type (which could leave the checkout selector silently empty for a member whose addresses were all billing-typed) and now also resolves on initial form load, guarded so it never overwrites an address the member already chose. The `chip-selector` lib was removed as dead code; `nifValidator` (DNI/NIE/CIF with checksum, 13 tests) is retained for the fiscal profile form. The target design — a `user_fiscal_profiles` collection (0..1 via a unique FK, opened to 0..N by dropping the index if a tenant ever serves legal entities) plus an `orders.billing` snapshot written at invoice issuance — is specified in `apps/eco-store/TASKS.md` and deferred until invoicing actually exists (PRV-04d, [#86c99dev0](https://app.clickup.com/t/86c99dev0)).

## [2026-07-05] - Eco Store: PRV-02c — in-session password change

### Added

- **`libs/eco-store/profile/access-security` + `libs/shared/auth/pocketbase/data-access`**: members can change their password from the "Accés i seguretat" profile section without leaving the session. A new "Contrasenya" subsection hosts a 3-field form (current / new / confirm) using the shared `password-with-visibility` Formly type; the new-password field enforces the shared strength validator (min 8, lower/upper/digit) and the group reuses the shared `passwordMatch` validator — the form keys are deliberately `newPassword`/`confirmPassword` because that validator destructures exactly those keys. Submitting PATCHes the user with `oldPassword`/`password`/`passwordConfirm` (PocketBase validates the current password server-side) and then **re-authenticates silently with the new password**, since the password change rotates the user's `tokenKey` and would otherwise kill the session; per spec the session stays alive and a success toast confirms. A wrong current password (PocketBase 400 with a `data.oldPassword` entry) surfaces its own error toast. Adds `changePassword` to `PocketBaseAuthService` and `pocketBaseUserProfileStore` plus the `ChangePasswordData` type, and ca/es/en i18n. UX per review feedback: both access-security forms are constrained to `max-w-[650px]`; on success each form resets to its pristine initial state (values cleared, no validation errors — `SharedFormFeatureComponent`'s `resetForm` input now takes a counter and forces a full reset through `FormGroupDirective.resetForm()`, which also clears the Material error-state `submitted` flag), and a failed password change re-focuses the current-password field (stable `#password-change-current` id). Found and filed separately: the shared `passwordMatch` validator is inert on the PRV-03 reset-password form (key mismatch `password` vs `newPassword`) — tracked as BUG-007 ([#86cajvh93](https://app.clickup.com/t/86cajvh93)) (PRV-02c, [#86c9uq8n9](https://app.clickup.com/t/86c9uq8n9)).

## [2026-07-04] - Llecoop: SEC-06 — Escape dynamic values in list-facade `.confirm()` messages

### Fixed

- **`libs/llecoop` list facades (category / product / user / order-list ×3 + `user-feature-table.config`)**: the delete/SET*ADMIN confirmation dialogs interpolated record data straight into the **message** string passed to `SharedConfirmDialogService.confirm(...)`; `SharedConfirmFeatureComponent` runs that message through `translate.instant()` and then `bypassSecurityTrustHtml(...)` into `[innerHTML]`, so any markup in the data would execute. SEC-03 escaped only the translate \_params*, never the message itself. Severity **HIGH**: the user-delete dialog interpolates `item.email` and the SET_ADMIN dialog `user.name || user.email` — a registered user controls their own email/name, so a crafted value would execute in the **admin's session**. Each interpolated value is now HTML-escaped with `escapeHtml` (from `@plastik/shared/objects`, SEC-01) at all 7 call sites — category/product/order-list `item.name`, user `item.email`, SET_ADMIN `user.name || user.email` — with `String(...)` coercion where `name` is typed `string | LocalizedFields` (matching the prior template-literal coercion). Escaping is at the call sites, not centrally in the dialog component, because the message parameter intentionally accepts trusted HTML (e.g. the "Iniciar nova comanda" dialog). Added 7 facade/config specs asserting an injected `<img onerror>` payload arrives escaped (`&lt;img`), that a declined dialog triggers no store call, and that the store `delete`/`setAdmin` fires only after confirmation. An adversarial review sweep confirmed no other unescaped `.confirm()` message remains; residual `unit.base` pipe sinks are tracked as SEC-08 and a pre-existing `translate.instant()` TypeError on `SafeHtml` messages is folded into SEC-07. Harvest from Jules draft [#1207](https://github.com/plastikaweb/plastikspace/pull/1207) (dupes #1204/#1209 closed) (SEC-06, [#86cajqprd](https://app.clickup.com/t/86cajqprd)).

## [2026-06-28] - Eco Store: PRV-02b — email change with async verification

### Fixed

- **`apps/eco-store` notifications**: every hot-toast in eco-store had been invisible since the hot-toast migration — the v6 container mounts as a native `popover="manual"` element (hidden by the browser until `showPopover()` runs) and its single `afterNextRender` show call never landed under zoneless change detection. Disabled the popover mode (`usePopover: false`) so the container uses the classic fixed overlay (BUG-006, PRV-02b, [#86c9uq8mt](https://app.clickup.com/t/86c9uq8mt)).

### Added

- **`libs/eco-store/profile/access-security` + `libs/eco-store/auth/feature/confirm-email-change` + `libs/shared/auth/pocketbase/data-access`**: members can change their account email via PocketBase's native, verified flow. A new "Accés i seguretat" profile section (`/perfil/access-i-seguretat`) hosts an inline request form (new email, submit blocked when it equals the current address); submitting triggers PocketBase's `requestEmailChange` and a success toast — the account is unchanged until confirmed. PocketBase emails the **new** address a link to a new public page `/confirmar-correu?token=…` (reachable logged in or out — the link is usually opened from a still-authenticated browser) which asks for the **current password**, calls `confirmEmailChange(token, password)`, and on success logs out and forces re-login at `/accedir`. Adds `requestEmailChange`/`confirmEmailChange` to `PocketBaseAuthService` and `pocketBaseUserProfileStore` (plus the `ConfirmEmailChangeData` type), rewires the sidenav link `seguretat → access-i-seguretat`, and adds ca/es/en i18n. The confirmation email is built by a new PocketBase hook `on_email_change.pb.js` (branded, per-tenant link to `/confirmar-correu`, localized through a new optional `users.language` field the app syncs with the `eco-lang` preference on login and on language switch — which also localizes the password-reset email); both auth mail hooks now sign with the tenant name, form validation messages go through the registered Formly translate extensions, and a duplicate/invalid new email (PocketBase 400) surfaces its own error toast (PRV-02b, [#86c9uq8mt](https://app.clickup.com/t/86c9uq8mt)).

## [2026-06-27] - Shared: TECH-11 — optimize `deepClone` + `escapeHtml` in `util-objects`

### Changed

- **`libs/shared/util/objects` (`deepClone`, `escapeHtml`)**: two behaviour-preserving micro-optimizations (distinct from TECH-03/05/06). `deepClone` now clones arrays with a manual indexed `for` loop (`new Array(len)`) and objects with a `for…in` loop guarded by `hasOwnProperty`, instead of `obj.map()` / `Object.keys().forEach()` — dropping the intermediate key-array allocation and the per-item closure on a hot path; the redundant trailing `typeof === 'object'` guard was removed since the top `obj === null || typeof obj !== 'object'` guard already returns every non-object. `escapeHtml` hoists its character map and regex to module scope and adds a `RegExp.test()` fast-path that returns the input unchanged when there is nothing to escape (the common case), using a **non-global** regex for `.test()` (avoids the stateful-`lastIndex` pitfall) and the global one only for `.replace()`. Own-enumerable-key semantics and the escaped output are unchanged. _(Deviations from the Jules draft: kept `escapeHtml` strictly behaviour-identical by **not** adding a `typeof text !== 'string'` guard that would have swallowed non-string input as `''`; the array `for` loop densifies sparse-array holes, harmless for this app's JSON-shaped data.)_ Added `deepClone` specs incl. an own-vs-inherited-keys guard (41 → 47 tests). Supersedes Jules draft [#1183](https://github.com/plastikaweb/plastikspace/pull/1183) (TECH-11, [#86cadtm4h](https://app.clickup.com/t/86cadtm4h)).

## [2026-06-27] - Eco Store: A11Y-011 — tooltips on icon-only back buttons

### Added

- **`libs/eco-store/shared/breadcrumbs` + `libs/eco-store/auth/feature/container`**: the two remaining icon-only "back" buttons carried an `aria-label` but no `matTooltip`, so sighted mouse/keyboard users got no hover/focus hint — inconsistent with the icon-only buttons hardened in A11Y-004/005/007/008. Imported `MatTooltipModule` in both components and added a `[matTooltip]` mirroring each button's existing `aria-label` (`backAriaLabel()` for breadcrumbs, `auth.common.back` for the auth container's PWA-standalone back button). Specs assert the tooltip stays in sync with the `aria-label` (the auth-container test drives the PWA-standalone branch via a signal-backed `isStandalone` mock). Consolidates Jules drafts [#1195](https://github.com/plastikaweb/plastikspace/pull/1195) (breadcrumbs + spec) and [#1196](https://github.com/plastikaweb/plastikspace/pull/1196) (breadcrumbs + auth container) (A11Y-011, [#86caf5zy4](https://app.clickup.com/t/86caf5zy4)).

## [2026-06-27] - Shared: A11Y-010 — search input keyboard support

### Added

- **`libs/shared/form/ui/input-search` (`InputSearchTypeComponent`)**: keyboard operability for the shared Formly search type (WCAG 2.1.1). **Enter** now triggers a full search via `(keydown.enter)`, and **Escape** clears the field (when `resetSearch` is enabled) and restores focus to the input via a `viewChild` ref so the user can re-type immediately. The existing `keyup` handler was moved into an `onKeyup()` method that **skips Enter** — Enter is owned solely by `(keydown.enter)` — so a single Enter keypress can no longer fire two searches (the live consumers, eco-store's main + orders-filter search, both run `noButton: true`, where `keyup` already triggered a search; the naive addition would have doubled every fetch). Typing behaviour for all other keys is unchanged. Specs assert Enter→search, Escape→reset+focus, and single-fire on Enter in `noButton` mode (14 tests). Harvest from Jules draft [#1193](https://github.com/plastikaweb/plastikspace/pull/1193) (A11Y-010, [#86caf5zxh](https://app.clickup.com/t/86caf5zxh)).

## [2026-06-27] - Shared: TECH-07 — cache system timezone in `SharedUtilFormattersService`

### Changed

- **`libs/shared/util/formatters` (`SharedUtilFormattersService`)**: the three date formatters (`dateFormatter`, `dateTimeFormatter`, `firebaseTimestampFormatter`) each recomputed `Intl.DateTimeFormat().resolvedOptions().timeZone` inline on every call — an allocation-heavy `Intl.DateTimeFormat` construction repeated under table rendering and change detection. The resolved system timezone is now computed once into a `readonly #timezone` field and reused as the default in all three formatters. Behaviour-identical: per-call `extras()` overrides still take precedence over the cached default, and the resolved zone is stable for a session. Supersedes Jules drafts [#1192](https://github.com/plastikaweb/plastikspace/pull/1192) / [#1194](https://github.com/plastikaweb/plastikspace/pull/1194) / [#1197](https://github.com/plastikaweb/plastikspace/pull/1197) (TECH-07, [#86ca8m6aj](https://app.clickup.com/t/86ca8m6aj)).

## [2026-06-24] - Shared: A11Y-008 — `SharedAlert` close button tooltip

### Fixed

- **`libs/shared/alert/ui` (`SharedAlertUiComponent`)**: The alert close icon button carried an `[attr.aria-label]="'common.close' | translate"` but no `matTooltip`, so sighted mouse/keyboard users got no hover/focus affordance — inconsistent with the icon-only buttons hardened in A11Y-004/005/007. Imported `MatTooltipModule` and added a `[matTooltip]` mirroring the existing `common.close` `aria-label`. Added a spec asserting the tooltip stays in sync with the `aria-label`. Harvest from Jules draft [#1182](https://github.com/plastikaweb/plastikspace/pull/1182) (A11Y-008, [#86cadtkh7](https://app.clickup.com/t/86cadtkh7)).

## [2026-06-24] - Shared: A11Y-009 — `textarea-with-counter` aria-live counter + pre-limit warning

### Changed

- **`libs/shared/form/ui/textarea-with-counter`**: the character-count `mat-hint` now carries `aria-live="polite"` so screen-reader users hear the count update as they type, and a `text-warning` state kicks in at ≥90% of `maxLength` to give early feedback before the existing `text-error` hard limit. Both class bindings were unified on `props.maxLength` (replacing the mixed `ta.maxLength`/`props.maxLength` sources, which also drops the `ta.maxLength === -1`-when-unset edge case where the error class stuck on). Behaviour is additive for the shared type's consumers (eco-store + llecoop). Spec asserts the aria-live attribute plus the 90% / 100% thresholds (5 tests). Harvested from Jules draft #1185. (A11Y-009, [#86cadtkvb](https://app.clickup.com/t/86cadtkvb))

## [2026-06-24] - Llecoop: SEC-05 — Escape dynamic content before `bypassSecurityTrustHtml` in order-list tables

### Fixed

- **`libs/llecoop/order-list` (table/dialog configs + `UserOrderUtilsService`)**: Several order-list table and confirmation-dialog configs interpolated dynamic record data (order/product `name`, product `info`/`provider`/`origin`, delivery labels) straight into HTML strings passed to `DomSanitizer.bypassSecurityTrustHtml(...)` — which **disables** Angular sanitization — then rendered them via `[innerHTML]` (directly, or through the table's `safeFormatted` pipe for `LINK` cells), so any markup in that data would execute. Each dynamic value is now HTML-escaped with `escapeHtml` (from `@plastik/shared/objects`, SEC-01) before concatenation, while the intended `<p>`/`<li>`/class markup stays trusted. Severity **MEDIUM**, not HIGH: the data is cooperative-admin-controlled (order/product names), not anonymous user input. Hardened sinks: `order-list.util.ts` delivery labels; the activate/pause/cancel `order.name` dialogs and the order-name `LINK` cell in `order-list-feature-list-table.config.ts`; the `${name}${info}…` cells in the user-order resume/detail/feature-resume configs; and — beyond the originally-enumerated set — the two sibling order-name `LINK` cells in `order-list-user-order-feature-list-table.config.ts` and `user-order-feature-table.config.ts` (same `[innerHTML]` render path). Every call is null-guarded (`?? ''`, plus `String(…)` where `name` is typed `string | LocalizedFields`) so escaping an absent/object value cannot throw — matching the prior crash-free template-literal coercion. Added a `llecoop-order-list-util` spec asserting an injected `<img onerror>` label is escaped (the leading `<` is encoded, so it cannot execute). Supersedes Jules draft PR [#1184](https://github.com/plastikaweb/plastikspace/pull/1184) (subset dupe #1181 folded in) (SEC-05, [#86cadtkav](https://app.clickup.com/t/86cadtkav)).

## [2026-06-24] - Eco Store: BUG-004 — Rationalize cart add/change/remove toasts

### Fixed

- **`libs/eco-store/cart/data-access` (`ecoStoreCartStore`)**: cart quantity changes stacked duplicate toasts for the same product (e.g. two "… - actualitzat"). Replaced the per-store 600ms debounce with the centralized notification `groupKey` mechanism from TECH-10: add/update/remove for a product all share `cart:<id>`, so rapid +/- collapse to a single toast reflecting the latest state, a removal replaces a pending add/update, and a first add reads "added" while a later quantity change reads "updated". Added the `cart.productUpdated` i18n key (ca/es/en). Ships coupled with TECH-10 (the `create()` signature reorder the cart consumes). (BUG-004, [#86c9uq92h](https://app.clickup.com/t/86c9uq92h))

## [2026-06-24] - Shared: TECH-10 — Centralize notification dedup, max-concurrent & per-app config

### Added

- **`libs/shared/notification/entities` (`provideNotificationConfig`, `NOTIFICATION_MAX_CONCURRENT`)**: A single, UI-agnostic place to configure notification behaviour — per-type duration (existing `NOTIFICATION_TYPES_CONFIG`), screen position, and the new max-concurrent cap — honoured by both the hot-toast and mat-snackbar UIs. Apps call `provideNotificationConfig({ maxConcurrent })` once; `eco-store` pairs it with `provideHotToastConfig({ visibleToasts: 3, stacking: 'vertical' })` (multi-toast), while `llecoop` + `nasa-images` use `{ maxConcurrent: 1 }` so their single mat-snackbar UI always shows the latest notification instead of being stuck on the oldest `[0]`.

### Changed

- **`libs/shared/notification` (store + service + hot-toast UI)**: `notificationStore.show()` now de-duplicates by a caller-supplied `groupKey`, caps the retained array at `maxConcurrent` (dropping the oldest), and moves an updated group's toast to the top of the stack — refreshing it in place only when it is already the newest **and** keeps the same type (so a SUCCESS → ERROR change for one `groupKey` restacks with correct styling rather than silently swapping text under stale colours). `StoreNotificationService.create()` gains an `options` argument (`{ groupKey, preserve, duration }`) placed **before** the rarely-used `parameters`, so the common call sites no longer pass `undefined`. The hot-toast component now owns its `HotToastRef`, refreshes it in place, and keys the library off the stable store `id` (the previous `name` keying was always empty, so the library's same-id replacement never fired). Generic PocketBase/Firebase CRUD (`${featureName}:<op>`) and the llecoop `order-list-store` (`order-status:<id>`) adopt `groupKey`s so repeated/optimistic notifications collapse to one. Removed the dead `Notification.name`/`code` fields. (TECH-10, [#86cadqxva](https://app.clickup.com/t/86cadqxva))

### Fixed

- **`libs/shared/notification` (array leak)**: the eco-store hot-toast host never removed notifications from the store on auto-dismiss, so the `configuration` array grew unbounded. The toast component now wires the library's close callback back through its `sendDismiss` output to `notificationStore.dismiss(id)`, keeping the array bounded. (TECH-10, [#86cadqxva](https://app.clickup.com/t/86cadqxva))

## [2026-06-21] - Shared: TECH-06 — Optimize `areObjectEntriesEqual` (`libs/shared/util/objects`)

### Changed

- **`libs/shared/util/objects` (`areObjectEntriesEqual`)**: Replaced the `Object.keys(prev)` + `Object.keys(curr)` + `.every()` comparison with two `for...in` loops guarded by `hasOwnProperty`, eliminating the two intermediate key-array allocations (and the predicate closure) per call while preserving exact own-enumerable-key semantics and `===` value equality. This is a hot path — it backs filter/pagination/sort change-detection in the shared PocketBase and Firebase signal stores. Behaviour is unchanged across all edge cases (reference equality, differing key counts in either direction, `undefined` values, inherited enumerable keys). Follow-up to TECH-03/05. Added specs for the first-object-has-extra-entries and inherited-enumerable-property cases; the existing tests stay green (39 → 41). Supersedes Jules draft #1129 (TECH-06, [#86ca5gpy1](https://app.clickup.com/t/86ca5gpy1)).

## [2026-06-21] - Shared: TECH-09 — `latinize()` ASCII fast-path

### Changed

- **`libs/shared/util/latinize` (`latinize()`)**: Added an early return for pure-ASCII input — `if (!/[^\x00-\x7F]/.test(str)) return str;` — so strings with nothing to transliterate skip the `String.prototype.replace()` call and its per-character map lookups entirely. Behaviour-identical: a pure-ASCII string already passed through `replace()` unchanged, and any string containing a non-ASCII char still falls through to the original transliteration path. This is a **distinct** optimization from TECH-04 (which narrowed the replace regex to ASCII-only); it targets the common case in this codebase where most slugs/keys are already ASCII. Added a spec asserting the fast-path covers the full `\x00-\x7F` range (control + punctuation). Supersedes Jules draft PR [#1163](https://github.com/plastikaweb/plastikspace/pull/1163) (TECH-09, [#86cac31p6](https://app.clickup.com/t/86cac31p6)).

## [2026-06-21] - Shared: TECH-08 — `BytesToSizePipe` micro-optimization

### Changed

- **`libs/shared/util/bytes-to-size` (`BytesToSizePipe`)**: Removed two per-call inefficiencies on a pipe that re-evaluates during change detection. The size exponent was computed as `parseInt(String(Math.floor(Math.log(value) / Math.log(1024))), 10)` — a redundant number→string→number round-trip — now just `Math.floor(Math.log(value) / LOG1024)`; `Math.log(1024)` is hoisted to a module constant `LOG1024` instead of being recomputed every call; and the divisor uses a precomputed `POWERS` table for the Bytes…TB tiers (`POWERS[size] ?? 1024 ** size`, the fallback preserving the original `1024 ** size` for larger inputs). Behaviour-identical — output strings are byte-for-byte unchanged (specs cover 0/Bytes/KB/MB/GB/TB + fixed precision). Sibling to TECH-03→07; supersedes Jules draft PR [#1155](https://github.com/plastikaweb/plastikspace/pull/1155) (TECH-08, [#86cac31nm](https://app.clickup.com/t/86cac31nm)).

## [2026-06-21] - Shared: SEC-04 — Snackbar message: remove `[innerHTML]` sink in favour of interpolation

### Fixed

- **`libs/shared/notification/ui/mat-snackbar` (`NotificationUiMatSnackbarComponent`)**: The notification message was rendered with `[innerHTML]="data.message"`, parsing the string as live HTML. Swapped to `{{ data.message }}` interpolation, removing the HTML sink entirely. This is **defense-in-depth** (LOW, not the "HIGH" the originating Jules draft claimed): Angular already auto-sanitizes plain `[innerHTML]`, and no message source reaching this component carries markup, so the change is behaviour-neutral — the mat-snackbar render path applies **no** `translate` pipe (correcting the backlog note that `message` is "pre-translated by `StoreNotificationService`": it is not). Its consumers are `nasa-images` (plain-text errors) and `llecoop` (translation keys); `eco-store` uses the separate, already-interpolated `hot-toast` UI, so it never touched this sink. Added a spec feeding an `<img onerror>`/`<strong>` payload and asserting it renders as inert text with no `img`/`strong` nodes materialised. Completes the deferred "optional extra" of SEC-03; supersedes Jules draft PR [#1161](https://github.com/plastikaweb/plastikspace/pull/1161) (SEC-04, [#86cac31md](https://app.clickup.com/t/86cac31md)).

## [2026-06-21] - Shared: A11Y-007 — Search input: action-button tooltips + decoupled clear button

### Fixed

- **`libs/shared/form/ui/input-search` (`InputSearchTypeComponent`)**: The search and clear icon-only buttons had no `matTooltip` (sighted users got no hover/focus affordance) and referenced `form.search`/`form.clear` translation keys that exist in no locale, so their `aria-label`s rendered the raw key. Worse, the clear button shared the search button's `isDisabled()` gate, so a below-`minLength` term (e.g. a single character) left the clear button **disabled — the user could not clear what they had typed**. Fixed: added a `matTooltip` mirroring each button's `aria-label`, repointed both to the existing `common.form.search`/`common.form.clear` keys (added to ca/es/en, matching the A11Y-003 `common.form.*` convention), decoupled the clear button's disabled state from the search `minLength` gate (now disabled only when the field is genuinely `INVALID` and not `buttonEnabledIfValue`), and added `aria-hidden` to the clear icon. Added specs asserting tooltip↔`aria-label` sync on every icon button and that the clear button stays enabled for a 1-char term while the search button stays disabled. The sole consumer is eco-store (main site search + orders filter, both `noButton`+`resetSearch`); nasa-images/llecoop use the separate `type: 'input'` addon variant, so the visible tooltip never leaks the key elsewhere. Builds on a pre-existing uncommitted draft (verified + spec hardened). (A11Y-007, [#86cac31mt](https://app.clickup.com/t/86cac31mt)).

## [2026-06-21] - Shared: A11Y-006 — Password visibility toggle now keyboard-focusable

### Fixed

- **`libs/shared/form/ui/input-password-with-visibility` (`InputPasswordWithVisibilityTypeComponent`)**: The show/hide password toggle carried `tabindex="-1"`, removing the native `matIconButton` from the keyboard tab order — keyboard-only users could not reach it (WCAG 2.1.1 Keyboard, Level A). A11Y-003 had already given it an `aria-label`, `aria-pressed` state and `matTooltip`, but those are moot if the control is unfocusable. Removed the `tabindex="-1"`; the native button is now reachable by Tab and activatable with Enter/Space, and Material's default focus indicator applies (no custom CSS suppresses it; the component `.scss` only overrides icon-button sizing). The attribute was a deliberate-but-wrong choice here, not inherent Material suffix-button behavior — a password reveal toggle should be operable, unlike purely decorative suffix affordances. Added a spec asserting the toggle exposes no `tabindex` and resolves to `tabIndex === 0`. Supersedes Jules PR [#1128](https://github.com/plastikaweb/plastikspace/pull/1128) and its dupes (A11Y-006, [#86ca5gpxj](https://app.clickup.com/t/86ca5gpxj)).

## [2026-06-14] - Shared: SEC-03 — XSS in confirm dialog: escape user-controlled params before trusting as HTML

### Fixed

- **`libs/shared/confirm/data-access` (`SharedConfirmFeatureComponent`)**: The dialog `message` computed interpolated caller-supplied `data.params` into the translated string and passed the raw result straight to `DomSanitizer.bypassSecurityTrustHtml()`, rendered via `[innerHTML]`. Params carry runtime, user-influenced values — e.g. an address name (`{ address: addressName.toUpperCase() }` in the profile-addresses delete flow) or an order number — so any HTML/JS in that data executed in the dialog (HIGH). Now each string param value is HTML-escaped (reusing `escapeHtml` from `@plastik/shared/objects`, introduced in SEC-01) **before** `translate.instant()`, while the translation template itself stays trusted — preserving any intentional markup in message strings (the reason the component uses `bypassSecurityTrustHtml` + `[innerHTML]` rather than plain interpolation). Non-string params pass through untouched. Added specs asserting an injected `<img onerror>` param is escaped and that intentional `<strong>` template markup survives while the param is still escaped (SEC-03, [#86ca5gpx8](https://app.clickup.com/t/86ca5gpx8)).

## [2026-06-07] - Workspace: SEC-02 follow-up — Reverse-tabnabbing on `nasa-images` FAQ links

### Fixed

- **`apps/nasa-images` (`faqs.json`)**: The 7 `target="_blank"` anchors embedded in the FAQ answers — rendered as live DOM via `[innerHTML]` in `nasa-images-faqs-feature.component.html` — were missing `rel="noopener noreferrer"`, leaving them open to reverse-tabnabbing. SEC-02 fixed all template-level `target="_blank"` links workspace-wide but did not scan anchors embedded inside JSON data files, so these slipped through. Added `rel="noopener noreferrer"` to all 7. Completes SEC-02 ([#86ca59u43](https://app.clickup.com/t/86ca59u43)); supersedes the remaining unmerged portion of Jules PR [#1100](https://github.com/plastikaweb/plastikspace/pull/1100) (the rest was already on develop via SEC-01/SEC-02).

## [2026-06-07] - Eco-store: A11Y-005 — Header sidenav + tenant-link tooltips/aria-label

### Fixed

- **`libs/eco-store/core/layout` (header, layout shell & tenant-link)**: Three header/sidenav controls lacked the hover/focus and/or screen-reader affordance. Added a `matTooltip` mirroring the existing dynamic `aria-label` on the header sidenav toggle button (_Obrir/Tancar menú lateral_) and on the in-sidenav mobile close button (which is the control actually visible once the sidenav is open on mobile — the header, and its toggle, is hidden then). The tenant logo link (returns to the store home at `/`) had **no accessible name at all** — on mobile its name `<span>` is hidden, leaving a logo-only button — so screen-reader and mouse users got nothing; added both `aria-label` and `matTooltip` using the existing `common.navigation.backToStore` key (_Tornar a la botiga_). Added a spec asserting the tenant link exposes an accessible name with a tooltip in sync. Supersedes Jules PR [#1106](https://github.com/plastikaweb/plastikspace/pull/1106) (A11Y-005, [#86ca59u73](https://app.clickup.com/t/86ca59u73)).

## [2026-06-07] - Eco-store: A11Y-004 — Tooltips + consistent labels on quantity/cart action buttons

### Fixed

- **`libs/eco-store/shared/product-quantity` & `libs/eco-store/cart/feature`**: Icon-only action buttons had no `matTooltip`, so sighted users got no hover/focus affordance, and their accessible names were inconsistent — only the increment button included the product name (built by string concatenation, yielding awkward labels like "Augmentar pastanagues"), while decrement/remove omitted it. Added a `matTooltip` mirroring each button's `aria-label` on the quantity increment / decrement-or-remove buttons and the cart item delete button, and reworded the three quantity labels (`products.quantity.increment`/`decrement`/`remove`) across ca/es/en to a consistent "verb + quantity + product name" form using `{value}` interpolation (e.g. "Incrementar quantitat de {value}", "Disminuir quantitat de {value}", "Eliminar {value}"). Added specs asserting each tooltip stays in sync with its `aria-label` and that the remove state shows at minimum quantity. Supersedes Jules PRs [#1113](https://github.com/plastikaweb/plastikspace/pull/1113) and [#1109](https://github.com/plastikaweb/plastikspace/pull/1109) (A11Y-004, [#86ca59u4x](https://app.clickup.com/t/86ca59u4x)).

## [2026-06-06] - Shared: A11Y-003 — Password visibility toggle: correct `aria-label`/`aria-pressed` + tooltip + label i18n

### Fixed

- **`libs/shared/form/ui/input-password-with-visibility`**: The visibility-toggle button was mislabeled for assistive tech twice over — its `aria-label` ternary referenced non-existent kebab-case keys (`form.hide-password`/`form.show-password`) with the first branch not even piped through `translate`, and `aria-pressed` reported `true` while the password was _hidden_ (the inverse of the "show password" toggle semantics). Both fixed: `aria-label` now uses new `common.form.showPassword`/`hidePassword` keys (added to ca/es/en), `aria-pressed` is `true` only when the password is visible, and a `matTooltip` with the same translated text gives sighted users the affordance on hover/focus. The sr-only input label key was also corrected (`form.password` → `common.form.password`). Added a spec asserting label/pressed state sync across toggles. Supersedes Jules PR [#1102](https://github.com/plastikaweb/plastikspace/pull/1102) (A11Y-003, [#86ca59u4d](https://app.clickup.com/t/86ca59u4d)).

## [2026-06-06] - Eco-store: BUG-003 — iOS "Add to Home Screen" now shows the tenant name (server-rendered PWA identity)

### Fixed

- **`apps/eco-store` (SSR worker) & `libs/shared/pwa`**: On iOS Safari, "Add to Home Screen" prefilled the generic name "Eco" instead of the tenant's name (e.g. "El Llevat"), even though Android/Chrome were correct. Tenant PWA identity was applied only client-side — `PwaManifestService` fetched the static `/manifest.webmanifest`, patched `name`/`short_name`, and swapped `<link rel="manifest">` to a `blob:` URL — but iOS reads the server-rendered document and ignores JS-injected/`blob:` manifests and JS-set titles, so it fell back to the static manifest's `short_name` ("Eco"). The Cloudflare SSR worker (`apps/eco-store/src/server.ts`) — the single entry point for every request and the only place that sees the request `Host` — now (1) serves a per-tenant `/manifest.webmanifest` (tenant `name`/`short_name`/logo icons) by resolving the tenant from the subdomain via an edge-cached, time-bounded, unauthenticated PocketBase lookup (`run_worker_first` on that path routes it past the static asset), and (2) injects `<meta name="apple-mobile-web-app-title">` (the load-bearing iOS tag) plus `apple-mobile-web-app-capable`/`mobile-web-app-capable` into the served HTML `<head>` for both SSR and prerendered routes. The now-redundant client-side manifest blob swap was removed from `PwaManifestService`, which retains only the `apple-touch-icon` update; the static `public/manifest.webmanifest` remains as the generic fallback (mirrored as the worker's base manifest). Pure worker logic (slug resolution, record→branding mapping, manifest building, attribute escaping) is unit-tested (BUG-003, [#86c9uq8kj](https://app.clickup.com/t/86c9uq8kj)).

## [2026-06-06] - Workspace: SEC-02 — Reverse-tabnabbing: add `rel="noopener noreferrer"` to all `target="_blank"` links

### Fixed

- **Workspace-wide**: All 7 `target="_blank"` anchor elements across 5 files were missing `rel="noopener noreferrer"`, leaving them open to reverse-tabnabbing (opened page can navigate `window.opener` back to the originating tab). Fixed in `libs/core/cms-layout/feature` (2), `libs/llecoop/cms-layout` (2), `libs/shared/button/ui` (1), `libs/eco-store/core/layout` (1), and `apps/llecoop-firebase/public` (1). Closes [#86ca59u43](https://app.clickup.com/t/86ca59u43).

## [2026-06-06] - Shared: SEC-01 — Fix XSS in `SharedUtilFormattersService` table-cell formatters

### Fixed

- **`libs/shared/util/formatters`**: `defaultFormatter` (the `TEXT`/`INPUT`/default table-cell path) and `booleanWithIconFormatter` passed unescaped, potentially user-controlled strings straight to `DomSanitizer.bypassSecurityTrustHtml`, so a payload like `<img src=x onerror=alert(1)>` in a cell value (or a malicious icon name) rendered as live markup — a reflected XSS vector in every table built on the shared formatters. Both formatters now escape the dynamic value with the `escapeHtml` utility from `@plastik/shared/objects` (introduced for the `HighlightPipe` fix) before trusting the HTML; intentional HTML keeps flowing through the separate `CUSTOM`/`LINK`/`COMPONENT` paths, which never touch the sanitizer. Escaped characters render identically as text, so legit cell values are visually unchanged. Added XSS-prevention specs for both formatters plus visual-parity control tests. Supersedes Jules PR [#1116](https://github.com/plastikaweb/plastikspace/pull/1116) (SEC-01, [#86ca59u6g](https://app.clickup.com/t/86ca59u6g)).

## [2026-06-06] - Shared: BUG-003 — PWA manifest uses the tenant name even when the tenant has no logo

### Fixed

- **`libs/shared/pwa`**: `PwaManifestService.applyBranding()` gated the entire manifest patch — including the app `name`/`short_name` — on a logo being present, so tenants without a logo kept the generic static manifest name ("Botiga Eco") as the installed PWA app name. The name and icon patches are now independent: the tenant name is applied whenever provided, icons and the `apple-touch-icon` are only patched when a logo is provided (logo-less tenants keep the static fallback icons), and the method no-ops only when neither is available. SSR guard unchanged. Updated the lib README usage example, which reproduced the buggy logo-gated call pattern, and added unit tests for the name-only branding path (BUG-003, [#86c9uq8kj](https://app.clickup.com/t/86c9uq8kj)).

### Added

- **`apps/eco-store/pocketbase` & `libs/shared/pwa`**: New optional `tenants.shortName` field (text, max 12 chars) for explicit control over the PWA manifest `short_name` — `name.substring(0, 12)` produced mid-word cuts like "Associació E" for "Associació El Llevat" instead of "El Llevat". `PwaAppData` gains a `shortName` property used by `PwaManifestService` when present, falling back to the 12-character truncation of `name`; the eco-store `PWA_APP_DATA_FN` factory passes `tenant.shortName` through. The header tenant logo and the auth container now also prefer `shortName` (falling back to `name`) for the displayed tenant label. Set the value per tenant in the PocketBase Admin UI (staging needs it after the schema sync) (BUG-003, [#86c9uq8kj](https://app.clickup.com/t/86c9uq8kj)).

## [2026-05-31] - Shared: TECH-03 — Optimize `libs/shared/util/objects` utility functions

### Changed

- **`libs/shared/util/objects`**: Optimized three hot utility functions without changing observable behaviour. `isEmpty` now uses an early-exit `for...in` loop instead of `Object.entries(obj).length`, avoiding an O(N) array allocation per call. `formatURLQueryParams` builds its result by mutating the `reduce` accumulator instead of spreading it on every iteration (O(N) instead of O(N²)), and now returns `{}` for a URL with no query string rather than throwing. `collectionToArray` uses native `Object.values()` in place of `Object.keys().map()`. Verified by the existing 39 unit tests (TECH-03, [#86ca226tz](https://app.clickup.com/t/86ca226tz), [#1095](https://github.com/plastikaweb/plastikspace/pull/1095)).

## [2026-05-31] - Shared: Fix XSS vulnerability in `HighlightPipe`

### Fixed

- **`libs/shared/util/highlight`** & **`libs/shared/util/objects`**: `HighlightPipe` passed unescaped, user-controlled text straight to `DomSanitizer.bypassSecurityTrustHtml`, so a payload such as `<script>alert('xss')</script>` arriving via a search result rendered as live markup — a reflected XSS vector. Added an `escapeHtml` utility to `@plastik/shared/objects` (`libs/shared/util/objects`) that escapes HTML special characters, and updated the pipe to escape every dynamic segment — the no-match/no-search passthrough value, and the parts before, within, and after a match — before wrapping the matched text in trusted `<mark>` tags, so only the intended highlight markup reaches `innerHTML`. Added unit tests covering `escapeHtml` and the pipe's escaping behaviour ([#1097](https://github.com/plastikaweb/plastikspace/pull/1097)).

## [2026-05-30] - Eco-store: META-02 — Remove `NOT_REGISTERED` from `users.membershipStatus` enum

### Changed

- **`apps/eco-store/pocketbase/pb_schema.json`**: Removed the deprecated `NOT_REGISTERED` value from the `users.membershipStatus` select field, leaving the four canonical values (`TRIAL`, `ACTIVE`, `INACTIVE`, `SUSPENDED`) already declared by `PocketBaseMembershipStatus` (`libs/core/entities`) and documented in `apps/eco-store/CLAUDE.md`. Verified 0 staging users held the value before removal — PocketBase does not auto-clean orphaned select values, so a populated value would have failed validation on the next write. Applied on the local PocketBase instance and re-exported; staging picks up the schema on merge to `develop` via `.github/workflows/pocketbase-schema.yml` (META-02, [#86c9uq8k3](https://app.clickup.com/t/86c9uq8k3)).

## [2026-05-29] - Shared: TECH-02 — libs/shared Angular-21 modernization residue

### Changed

- **`libs/shared/table/ui`**: Converted `TableCellTitleDirective`'s `private` methods to ES6 `#` private methods (and dropped a redundant `getTextContent` call); removed the dead `@ViewChildren('matFormField')` query from `SharedTableUiComponent` (never read) along with its now-unused `ElementRef` / `ViewChildren` imports. Residual cleanup of the `libs/shared/*` Angular-21 modernization — the bulk of which already landed on `develop`. The recurring Jules modernization PRs (#1073/#1078/#1087, all closed) targeted `main` (llecoop's prod branch, ~595 commits behind `develop`), which is why they kept re-proposing already-merged work (TECH-02, [#86c9y6upw](https://app.clickup.com/t/86c9y6upw)).

## [2026-05-29] - Eco-store: BUG-002 — Deep-link to /cistella/resum no longer redirects to /botiga during SSR

### Fixed

- **`libs/eco-store/cart/feature/src/lib/guards/empty-cart.guard.ts`**: The empty-cart guard now no-ops during server-side rendering (`isPlatformBrowser` check → allows activation on the server). `/cistella` renders with `RenderMode.Server`, but the cart lives only in the browser (localStorage for anonymous visitors, auth token for members), so server-side the store always read empty and the guard bounced valid deep-links — e.g. `/cistella/resum` with items — to `/botiga`. The decision is deferred to the client, which re-runs the guard once the cart has hydrated; genuinely-empty carts still redirect in the browser. Added `empty-cart.guard.spec.ts` covering the server (no redirect) and browser (redirect-when-empty / allow-when-filled) paths (BUG-002, [#86c9uq8kb](https://app.clickup.com/t/86c9uq8kb)).

## [2026-05-23] - Workspace: OPS-02 — Grant `pull-requests: write` to claude-code-review workflow

### Fixed

- **`.github/workflows/claude-code-review.yml`**: Raised `permissions.pull-requests` from `read` to `write` (and `issues` from `read` to `write` for summary-comment fallback). The Claude code-review plugin was running successfully end-to-end but its final step — calling `github.rest.pulls.createReview` / `createReviewComment` to attach the report to the PR — got denied by the GitHub permission gate, so every review run completed silently. PR #1080's run logged 2 `permission_denials_count` and `"No buffered inline comments"` after 9 min / $3.47 / 17 turns of analysis. From now on, every PR matching the existing `paths-ignore` filter will get Claude's review report posted as comments (OPS-02, [#86c9y6xyb](https://app.clickup.com/t/86c9y6xyb)).

## [2026-05-23] - Eco-store: META-01 — Remove obsolete v1.7 PRD + TECH-01/02 ClickUp ID corrections

### Removed

- **`apps/eco-store/eco-store-req.md`**: Deleted the v1.7 PRD (86 KB). Superseded by the external v1.8 PDF (`/Volumes/Feina/Projects-modeling/eco/eco-store/ecostoreprdv1_8ca.pdf`), which has been the canonical spec since `apps/eco-store/CLAUDE.md` was introduced (2026-05-16). Keeping a stale spec in the repo invited drift — every doc still referencing it had to carry a "don't read this" disclaimer (META-01).

### Changed

- **`cspell.json`**: Removed the now-dead `apps/eco-store/eco-store-req.md` entry from `ignorePaths` (META-01).
- **`.markdownlint-cli2.yaml`**: Removed the now-dead `apps/eco-store/eco-store-req.md` entry from `ignores` (META-01).
- **`apps/eco-store/CLAUDE.md`**: Removed the obsolete-file warning callout under the source-of-truth table — no longer needed once the file is gone (META-01).
- **`apps/eco-store/TASKS.md` + `apps/eco-store/BACKLOG.md`**: Marked META-01 as ✅ Done (removed from current focus; detail block + Phase 0.2 row updated with completion note). Bumped TASKS to v0.6 / BACKLOG to v0.4 with a 2026-05-23 changelog row. Corrected TECH-01 ClickUp ID (stale `86c8cjghn` → `86c9uq9rf`) and added the previously `_pending_` TECH-02 ClickUp ID (`86c9y6upw`) — both surfaced during the audit pass.

## [2026-05-23] - Eco-store: BUG-005 — Auth guard on /perfil + shared returnUrl flow

### Added

- **`libs/eco-store/core/router/src/lib/eco-store-auth.guard.ts`**: New shared `ecoStoreAuthGuard` (`CanActivateFn`). Redirects unauthenticated visitors to `/accedir` with the attempted URL preserved in a `returnUrl` query param. SSR-safe (bypassed on server). Wired as `canActivateChild` on `/perfil` (closes the BUG-005 leak) and as the replacement for the per-domain orders guard on `/comandes` (BUG-005, [#86c99rjxt](https://app.clickup.com/t/86c99rjxt)).

### Changed

- **`libs/eco-store/auth/feature/login/.../eco-store-auth-login-facade.service.ts`**: On successful login, navigate to a sanitized `returnUrl` query param (same-origin paths only — open-redirect guard rejects schemes and `//host` forms) instead of always landing on `/`. Lets deep-link → guard → login → original-target flow work end-to-end (BUG-005, [#86c99rjxt](https://app.clickup.com/t/86c99rjxt)).
- **`libs/eco-store/cart/feature/.../guards/not-logged-shipping.guard.ts`**: The "Login" branch of the not-logged-shipping confirm dialog now passes `returnUrl: state.url` to `/accedir`, so a user who deep-links to `/cistella/enviament` or `/cistella/confirmacio` and chooses "Log in" returns to the same checkout step after authenticating. Same UX guarantee as the new shared guard (BUG-005, [#86c99rjxt](https://app.clickup.com/t/86c99rjxt)).
- **`apps/eco-store/TASKS.md`**: Marked BUG-005 as ✅ Done (removed from current focus; status updated in bugs table with implementation note).

### Removed

- **`libs/eco-store/orders/data-access/src/not-logged-orders.guard.ts`** + barrel export: Superseded by `ecoStoreAuthGuard`. The orders-list redundant `canActivate` is also dropped (parent `/comandes` already covers it via `canActivateChild`). DRY: one auth guard for the app instead of one per domain (BUG-005, [#86c99rjxt](https://app.clickup.com/t/86c99rjxt)).

## [2026-05-17] - Eco-store: META-05 Phase 1 — TASKS.md ↔ ClickUp sync command + in-repo backlog

### Added

- **`tools/scripts/sync-eco-store-tasks.cjs` + `.claude/commands/sync-eco-store-tasks.md`**: New read-only `/sync-eco-store-tasks` Claude Code slash command. Diffs `apps/eco-store/TASKS.md` against ClickUp list `901521018763`, prints three sections (only-in-TASKS, only-in-ClickUp, status mismatches) plus a bridge-coverage metric. Phase 1 of 4 in the ClickUp ↔ TASKS.md automation — read-only by design, validates the PRD-ID-as-bridge assumption before Phases 2–4 add writes (META-05, [#86c9uwmzf](https://app.clickup.com/t/86c9uwmzf)).

### Changed

- **`apps/eco-store/TASKS.md` + `apps/eco-store/BACKLOG.md`**: Moved into the repo from the external `/Volumes/Feina/Projects-modeling/eco/eco-store/` directory so devs cloning the repo see the backlog, lifecycle-align with code commits, and unlock straightforward CI/git-hook automation. PRD v1.8 PDF stays external (binary, slow-changing) (META-05, [#86c9uwmzf](https://app.clickup.com/t/86c9uwmzf)).
- **`apps/eco-store/CLAUDE.md`**: Updated the source-of-truth table and the "Referencing task identifiers (MANDATORY)" section to point at the new in-repo TASKS.md location (META-05, [#86c9uwmzf](https://app.clickup.com/t/86c9uwmzf)).

## [2026-05-17] - Workspace: Reactivate Claude Code GitHub workflows

### Changed

- **`.github/workflows/claude.yml` & `.github/workflows/claude-code-review.yml`**: Reactivated previously disabled (`.temp`) workflows and switched authentication from `ANTHROPIC_API_KEY` (pay-per-token API billing) to `CLAUDE_CODE_OAUTH_TOKEN` (counts against the Claude Code Max subscription quota, no extra billing). Added `paths-ignore` filter on the review workflow so PRs touching only Markdown, workflow YAML, or `documentation/` skip the automated review and preserve Max quota for substantive code changes.

## [2026-05-16] - Workspace: CLAUDE.md hierarchy refinement

### Changed

- **Root `CLAUDE.md`**: Removed duplicate Angular/TypeScript guidance (canonical source remains `.claude/CLAUDE.md`), added a "Per-app guidance" pointer, added a "Where things actually live" reference table consolidating Nx cache, path-alias, ESLint boundary, scripts, and documentation paths, and collapsed the eco-store-specific PocketBase backend subsection ([#86c9uq646](https://app.clickup.com/t/86c9uq646)).

### Added

- **`apps/eco-store/CLAUDE.md`**: New app-level Claude Code guide covering eco-store architecture, PocketBase schema/hooks workflow, multi-tenant routing, design system, state management patterns, and the `pocketbase-best-practices` skill invocation mandate ([#86c9uq646](https://app.clickup.com/t/86c9uq646)).
- **`apps/eco-store/CLAUDE.md` → "Referencing task identifiers (MANDATORY)"**: Codified that all eco-store commits, CHANGELOG entries, and PRs must include the PRD/TASKS ID (e.g. `BOT-04`, `INI-01`) alongside the ClickUp ID, sourced from the external TASKS.md ([#86c9uq646](https://app.clickup.com/t/86c9uq646)).

## [2026-05-02] - Workspace: Angular 21.2.9, NgRx 21.1.0 & Toolchain Upgrade

### Changed

- **Angular Ecosystem to 21.2.9**: Bumped all `@angular/*`, `@angular-devkit/*`, `@angular/cli`, `@angular/build`, `@angular/ssr`, `@angular/language-service`, and `@schematics/angular` from 21.2.2 → 21.2.9. Pinned `@angular/platform-server` and `@angular/ssr` to match the rest of the Angular package versioning style ([#86c9kxn69](https://app.clickup.com/t/86c9kxn69)).
- **NgRx to 21.1.0**: Bumped all `@ngrx/*` packages (`store`, `effects`, `entity`, `signals`, `operators`, `router-store`, `component`, `schematics`, `store-devtools`) from 21.0.1 → 21.1.0 ([#86c9kxn69](https://app.clickup.com/t/86c9kxn69)).
- **Angular ESLint to 21.3.1**: Bumped `@angular-eslint/*` from ^21.2.0 → ^21.3.1 ([#86c9kxn69](https://app.clickup.com/t/86c9kxn69)).
- **ng-packagr to 21.2.3**: Tracks the Angular minor for library packaging ([#86c9kxn69](https://app.clickup.com/t/86c9kxn69)).
- **Nx to 22.7.1**: Picked up via `nx migrate latest`; aligned all `@nx/*` packages and added `@nx/devkit` as an explicit devDependency to satisfy `@simondotm/nx-firebase`'s peer requirement ([#86c9kxn69](https://app.clickup.com/t/86c9kxn69)).
- **Vitest to 4.1.5 & Analog to 2.5.0**: Bumped `vitest`, `@vitest/ui`, `@vitest/coverage-v8`, `@analogjs/vite-plugin-angular`, and `@analogjs/vitest-angular`. Relaxed the analog `~2.1.2` tilde to `^2.5.0` so both Analog packages stay aligned ([#86c9kxn69](https://app.clickup.com/t/86c9kxn69)).
- **Firebase Tools to ^14.27.0**: Required by `@angular/fire@20`'s peer range ([#86c9kxn69](https://app.clickup.com/t/86c9kxn69)).
- **Explicit Missing Peers**: Added `@angular-devkit/architect@0.2102.9` (peer of `@analogjs/vitest-angular`) and `@typescript-eslint/types@^8.59.1` (peer of `@angular-eslint/eslint-plugin-template`) ([#86c9kxn69](https://app.clickup.com/t/86c9kxn69)).
- **esbuild Pinned to 0.27.3**: Match `@angular/build@21.2.9`'s exact pin so the JS package and platform binary stay in lockstep ([#86c9kxn69](https://app.clickup.com/t/86c9kxn69)).
- **Minor / Patch Bumps**: `@typescript-eslint/*` ^8.59.1, `cypress` 15.14.2, `prettier` ^3.8.3, plus `@swc-node/register`, `@babel/*`, `tailwindcss`, `@tailwindcss/postcss`, `graphql`, `intl-messageformat`, `pocketbase`, `postcss`, `tslib`, `@ngxpert/hot-toast`, `@cloudflare/workers-types`, `commitizen`, `cz-customizable`, `dotenv`, `firebase-functions-test`, `husky`, `ng-mocks`, `pa11y-ci`, `postcss-preset-env`, `rimraf`, `ts-node`, `verdaccio`, `wrangler`, and `baseline-browser-mapping` ([#86c9kxn69](https://app.clickup.com/t/86c9kxn69)).

### Fixed

- **Vitest 4 `matchMedia` Conflict**: Removed the duplicate `Object.defineProperty(window, 'matchMedia', …)` block from `libs/shared/mat-theme-toggle`, `libs/eco-store/core/layout`, and `libs/eco-store/orders/feature/created` test setups; the global `vitest-setup.ts` now handles it via `vi.stubGlobal`, avoiding the "Cannot redefine property: matchMedia" error introduced by Vitest 4 ([#86c9kxn69](https://app.clickup.com/t/86c9kxn69)).
- **Vitest 4 `IntersectionObserver` Constructor**: Switched the global mock from an arrow function to a regular function so `new IntersectionObserver()` (used by Angular's `@defer` viewport trigger) no longer throws "is not a constructor" ([#86c9kxn69](https://app.clickup.com/t/86c9kxn69)).
- **Shared Button UI Test SVG Fetch**: Added `provideHttpClientTesting()` to `SharedButtonUiComponent`'s spec so the icon registry's SVG request is intercepted instead of bubbling up as the unhandled XHR error that Vitest 4 now promotes to a test failure ([#86c9kxn69](https://app.clickup.com/t/86c9kxn69)).
- **nasa-images Initial Bundle Budget**: Bumped the `production` and `staging` initial-bundle warnings from 500kb → 800kb and the `production` error from 900kb → 1mb to absorb the ~6 kB of Angular 21.2.9 / NgRx 21.1.0 / rxjs 7.8.2 patch growth ([#86c9kxn69](https://app.clickup.com/t/86c9kxn69)).

## [2026-05-02] - Shared: Jules Modernization Fixes (PR #1062)

### Changed

- **Firebase Storage Reset on Upload Failure**: Replaced the partial `this.progress.set(0)` in `FirebaseStorageService.upload`'s `catch` block with `this.reset()` so the `fileUrl` signal is also cleared when an upload throws, keeping signal state consistent on error ([#1062](https://github.com/plastikaweb/plastikspace/pull/1062)).
- **Shared Table Lean Architecture**: Removed the unused `DataFormatFactoryService` import and its dead `protected dataFormatFactoryService` injection from `SharedTableUiComponent` ([#1062](https://github.com/plastikaweb/plastikspace/pull/1062)).

## [2026-05-02] - Eco-Store: Cart Shipping Progress & Status Strip

### Changed

- **Shipping Status Box Flattened**: Removed the gradient background, `1px` border, `box-shadow`, and `translateY(-1px)` hover lift on `.cart-order-price-slots__shipping`; replaced with a flat `color-mix(... 12%, transparent)` tinted strip so it no longer reads as a card-in-card inside the price-summary `mat-card` ([#86c9kxfya](https://app.clickup.com/t/86c9kxfya)).
- **Shipping Status Icon Animations Removed**: Dropped the Tailwind `animate-bounce` from the "info" icon and `animate-pulse` from the "check_circle" icon, eliminating the bounce/elastic-easing AI-tell on the cart shipping summary ([#86c9kxfya](https://app.clickup.com/t/86c9kxfya)).
- **Shipping Status Body Text**: Bumped the wrapper from `text-xs` (12px) to `text-sm` (14px) so the remaining-for-free / free-achieved message clears the body-text minimum-size floor ([#86c9kxfya](https://app.clickup.com/t/86c9kxfya)).

## [2026-05-02] - Eco-Store: Orders Detail Typography & Missing Icon

### Changed

- **Orders Detail Eyebrow Labels**: Replaced the `text-xs font-bold tracking-wider uppercase` treatment on the four delivery-summary labels (Method, Time slot, Address, Notes) with `text-sm font-semibold`, fixing the all-caps body-text and tiny-body-text findings (12px → 14px) ([#86c9kwzf1](https://app.clickup.com/t/86c9kwzf1)).
- **Orders Detail Section Headings**: Switched the Delivery Summary and Products section `<h3>` headings from `text-base font-bold tracking-wider uppercase` to `text-lg font-bold tracking-tight`, removing the all-caps body-text tell while keeping a clear typographic hierarchy ([#86c9kwzf1](https://app.clickup.com/t/86c9kwzf1)).
- **Eco-Store Material Symbols Preload**: Added the `chat_bubble_outline` glyph to the Material Symbols Outlined preload/`<noscript>` URL in `apps/eco-store/src/index.html` so the icon used by the order-notes block renders without a fallback flash ([#86c9kwzf1](https://app.clickup.com/t/86c9kwzf1)).

## [2026-05-02] - Eco-Store: Profile Views Alert & Chip Audit Fixes

### Changed

- **Shared Alert Border**: Replaced the asymmetric `border-left: 4px` (the "side-tab accent" AI tell) on `plastik-shared-alert` with a soft full-perimeter `1px` border using `color-mix(... 35%, transparent)`. The variant signal still flows through the tinted background and coloured icon ([#86c9kwxm4](https://app.clickup.com/t/86c9kwxm4)).
- **Profile Avatar Hint Text**: Replaced the `text-[11px] font-bold tracking-widest uppercase` "recommended" hint with `text-sm font-medium tracking-normal italic`, fixing both the all-caps body-text and tiny-text findings ([#86c9kwxm4](https://app.clickup.com/t/86c9kwxm4)).
- **Shared Chip Optional Uppercase**: Added an `uppercase` input on `SharedChipComponent` (default `true` to preserve existing visuals across all consumers); set `[uppercase]="false"` on the profile-feature role chip whose label is long enough to read as body text ([#86c9kwxm4](https://app.clickup.com/t/86c9kwxm4)).

## [2026-05-02] - Eco-Store: Confirm Dialog & Header Trial Badge

### Changed

- **Shared Confirm Dialog Sectioning**: Removed the distinct `bg-surface-container-low` / `bg-surface-container-lowest` backgrounds from the dialog's `<header>` and `<mat-dialog-actions>`; kept the `border-b` / `border-t` separators so the dialog stops reading as a card-in-card while preserving visual hierarchy ([#86c9kwwjg](https://app.clickup.com/t/86c9kwwjg)).
- **Header Trial Badge Typography**: Bumped the trial-status pill from `text-xs / py-1` to `text-sm / py-1.5` so the warning text clears the 12px body-text floor and the pill stays comfortably tappable ([#86c9kwwjg](https://app.clickup.com/t/86c9kwwjg)).

## [2026-05-02] - Eco-Store: Auth Container Footer Typography

### Changed

- **Auth Container Terms/Privacy Footnote**: Replaced the `text-[10px] font-bold tracking-widest uppercase opacity-50` treatment on the shared `eco-store-auth-container` footer fallback with `text-sm font-medium tracking-normal opacity-70`, fixing the all-caps body-text and tiny-body-text findings flagged on every auth screen (login, register, forgot/reset password) ([#86c9kwtb3](https://app.clickup.com/t/86c9kwtb3)).

## [2026-05-02] - Eco-Store: Impeccable UI Audit Fixes on Products Page

### Changed

- **Sidenav Category Icons Toned Down**: Replaced raw `[style.color]` with a `color-mix(... in oklch ...)` blend on `.category-icon` so vivid hues (e.g. purple) render as soft, organic accents instead of the "AI palette" pattern flagged by the audit ([#86c9kwk3x](https://app.clickup.com/t/86c9kwk3x)).
- **Header Toolbar Visual Weight**: Removed the redundant `box-shadow` and `border-bottom` from `mat-toolbar`; the visual weight already lives on the `<eco-header>` wrapper, eliminating the "card-in-card" tell ([#86c9kwk3x](https://app.clickup.com/t/86c9kwk3x)).
- **Product Quantity Stepper Styling**: Removed the heavy `border-2 / bg-surface-variant / rounded-2xl` wrapper around the +/- controls and switched the add-button icon to the `--mat-sys-on-primary` token; the round icon buttons themselves provide the visual grouping in both light and dark mode ([#86c9kwk3x](https://app.clickup.com/t/86c9kwk3x)).
- **Favorite Button Animation & Color**: Replaced the elastic `cubic-bezier(0.175, 0.885, 0.32, 1.275)` heart-pop easing with the M3 standard `cubic-bezier(0.22, 1, 0.36, 1)`, softened the keyframes (1.4 → 1.25, 1.1 → 1.05) and wrapped `icon-color` with `light-dark()` so the icon stays legible on dark surfaces ([#86c9kwk3x](https://app.clickup.com/t/86c9kwk3x)).
- **Cart Button Disabled Icon Contrast**: Scoped the bright `--primary-50` icon color to `:not(:disabled)` and added a fallback to the M3 disabled on-surface token, fixing the 1.1:1 contrast when the cart is empty ([#86c9kwk3x](https://app.clickup.com/t/86c9kwk3x)).
- **Shared Chip Vertical Padding**: Bumped chip padding from `py-1` to `py-2.5` so it clears the 8px floor in the project's Tailwind spacing scale ([#86c9kwk3x](https://app.clickup.com/t/86c9kwk3x)).
- **Sidenav Nav-Line Letter Spacing**: Reset Material's wide list-line tracking (`--mat-list-list-item-label-text-tracking: normal`) so category names no longer trip the "wide letter spacing on body text" heuristic ([#86c9kwk3x](https://app.clickup.com/t/86c9kwk3x)).
- **Activity Overlay Loading Text**: Removed `uppercase` and oversized tracking, switched to `text-sm font-semibold tracking-wide` with `py-2.5`, fixing both the "all-caps body text" and "cramped padding" findings ([#86c9kwk3x](https://app.clickup.com/t/86c9kwk3x)).
- **Sidenav Layout Animation Hint**: Added `ng-animate-disabled` on `<mat-sidenav-container>` and a desktop `mat-drawer-content { transition: none }` reset so Material's layout-property transition (`margin-left, margin-right`) does not animate in our `over`/`side` configuration ([#86c9kwk3x](https://app.clickup.com/t/86c9kwk3x)).

## [2026-05-01] - Code Quality Refinements: Jules Review & Convention Alignment

### Added

- **Concurrent PocketBase Schema Sync**: Added a `processInChunks` utility and `pb.autoCancellation(false)` to `apps/eco-store/scripts/sync-pocketbase-schema.js`, parallelising the three sync passes (create, update, views) in chunks of 10 to reduce wall-clock time on large schemas ([#86c9kq61r](https://app.clickup.com/t/86c9kq61r)).

### Changed

- **SharedTableUiComponent Reactive Sync**: Replaced the `ngOnInit` signal-truthiness checks with proper `effect()`-based synchronisation for `data`, `filterCriteria`/`filterPredicate`, `sort`/`matSort` and `matPaginator`, so lazy `@defer` table controls hydrate correctly ([#86c9kq61r](https://app.clickup.com/t/86c9kq61r)).
- **Private Fields Migration**: Converted the `private` modifier to ES6 `#` private fields in `ViewportTransitionNameDirective`, `CountdownService`, `ErrorHandlerService`, `WithCartQuantityPipe`, `BytesToSizePipe`, `DataFormatFactoryService` and `SharedTableUiComponent` to comply with the project's ESLint `no-restricted-syntax` rule ([#86c9kq61r](https://app.clickup.com/t/86c9kq61r)).
- **Public API JSDoc Coverage**: Added or normalised JSDoc on `SkipLinkComponent`, `BytesToSizePipe`, `SharedUtilDynamicBgColorDirective`, `SafeFormattedPipe`, `FirebaseStorageService`, `DataFormatFactoryService` and `SharedUtilFormattersService`, removing legacy `@description` tags and standardising parameter formatting ([#86c9kq61r](https://app.clickup.com/t/86c9kq61r)).
- **Console Statement Cleanup**: Removed prohibited `console.*` calls and orphan commented-out console lines from `FirebaseAuthService`, `store-firebase-crud-feature`, `EcoStoreTenantBaseService`, `transformToString`, `eco-store/app.config` and the user-order facade stub, replacing each with a no-op or descriptive comment ([#86c9kq61r](https://app.clickup.com/t/86c9kq61r)).
- **FirebaseStorageService Error Handling**: Moved the missing-file guard outside the upload `try` block; the catch now re-throws the original error after resetting progress, instead of silently swallowing failures ([#86c9kq61r](https://app.clickup.com/t/86c9kq61r)).
- **SharedUtilFormattersService Whitespace**: Rewrote `quantityFormatter` to interpolate the prefix, formatted number and suffix without leaking whitespace/newlines from the original template literal ([#86c9kq61r](https://app.clickup.com/t/86c9kq61r)).

### Fixed

- **BytesToSizePipe Zero-Byte Output**: The pipe now returns `"0 Bytes"` for a `0` input (previously returned `"n/a"`) and only returns `"n/a"` for `null`/`undefined`/`NaN` values; the spec was updated accordingly ([#86c9kq61r](https://app.clickup.com/t/86c9kq61r)).
- **DynamicBgColor Default Input**: Default value of the `color` input was the literal string `"color"` (which set `background-color: color` on hover); changed to `""` so the directive becomes a no-op until consumers pass a real colour ([#86c9kq61r](https://app.clickup.com/t/86c9kq61r)).
- **Shared Table Cell Class Binding**: Replaced the broken `[class]="\`py-sub ${setCellNgClass(column)}\`"`(template-literal-stringifying an object to`"[object Object]"`) with a concatenated `[class]`plus per-flag`[class.mat-cell-input]`/`[class.mat-cell-link]`bindings, and removed the now-unused`setCellNgClass` method ([#86c9kq61r](https://app.clickup.com/t/86c9kq61r)).

## [2026-05-01] - Eco-Store: Shared Hero Header Library & Responsive Polish

### Added

- **Hero Header Library**: Created `@plastik/eco-store/hero-header` (`libs/eco-store/shared/hero-header`) — a new shared UI library owning the recurring hero-header pattern (organic background, responsive typography, subtitle/title/extras layout) with inputs (`title`, `icon`, `subtitle`, `compact`, `revealDelay`, `headerRole`, `titleClass`, `subtitleClass`) and a `[heroAction]` projection slot for trailing actions ([#86c9hdf9z](https://app.clickup.com/t/86c9hdf9z)).
- **Hero Header Integration**: Refactored eight consumer views (products list/detail, orders list/detail, cart shipping/summary/confirmation, profile) to use the new shared component, removing inline `.hero-header` markup duplication ([#86c9hdf9z](https://app.clickup.com/t/86c9hdf9z)).

### Changed

- **Hero Header Styles Migration**: Moved the `.hero-header`, `.hero-content`, `.category-title` and `.category-subtitle` rules out of the global `apps/eco-store/src/styles/_components.scss` into the new component (using `ViewEncapsulation.None` so projected content remains styled) ([#86c9hdf9z](https://app.clickup.com/t/86c9hdf9z)).
- **Responsive Spacing Polish**: Replaced magic spacing values with `--space-*` design tokens, normalized the mobile breakpoint to Tailwind's `sm` (640px), made vertical padding symmetric and breathable, and unified `margin-bottom` across viewports ([#86c9hdf9z](https://app.clickup.com/t/86c9hdf9z)).
- **Title Row Alignment**: Switched the structured title row to `items-end` baseline alignment with a `gap-4` separator so trailing actions (sort selectors, buttons, chips) line up cleanly with the title baseline ([#86c9hdf9z](https://app.clickup.com/t/86c9hdf9z)).
- **Orders Detail Header**: Stacked the subtitle block and "View PDF" button on mobile (`flex-col` → `sm:flex-row`), fixed an incorrect `flex-1` on the receipt icon, bumped the order title from `text-base` to `text-lg`, and added an `aria-label` and explicit `type="button"` on the action ([#86c9hdf9z](https://app.clickup.com/t/86c9hdf9z)).
- **Cart Steps Spacing**: Replaced `py-8` with `pb-8` on the section directly below the hero in shipping, summary, and confirmation steps to remove ~32px of duplicated breathing room created by the hero's own bottom padding ([#86c9hdf9z](https://app.clickup.com/t/86c9hdf9z)).

## [2026-04-28] - Eco-Store: Breadcrumb Navigation Library & UI Accessibility

### Added

- **Breadcrumbs Library**: Created `@plastik/eco-store/breadcrumbs` (`libs/eco-store/shared/breadcrumbs`) — a new shared UI library providing a responsive, accessible breadcrumb navigation bar with integrated back button, skeleton loading states, optional Material icons, and full i18n support via `ngx-translate` ([#86c9hdff3](https://app.clickup.com/t/86c9hdff3)).
- **Order Detail Breadcrumbs**: Integrated `EcoStoreBreadcrumbsComponent` into `EcoStoreOrdersDetailComponent` with a two-level trail (orders list → order detail) and a reactive `breadcrumbItems` computed signal ([#86c9hdff3](https://app.clickup.com/t/86c9hdff3)).
- **Product Detail Breadcrumbs**: Integrated `EcoStoreBreadcrumbsComponent` into `EcoStoreProductFeatureComponent` with a three-level trail (store → category → product) and skeleton placeholders while data loads ([#86c9hdff3](https://app.clickup.com/t/86c9hdff3)).

### Changed

- **Responsive Accessibility Optimization**: Refined `StoreWindowComponent` and `SharedCountdownUiComponent` to hide labels and prefixes on mobile and tablet (`lg` breakpoint) to maximize space for primary countdown content. Implementation uses a separate `sr-only` span for screen readers and `aria-hidden` visual labels, ensuring full accessibility without layout compromises ([#86c9hv1mf](https://app.clickup.com/t/86c9hv1mf)).

### Fixed

- **Store Status Visibility**: Standardized status chip label responsive behavior across all store views, ensuring the primary state is always available to assistive technologies regardless of visual layout ([#86c9hv1mf](https://app.clickup.com/t/86c9hv1mf)).

## [2026-04-27] - Eco-Store: Hero Spacing Standardization & UI Modernization

### Added

- **Responsive Sort Selector**: Enhanced `SortSelectorComponent` with a dual-layout strategy: a compact icon-only view with tooltips for mobile devices and a full label+icon view for desktop, improving usability across viewports ([#86c9hddft](https://app.clickup.com/t/86c9hddft)).

### Changed

- **Hero Spacing Standardization**: Standardized bottom spacing for hero-header sections across all eight major pages (products, orders, profile, cart) using the `var(--space-lg)` (1.5rem) design token, ensuring visual rhythm and consistency ([#86c9hddft](https://app.clickup.com/t/86c9hddft)).
- **Angular Material Modernization**:Workspace-wide refactoring of Angular Material button directives to use modern camelCase selectors (`matButton`, `matIconButton`, `matFabButton`) for improved consistency with Angular standards ([#86c9hddft](https://app.clickup.com/t/86c9hddft)).
- **Product Detail Layout**: Refined the product detail feature by centralizing category metadata, favorite actions, and product tags within the hero header, eliminating redundant overlays and decluttering the media section ([#86c9hddft](https://app.clickup.com/t/86c9hddft)).
- **Profile Page Refinement**: Aligned trial banner and loading skeleton spacing with global design tokens and simplified the template structure by removing unnecessary layout wrappers ([#86c9hddft](https://app.clickup.com/t/86c9hddft)).
- **Breadcrumb Navigation**: Standardized breadcrumb layout in detail views with integrated "back" action and improved responsive behavior for long category names ([#86c9hddft](https://app.clickup.com/t/86c9hddft)).
- **Shared UI Consistency**: Updated shared components including table actions, form selectors, snackbars, and image croppers to follow the new standardized Material button patterns.

### Fixed

- **Order Number Overflow**: Implemented dynamic width constraints and text truncation for order identifiers in `OrderCardComponent`, preventing layout breaks on narrow mobile viewports ([#86c9hddft](https://app.clickup.com/t/86c9hddft)).
- **Hero Typography**: Fixed category title scaling on small screens using fluid typography (`clamp`) to prevent text clipping on mobile devices.

## [2026-04-24] - Eco-Store: Bundle Size Fix & Price Summary Refactor

### Added

- **Price Summary Component**: Extracted `EcoStorePriceSummaryComponent` into a new shared library `@plastik/eco-store/price-summary`, replacing the former `CartOrderSummaryComponent` for reuse across cart steps and orders detail.

### Changed

- **Bundle optimization**: Moved `ecoStoreOrdersStore` and `ecoStoreCartStore` back to the lazy layout chunk by removing their static import from `EcoStorePrefixTitleService` and inlining the order title resolution into `layout.routes.ts`.
- **Order detail title**: The dynamic browser tab title for order detail (e.g. "Order #1234") is now resolved inline in the lazy layout routes, preserving correctness for list-to-detail navigations.
- **Router barrel cleanup**: Removed `EcoStoreOrdersDetailRouteTitleService` from the `@plastik/eco-store/core/router-state` barrel to prevent accidental tree-shaking bypass through the shared barrel import.
- **Cart feature API**: Removed `CartOrderSummaryComponent` from the cart feature public API (`index.ts`) and deleted the component files; use `EcoStorePriceSummaryComponent` from `@plastik/eco-store/price-summary` instead.

### Fixed

- **Initial bundle error**: Resolved the production build failure caused by the initial bundle exceeding the 900 kB error budget (970 kB → 812 kB).

## [2026-04-22] - Eco-Store: Orders Detail Feature & UI Improvements

### Added

- **Orders Detail Feature**: Implemented a new library `@plastik/eco-store/orders/feature/detail` providing a comprehensive view for individual orders with itemized lists, logistics summaries, and total breakdowns ([#86c8cjgma](https://app.clickup.com/t/86c8cjgma)).
- **Orders Detail Resolver**: Added `ecoStoreOrdersDetailResolver` to ensure order data is hydrated and state is synchronized before the detail view renders ([#86c8cjgma](https://app.clickup.com/t/86c8cjgma)).
- **Unauthenticated Orders Guard**: Implemented `ecoStoreNotLoggedOrdersGuard` to protect order-related routes and ensure proper authentication state management ([#86c8cjgma](https://app.clickup.com/t/86c8cjgma)).
- **Dynamic Detail Titles**: Created `EcoStoreOrdersDetailRouteTitleService` to provide reactive, context-aware page titles (e.g., "Order #1234") for the browser tab ([#86c8cjgma](https://app.clickup.com/t/86c8cjgma)).

### Changed

- **i18n (CA/EN/ES)**: Integrated extensive new translation keys for order details, including pluralized item counts, status labels, and delivery forecast across all three languages ([#86c8cjgma](https://app.clickup.com/t/86c8cjgma)).
- **Shared Alert UI Refinement**: Refactored `SharedAlertUiComponent` with a more flexible flexbox-based layout, improved mobile responsiveness, and better icon/title alignment ([#86c8cjgma](https://app.clickup.com/t/86c8cjgma)).
- **PocketBase Signal State Modernization**: Refactored `withPocketBaseGetOneFeature` to use a modern `async/await` pattern with `firstValueFrom`, providing cleaner error handling and more robust state updates ([#86c8cjgma](https://app.clickup.com/t/86c8cjgma)).
- **Orders List Integration**: Updated the orders list to trigger navigation to the detailed view and enforced the new authentication guards ([#86c8cjgma](https://app.clickup.com/t/86c8cjgma)).
- **Cart UI Polish**: Refined templates for cart summary and shipping steps to ensure visual consistency with the new orders detail layout ([#86c8cjgma](https://app.clickup.com/t/86c8cjgma)).

### Fixed

- **Shared Alert Tests**: Updated `shared-alert-ui.component.spec.ts` to align with the refactored HTML structure and generic button selectors ([#86c8cjgma](https://app.clickup.com/t/86c8cjgma)).

## [2026-04-17] - Workspace: CI/CD Strategy and Documentation Refactor

### Added

- New section in README and Git Flow documentation explaining the dual CI/CD and caching strategy.

### Changed

- Refactored CI workflow to use Nx Cloud consistently and differentiated testing logic (affected on PRs, run-many on develop).
- Updated `nx.json` to enable `nx-cloud` task runner for centralized caching and AI-assisted failure analysis.

## [2026-04-16] - Eco-Store: SSR Reliability and Stability Improvements

### Changed

- Optimized SSR reliability by switching category routes to Server mode to avoid build-time tenant fetch failures ([#86c9c38yr](https://app.clickup.com/t/86c9c38yr)).
- Improved loading stability by ensuring guards and resolvers wait for tenant data before proceeding ([#86c9c38yr](https://app.clickup.com/t/86c9c38yr)).
- Refactored local development workflow with conditional security headers to prevent local SSL/HSTS issues ([#86c9c38yr](https://app.clickup.com/t/86c9c38yr)).
- Enhanced activity store integration and layout scroll management ([#86c9c38yr](https://app.clickup.com/t/86c9c38yr)).

## [2026-04-15] - Eco-Store: Angular SSR and Cloudflare Workers Deployment

### Added

- **Angular SSR Implementation**: Enabled Server-Side Rendering using `@angular/ssr` for Angular 21, improving SEO and initial load performance for the product catalog ([#86c8tzpdf](https://app.clickup.com/t/86c8tzpdf)).
- **Hybrid Rendering Strategy**: Implemented a mixed strategy in `app.routes.server.ts` with prerendering for static auth/landing pages and on-demand SSR for dynamic product and user-specific routes ([#86c8tzpdf](https://app.clickup.com/t/86c8tzpdf)).
- **Cloudflare Workers Assets Deployment**: Configured `wrangler.jsonc` and updated the staging deployment workflow to use `wrangler deploy` for unified server and asset delivery ([#86c8tzpdf](https://app.clickup.com/t/86c8tzpdf)).
- **Server-Side Translation Loading**: Added `ServerTranslateLoader` in `app.config.server.ts` to load i18n JSON files directly from the filesystem during SSR, bypassing network overhead ([#86c8tzpdf](https://app.clickup.com/t/86c8tzpdf)).
- **SSR Documentation**: Created `apps/eco-store/SSR.md` detailing the architecture, configuration, and deployment commands ([#86c8tzpdf](https://app.clickup.com/t/86c8tzpdf)).

### Changed

- **Deployment Workflow**: Migrated `.github/workflows/eco-store-deploy-staging.yml` from GitHub Pages to Cloudflare Workers, removing `_redirects` in favor of server-side routing ([#86c8tzpdf](https://app.clickup.com/t/86c8tzpdf)).
- **CF-Async Script**: Updated `tools/scripts/add-cfasync.cjs` to apply `data-cfasync="false"` to both SSR and CSR index templates, preventing Rocket Loader interference with hydration ([#86c8tzpdf](https://app.clickup.com/t/86c8tzpdf)).
- **App Shell SSR Compatibility**: Refactored `ErrorHandlerService` and `EcoLayoutComponent` with platform checks (`typeof ErrorEvent`, `isTranslationReady` signal) to ensure robust execution in server environments ([#86c8tzpdf](https://app.clickup.com/t/86c8tzpdf)).

## [2026-04-14] - Eco-Store: Cart Merge, Price-Update Notifications & Confirm Dialog Router CTA

### Added

- **Cart merge on login**: Implemented `loadAndMergeUserCart` in `eco-store-cart.store` to automatically merge anonymous localStorage cart items with the authenticated user's remote PocketBase cart on login, summing quantities for duplicate products ([#86c99rw7v](https://app.clickup.com/t/86c99rw7v)).
- **Price-update notification**: Added detection of stale prices when a returning cart is merged; shows an info dialog prompting the user to review updated prices ([#86c99rw7v](https://app.clickup.com/t/86c99rw7v)).
- **Logout cart cleanup**: Added an effect that clears cart entities and localStorage on logout to prevent quantity duplication on the next login session ([#86c99rw7v](https://app.clickup.com/t/86c99rw7v)).
- **Confirm dialog router CTA**: Extended `SharedConfirmDialogService.confirm()` `ok`/`ko` params to accept `{ label, route }` objects that navigate via `[routerLink]` instead of just closing the dialog ([#86c99rw7v](https://app.clickup.com/t/86c99rw7v)).

### Changed

- **i18n (CA/EN/ES)**: Added `cart.mergeNotification` and `cart.priceUpdatedNotification` structured keys (title, message, ko, ok) and `cart.summary.priceChanged` / `cart.summary.priceChangedDescription` keys across all 3 languages ([#86c99rw7v](https://app.clickup.com/t/86c99rw7v)).
- **Alert UI README**: Updated content projection attribute names (`alert-title`, `alert-subtitle`, `alert-extras`) to match the component's current API ([#86c99rw7v](https://app.clickup.com/t/86c99rw7v)).
- **Confirm data-access README**: Updated `confirm()` signature docs to reflect new union-type `ok`/`ko` params and router CTA usage example ([#86c99rw7v](https://app.clickup.com/t/86c99rw7v)).

### Tests

- **Cart store spec**: Expanded `eco-store-cart.store.spec.ts` with comprehensive tests for `loadAndMergeUserCart` (empty carts, merge with remote, quantity summing, price-change notification) and logout behaviour ([#86c99rw7v](https://app.clickup.com/t/86c99rw7v)).

## [2026-04-13] - Eco-Store: Cart UI Refinement and Loading States

### Changed

- **Cart UI Polish**: Removed redundant Material card overrides and refined layout styling across checkout steps ([#86c99ryen](https://app.clickup.com/t/86c99ryen)).
- **Loading States**: Implemented skeleton pulse loaders for cart confirmation and shipping steps to improve perceived performance ([#86c99ryen](https://app.clickup.com/t/86c99ryen)).
- **Order Summary UI**: Refined background styling for the cart order summary card ([#86c99ryen](https://app.clickup.com/t/86c99ryen)).

## [2026-04-12] - Eco-Store: Trial to Active Membership Conversion

### Added

- **Trial Banner Component**: Added `TrialBannerComponent` to `libs/eco-store/profile/basic` to display trial status, days left, and a "Become a Member" call to action ([#86c99eu68](https://www.google.com/search?q=https://github.com/plastikaweb/plastikspace/issues/86c99eu68)).
- **Membership Conversion Logic**: Implemented `convertTrialToActive` in `PocketBaseAuthService` and `pocketBaseUserProfileStore` to allow users to formalize their membership directly from the profile ([#86c99eu68](https://www.google.com/search?q=https://github.com/plastikaweb/plastikspace/issues/86c99eu68)).

### Changed

- **Profile Header Improvements**: Enhanced the profile feature header to display the user's name, role (with icon), and membership date ([#86c99eu68](https://www.google.com/search?q=https://github.com/plastikaweb/plastikspace/issues/86c99eu68)).
- **Refactored Role Icons**: Moved role icon selection logic from individual components to the `pocketBaseUserProfileStore` for better reusability ([#86c99eu68](https://www.google.com/search?q=https://github.com/plastikaweb/plastikspace/issues/86c99eu68)).
- **Translations**: Added multi-language support for trial messages, membership status, and address management empty states ([#86c99eu68](https://www.google.com/search?q=https://github.com/plastikaweb/plastikspace/issues/86c99eu68)).

## [2026-04-11] - Eco-Store: PocketBase Performance Improvements

### Added

- **Benchmark Script**: Added `apps/eco-store/scripts/benchmark-order.ts` to measure order creation performance end-to-end against a running PocketBase instance.

### Performance

- **Order Hook — N+1 Fix**: Refactored `on_create_order.pb.js` to pre-fetch all products and their categories in two bulk queries before processing items, eliminating per-item `findRecordById` calls and significantly reducing order validation time.
- **Order Hook — Cart Cleanup Batching**: Wrapped the post-order cart deletion loop in `e.app.runInTransaction()` so SQLite issues a single commit/fsync for the whole batch instead of one per cart row.
- **Cycle Cron — N+1 Fix**: Refactored `cycle_cron.pb.js` `order_cycle_init` into a three-pass algorithm (plan → pre-fetch existing cycles in one query → create), replacing the previous per-tenant `findFirstRecordByFilter` calls.
- **Cycle Cron — Status Update Batching**: Batched all expired cycle status updates in `order_cycle_status_watcher` inside a single transaction, rolling back the whole batch on failure so the next cron tick retries cleanly.
- **Default Address Hook**: Extracted shared logic from `single_default_address.pb.js` into a reusable `clearOtherDefaults` function and batched the sibling-address `default=false` updates inside a single transaction, reducing N commits to one.
- **Seed Script**: Parallelized initial fixture fetching, order cycle creation, and order generation in `seed.ts` using `Promise.all`. Replaced custom `SeedUser`/`SeedProduct` interfaces with PocketBase's `RecordModel` type.

### Fixed

- **Markdownlint**: Added `**/CLAUDE.md` to the ignore list in `.markdownlint-cli2.yaml` to prevent false linting errors on AI context files.

## [2026-04-10] - Eco-Store: Address Management Enhancements

### Added

- **Edit Address**: Implemented full edit address flow with route-based navigation (`:id`), form pre-population from the store, and optimistic update ([#86c92g5yz](https://app.clickup.com/t/86c92g5yz)).
- **New Address Form**: Implemented a comprehensive form for adding new delivery addresses with full validation ([#86c92g5yz](https://app.clickup.com/t/86c92g5yz)).
- **Spanish Zip Validator**: Added a new custom validator `zipValidator` for Spanish postal codes with associated unit tests ([#86c92g5yz](https://app.clickup.com/t/86c92g5yz)).
- **CanDeactivate Guard**: Added `ecoStoreProfileAddressesCanDeactivateGuard` to prevent accidental data loss when navigating away from modified forms ([#86c92g5yz](https://app.clickup.com/t/86c92g5yz)).
- **Loading UI**: Implemented skeleton loading states for the addresses list to improve perceived performance ([#86c92g5yz](https://app.clickup.com/t/86c92g5yz)).

### Changed

- **Edit Address UX**: The address card being edited is visually dimmed with reduced opacity and disabled interactions to avoid confusion ([#86c92g5yz](https://app.clickup.com/t/86c92g5yz)).
- **Address Card Accessibility**: Enhanced `AddressCardComponent` with computed ARIA labels for better screen reader support ([#86c92g5yz](https://app.clickup.com/t/86c92g5yz)).
- **Localization**: Synchronized Catalan, Spanish, and English translations for all address management features including update notifications ([#86c92g5yz](https://app.clickup.com/t/86c92g5yz)).
- **Profile Store**: Extended `pocketBaseUserProfileStore` with optimistic updates for address creation and editing ([#86c92g5yz](https://app.clickup.com/t/86c92g5yz)).

## [2026-04-09] - Eco-Store: Address Card UI and Profile Addresses Feature

### Added

- **Address Card Component**: Created a new reusable `@plastik/shared/address-card/ui` component for displaying user addresses with selection and action slots ([#86c92g5yn](https://app.clickup.com/t/86c92g5yn)).
- **Profile Addresses Feature**: Implemented a new library `@plastik/eco-store/profile/addresses` for managing user delivery addresses ([#86c92g5yn](https://app.clickup.com/t/86c92g5yn)).
- **Unit Testing**: Implemented unit tests for `AddressCardComponent` and `EcoStoreProfileAddressesFeatureComponent`.
- **Localization**: Added address-related translation strings for Catalan, English, and Spanish.

### Changed

- **Address Selector**: Refactored `AddressSelectorTypeComponent` to use the new `AddressCardComponent`, improving code reuse and visual consistency ([#86c92g5yn](https://app.clickup.com/t/86c92g5yn)).
- **User Profile Store**: Updated `pocketBaseUserProfileStore` to support address management operations (set default, delete).
- **Documentation**: Initialized README files for the new address feature library and updated existing shared UI documentation.
- **PocketBase Hooks**: Renamed and modernized `single_default_address` PocketBase hook to follow `.pb.js` naming convention.

## [2026-04-08] - Eco-Store: Profile Avatar and Image Cropper Integration

### Added

- **Profile Avatar Feature**: Implemented a new library `@plastik/eco-store/profile/avatar` for managing user profile images ([#86c92g5xk](https://app.clickup.com/t/86c92g5xk)).
- **Shared Image Cropper**: Created a reusable `@plastik/shared/img-cropper/ui` component using `ngx-image-cropper` with support for drag and drop and validation ([#86c92g5xk](https://app.clickup.com/t/86c92g5xk)).
- **Avatar Management**: Integrated avatar upload, cropping, and deletion into the profile settings ([#86c92g5xk](https://app.clickup.com/t/86c92g5xk)).
- **Localization**: Added avatar-related translation strings for Catalan, English, and Spanish.
- **Unit Testing**: Added comprehensive test suites for the new avatar and image cropper components.
- **Documentation**: Initialized README files for the new libraries.

### Changed

- **User Profile Store**: Updated `pocketBaseUserProfileStore` and `PocketBaseAuthService` to support avatar updates and deletions ([#86c92g5xk](https://app.clickup.com/t/86c92g5xk)).
- **Profile Navigation**: Integrated the avatar feature into the profile sidenav and routing.
- **UI Consistency**: Refined the profile and product sidenav components for better multi-language support.

## [2026-04-07] - Eco-Store: Profile UI Refinement and Documentation

### Added

- **Profile Form UI**: Applied bolder styling for the Eco-Store profile feature header using outlined components echoing product list views ([#86c92g5x5](https://app.clickup.com/t/86c92g5x5)).
- **Form Layout**: Handled loading state visualization directly on the profile container mapping `profileStore.isLoading()`.
- **Localization**: Added missing profile form translation strings for English and Spanish.
- **Documentation**: Linked profile management feature in core `apps/eco-store/README.md` and initialized feature-specific README doc.

## [2026-04-05] - Eco-Store: Trial Period Expiration Guard

### Added

- **Trial Expired Guard**: Implemented a new guard to prevent checkout when the user's trial has expired, redirecting them to their profile to formalize membership ([#86c93cga0](https://app.clickup.com/t/86c93cga0)).
- **Checkout Protection**: Integrated the trial expiration check into shipping and confirmation steps of the cart checkout flow ([#86c93cga0](https://app.clickup.com/t/86c93cga0)).

## [2026-04-01] - Eco-Store: Authentication Refactoring and Modernization

### Added

- **Modular Auth Features**: Refactored authentication into dedicated standalone feature libraries ([#86c8cjgmy](https://app.clickup.com/t/86c8cjgmy)).
  - `@plastik/eco-store/auth/container`: Shared branded container for auth views.
  - `@plastik/eco-store/auth/feature/login`: Refactored login with modern patterns.
  - `@plastik/eco-store/auth/feature/forgot-password`: New password recovery request feature.
  - `@plastik/eco-store/auth/feature/forgot-password-sent`: New confirmation view for recovery emails.
  - `@plastik/eco-store/auth/feature/reset-password`: New secure password reset feature.
- **Shared Form Providers**: Introduced specialized providers to simplify Formly configuration ([#86c8cjgmy](https://app.clickup.com/t/86c8cjgmy)).
  - `providePlainInputFormly`: Registers standard input types and validation messages.
  - `registerAuthValidatorsTranslateExtension`: Centralized translation for auth-specific validators.
- **Form Configuration Utility**: Created `@plastik/shared/auth/util/config` to centralize auth form structures with full translation support.

### Changed

- **Modern Angular Adoption**: Updated all authentication components to use `inject()`, `signals`, and `ChangeDetectionStrategy.OnPush`.
- **PocketBase Integration**:
  - Refactored `PocketBaseAuthService` and `pocketBaseUserProfileStore` to use modern reactive patterns.
  - Improved password reset logic with better error handling and signal-based loading states.
  - Added `on_password_reset.pb.js` PocketBase hook to send branded, localized HTML emails for password recovery.
- **UI/UX Refinement**:
  - Standardized all auth views to use the new `EcoStoreAuthContainerComponent`.
  - Improved form validation feedback with immediate error visibility.
  - Refined "Back to Store" navigation for PWA standalone mode.
- **Documentation**: Comprehensive updates to README files and JSDoc documentation across authentication and form utility libraries.
- **Localization**: Added missing translation keys for password validation and recovery flows in English, Spanish, and Catalan.

### Fixed

- **Validation Translations**: Resolved issues where password mismatch errors were displayed as untranslated keys by aligning validator return values with Formly's translation mechanism ([#86c8cjgmy](https://app.clickup.com/t/86c8cjgmy)).
- **Type Safety**: Improved `ResetPasswordData` and `LoginData` interfaces for better consistency across the auth stack.

## [2026-03-28] - Eco-Store: Cart Navigation and Shipping Guards

### Added

- **Cart Guards**: Implemented new guards to ensure a smooth cart checkout flow ([#86c8ghha8](https://app.clickup.com/t/86c8ghha8)).
  - `emptyCartGuard`: Automatically redirects the user to the store if the cart is empty.
  - `shippingInfoGuard`: Ensures all required shipping information (address, method, day, time) is selected before proceeding to confirmation.
  - `ecoStoreNotLoggedShippingGuard`: Prompt users to log in or continue as guest when accessing the shipping step.
- **Localization**: Added `notLogged` translation keys for guest checkout prompts.

### Changed

- **ecoStoreCartStore**:
  - Added `isShippingOk` computed signal to centralize shipping validation logic.
  - Automated state reset when all items are removed from the cart.
  - Updated `_recalculatePrices` to handle empty cart states using `withResetEntities`.
- **UI Components**:
  - `EcoMenuComponent` & `EcoMobileNavComponent`: The cart link and buttons are now disabled when the cart is empty, providing immediate visual feedback.
  - Refined translucent background transparency in `_base.scss` and mobile navigation for better readability.
- **Cart Logic**:
  - `cartShippingResolver`: Refactored to use `take(1)` for consistent stream completion.
  - `shippingAvailableGuard`: Integrated `take(1)` for cleaner lifecycle management.

## [2026-03-27] - Eco-Store: Implement Reset Entities and PocketBase Signal State Improvements

### Added

- **Signal State Reset Library**: Created `@plastik/signal-state/reset` to centralize store state resetting logic ([#86c8z1v9g](https://app.clickup.com/t/86c8z1v9g)).
  - Features: `withResetEntities` signal store feature for complete state and entity removal.

### Changed

- **PocketBase Store Features**: Updated `withPocketBaseListFeature`, `withPocketBaseCrud`, and `withPocketBaseGet` to support an `autoLoad` parameter (boolean or function) and a `loaded` state flag ([#86c8z1v9g](https://app.clickup.com/t/86c8z1v9g)).
- **Store Refactoring**:
  - `ecoStoreCartStore`: Replaced manual reset logic with `withResetEntities`.
  - `ecoStoreOrdersStore`: Integrated `withPocketBaseCrud` with `autoLoad` based on authentication state.
- **UI Components**:
  - `EcoMenuComponent` & `EcoMobileNavComponent`: Improved signal usage for cart data and modernized logout navigation logic.
  - `useCartBumpAnimation`: Refactored to accept individual signals for better reactivity and reduced dependency on the full store.

## [2026-03-26] - CSS Compatibility: Fix Styles in Old Systems and Browsers

### Fixed

- **CSS Polyfills**: Added `postcss-preset-env` (`^11.2.0`) to polyfill `light-dark()` and `color-mix()` CSS functions, ensuring consistent visual rendering in older browsers and systems ([#86c909hzm](https://app.clickup.com/t/86c909hzm)).
- **PostCSS Configuration**: Updated `.postcssrc.json` to enable `postcss-preset-env` with `stage: false` and explicit feature flags (`light-dark-function`, `color-mix`) alongside `preserve: true` to maintain modern syntax for supporting browsers.

## [2026-03-26] - Eco-Store: PocketBase Tooling & Asset Refinement

### Changed

- **PocketBase Script Execution**: Modernized `eco-store:pb:seed-gen` and `eco-store:pb:push-gen` scripts in `package.json` to use Node's native `--experimental-strip-types` flag, eliminating the dependency on the deprecated `ts-node/esm` loader.
- **Resource Management**: Renamed the generic `no-results.png` asset to a more descriptive `empty.png` to better align with its use across different empty states and updated all component and documentation references.
- **Documentation**: Updated `POCKETBASE.md` to reflect the latest script usage and environment requirements.

## [2026-03-26] - Eco-Store: Reactive Language Localization

### Added

- **Shared Translation Library**: Created a new `@plastik/shared/translation` library to centralize language management and switching logic ([#86c8cjgh7](https://app.clickup.com/t/86c8cjgh7)).
  - Features: `LanguageSwitcherComponent` for UI and `LanguageSwitcherService` for state management.
  - Implemented persistent language selection using `localStorage`.
- **Reactive i18n**: Integrated `ngx-translate` with Angular Signals for reactive UI updates upon language change ([#86c8cjgh7](https://app.clickup.com/t/86c8cjgh7)).

### Changed

- **State Management**: Refactored `EcoStoreTenantStore` to use reactive signals derived from `TranslateService`, ensuring consistent localization across the application ([#86c8cjgh7](https://app.clickup.com/t/86c8cjgh7)).
- **UI & Accessibility**:
  - Modernized `LanguageSwitcherComponent` with Signal-based inputs and outputs.
  - Updated `index.html` and `AppConfig` to support improved translation initialization.
  - Comprehensive updates to Catalan and Spanish translations with new shared translation keys.
- **Project Configuration**:
  - Added path mapping for `@plastik/shared/translation` in `tsconfig.base.json`.
  - Updated root and app-specific READMEs with a reference to the new translation library.

### Fixed

- **Language Initialization**: Resolved issues where the default language was incorrectly applied on initial load by implementing a robust detection strategy in `LanguageSwitcherService` ([#86c8cjgh7](https://app.clickup.com/t/86c8cjgh7)).
- **Translation Consistency**: Manually synchronized English translations with the new shared translation keys found in Catalan and Spanish versions.

## [2026-03-25] - Eco-Store: Membership Status and Trial Periods

### Added

- **Membership & Trial Periods**: Implemented a comprehensive membership status system supporting `ACTIVE`, `INACTIVE`, `SUSPENDED`, and `TRIAL` states ([#86c90gdxn](https://app.clickup.com/t/86c90gdxn)).
- **Trial Period UX**:
  - Added visual trial status badges in the header and user menu with countdown timers (e.g., "Trial — 5 days left").
  - Implemented an automated "Trial Expired" workflow that prevents checkout and redirects users to formalize their membership.
  - Created a new trial-themed Material symbol (`history_toggle_off`) for the user profile menu.
- **Product Requirements Document (PRD)**: Added `apps/eco-store/eco-store-req.md` containing the full project requirements, objectives, and roadmap for the Eco Store platform.
- **Enhanced PocketBase Tooling**:
  - Added `seed.ts` for automated generation of realistic test data (tenants, users, products, order cycles, and historical orders).
  - Added `push-to-staging.ts` for streamlined deployment of local schema and data to the staging environment.
  - Added new npm scripts for easy seeding and staging management (`eco-store:pb:seed-gen`, `eco-store:pb:push-gen`).
- **Development Agent Skills**: Added a comprehensive set of agent skills and references for Angular development, documentation co-authoring, and frontend design to enhance AI pair programming efficiency.

### Changed

- **User Profile Data Management**:
  - Refactored `pocketBaseUserProfileStore` to include reactive trial logic using signals (`isTrial`, `isTrialExpired`, `trialDaysLeft`).
  - Updated `PocketBaseUser` entity to support the new membership fields.
- **Cart & Checkout Logic**: Updated the cart summary to intercept checkout attempts for expired trials, showing a clear call-to-action dialog.
- **Internationalization**: Comprehensive updates to Catalan and Spanish translations for all trial and membership-related strings.
- **Dependency & Build Config**: Updated `package.json` with new TypeScript-based scripts and `cspell.json` to ignore the new documentation.
- **Code Standardization**:
  - Standardized `EcoStoreAuthLoginComponent` and `PwaNavigationService` to follow project standards by using ES6 private fields (`#`) for injected services.
  - Added missing JSDoc documentation for `goBack` method in the login component.

## [2026-03-24] - Eco-Store: SEO Optimization & PWA Navigation

### Added

- **PWA Standalone Navigation**: Implemented a conditional "Back" button for the login view in PWA standalone mode to ensure iOS users can navigate back to the store.
- **Centralized PWA Detection**: Created `PwaNavigationService` to reliably detect standalone mode across the application with iOS fallbacks.
- **Documentation & Testing**: Added README documentation and comprehensive unit tests for `PwaNavigationService` and updated tests for the login component navigation.

### Fixed

- **SEO Robots Configuration**: Added `robots.txt` to properly manage web crawler access and prevent indexing of private routes like cart and orders. Fixed Lighthouse error where `robots.txt` was returning HTML content.
- **Theme Color Consistency**: Updated `manifest.webmanifest` theme and background colors to match the brand's primary organic aesthetic.

## [2026-03-24] - Eco-Store: Layout Refinement and Global UX Polish

### Added

- **Modern Scrollbar Styling**: Implemented a comprehensive, mode-aware global scrollbar design using both standard `scrollbar-color` and `::-webkit-scrollbar` pseudo-elements. Features primary-hue tinted thumbs, rounded tracks, and smooth hover transitions for a premium, integrated feel across all browsers ([#86c8zmfne](https://app.clickup.com/t/86c8zmfne)).

### Changed

- **Login View Optimization**:
  - Significantly reduced the vertical footprint of the login card to ensure full visibility on smaller viewports (targeted at 725px window height).
  - Refined the "Hero Header" with more compact typography and a scaled-down brand logo (h-24 → h-20).
  - Tightened form field spacing and action button margins for improved informational density without sacrificing readability.
- **Theme Selector Polish**: Re-engineered the floating theme toggle with a subtle glassmorphism backdrop (`backdrop-blur-md` + semi-transparent tint) and refined corner positioning. Added premium hover interactions (opacity and color shifts) to make the utility feel more intentional and integrated with the organic aesthetic.
- **Layout Architecture Simplification**:
  - Removed the redundant `bodyScrollable` route data logic and its associated side-effect in `EcoStoreLayoutService`.
  - Shifted to a cleaner, browser-native overflow strategy that eliminates unnecessary DOM manipulation while maintaining layout stability.
- **View Transitions Refinement**:
  - Streamlined the view transition architecture by removing the manual `ViewTransitionService.setActiveId` dependency from Cart and Product features ([#86c8mf3k6](https://app.clickup.com/t/86c8mf3k6)).
  - Shifted to a cleaner implementation that relies on the native Angular Router `withViewTransitions()` and pure CSS transition names, reducing reactive overhead in component templates.
- **Template Optimization**: Improved `@for` loop efficiency in Product Detail by switching to `$index`-based tracking for images and features, ensuring more robust rendering for dynamic content lists.

### Fixed

- **Viewport Scroll Issues**: Resolved several scroll-related issues ([#86c8mf3k6](https://app.clickup.com/t/86c8mf3k6)):
  - Enabled native `withInMemoryScrolling` in the router configuration for automatic top-scroll restoration and anchor link support.
  - Optimized the global layout scroll logic in `EcoStoreLayoutService` to ensure reliable restoration on mobile (iOS/iPad) by using immediate `auto` behavior and manual `scrollTop` resets.
  - Eliminated restrictive `overflow-y-hidden` enforcements on standalone pages like Login to ensure full viewport scroll.
- **Mobile UX Polish**: Standardized `h-screen` and `overflow-y-auto` combinations across the App Shell to provide a predictable, native-feeling scrolling experience on touch devices.

## [2026-03-23] - Eco-Store: Comprehensive Theming, UI/UX and Performance Overdrive

### Added

- **Light & Dark Mode Integration**: Full mode-aware design system implementation for the `eco-store` application using `light-dark()` CSS functions and OKLCH-derived color scales ([#86c8xhbvw](https://app.clickup.com/t/86c8xhbvw)).
- **Organic and Kind Aesthetic**: Implemented "Earthy Elegance" principles across the workspace, utilizing glassmorphism (`backdrop-blur-xl`), primary-hue organic glows, and earthy tinted neutrals to evoke proximity and warmth.
- **Cinematic Entrance Animations**: Enhanced `reveal-up` utility with organic scale (0.96 → 1) and temporary blur reveals for a premium, "Alive" feel in list item entrances.
- **Fetch Priority Optimization**: Integrated `fetchpriority` attribute logic into `SharedImgContainerComponent` to prioritize critical above-the-fold images (LCP) automatically.

### Changed

- **Login View Redesign**: Completely overhauled the login experience with a modern glassmorphism aesthetic, high-impact editorial typography, and improved semantic hierarchy.
- **Cart & Checkout Refinement**:
  - Enhanced Order Summary card with warmer tinted backgrounds and high-contrast editorial totals.
  - Improved Delivery Summary in the confirmation step to include address names and phone numbers with specialized icon branding.
  - Refined Address and Shipping selectors to integrate selection "checks" perfectly with card borders, eliminating visual gaps.
- **Mobile Menu Contrast Fix**: Re-engineered the floating mobile navigation with mode-aware semantic colors (`neutral-600` light / `neutral-300` dark) and high-impact active states (font-weight 800) for WCAG AA compliance.
- **Sidenav Theming**: Fixed dark mode contrast issues for category buttons by implementing official M3 `secondary-container` tokens and editorial-style group headers.
- **Product Card "Overdrive"**: Upgraded product interactions with multi-layered premium shadows, primary-hue hover glows, and tactile haptic feedback (active scale).
- **State Efficiency**: Optimized `ecoStoreProductsStore` by pre-calculating category lookup Maps, reducing translation complexity from **O(N\*M)** to **O(N+M)** for product lists.
- **Rendering Performance**: Refined `products-grid` with improved padding and Z-index choreography to ensure "overdrive" shadows render perfectly without clipping.
- **Bundle Size Optimization**:
  - **Formly Infrastructure Decoupling**: Moved `EcoStoreFormlyModule` from the initial application shell to specific lazy-loaded routes, significantly reducing the initial bootstrap bundle.
  - **Lazy Store Injection**: Refactored `EcoStorePrefixTitleService` to use dynamic injection, resolving reactive page titles without pulling heavy domain stores into the main chunk.
  - **Deferred Core UI**: Wrapped the global activity overlay in a `@defer` block to prioritize critical path rendering.

### Fixed

- **Shadow Clipping**: Resolved persistent "cut shadow" artifacts by removing restrictive `overflow-hidden` and `content-visibility` properties during active hover states.
- **Corner Radius Synchronization**: Fixed a bug where upper corner radii appeared to disappear on hover by explicitly synchronizing image container and card border-radius variables.
- **Dark Mode Visibility**: Corrected multiple instances of low-contrast elements in dark mode, particularly in sidenav category lists and mobile navigation backgrounds.

## [2026-03-19] - Order Deletion Functionality

### Added

- **Order Deletion**: Integrated a new delete order functionality with a confirmation dialog in the `EcoStoreOrdersListComponent` ([#86c8t8rvr](https://app.clickup.com/t/86c8t8rvr)).

## [2026-03-18] - Order Search and Text Highlighting

### Added

- **Text Highlighting Utility**: Created a new `@plastik/shared/util/highlight` library with a standalone `HighlightPipe` for accent-insensitive text matching ([#86c8r2apa](https://app.clickup.com/t/86c8r2apa)).
- **Search Result Highlighting**: Integrated word highlighting in `OrderCardComponent` to visually emphasize search terms within order item names ([#86c8r2apa](https://app.clickup.com/t/86c8r2apa)).
- **Reactive Autofocus**: Implemented a robust autofocus strategy in `SharedFormFeatureComponent` that correctly tracks signal dependencies and handles re-focusing after data reloads or `inert` state transitions ([#86c8r2apa](https://app.clickup.com/t/86c8r2apa)).

### Changed

- **Refined Search Logic**: Refactored `InputSearchTypeComponent` to enforce a `minLength: 2` requirement for search triggers while maintaining filter reset capability on empty input ([#86c8r2apa](https://app.clickup.com/t/86c8r2apa)).
- **Form Feature Validation**: Updated `SharedFormFeatureComponent` to only emit `temporaryChangeEvent` when the form is valid, preventing premature search reloads on partial inputs ([#86c8r2apa](https://app.clickup.com/t/86c8r2apa)).
- **Order Filter Configuration**: Updated orders filter form config to include explicit `minLength` and `focus` properties for improved UX ([#86c8r2apa](https://app.clickup.com/t/86c8r2apa)).

### Fixed

- **Autofocus Reliability**: Resolved an issue where autofocus failed due to signal access inside asynchronous timers within Angular effects.
- **Search Trigger Consistency**: Fixed cases where searches were firing with a single character, potentially causing unnecessary API calls.

## [2026-03-18] - PocketBase Automation and CI Stability

### Added

- **PocketBase Automation**: Implemented a comprehensive automation suite including `eco-store:pb:seed`, `eco-store:pb:import`, and `eco-store:pb:populate` to streamline local environment setup with staging data and images.
- **ESM Compatibility**: Added local `package.json` in `apps/eco-store/scripts/` with `"type": "module"` and refactored multiple scripts to ES modules, resolving Node 22+ deprecation warnings and ReferenceErrors.
- **CI/CD Resilience**: Enhanced GitHub Action workflows (`ci.yml`, `eco-store-pa11y.yml`, `nasa-images-pa11y.yml`) with dynamic Nx Cloud availability checks to automatically fall back to local execution when cloud limits are exceeded.
- **Schema Synchronization**: Improved `sync-pocketbase-schema.js` with a robust three-pass synchronization logic to handle complex view-to-collection dependencies.

### Changed

- **Intelligent Setup**: Refactored `install:local` to use the new `setup-local.js` orchestrator, consolidating PocketBase binary management, schema synchronization, and data seeding into a single, interactive SERVER lifecycle.
- **Internal Environment Loader**: Updated all PocketBase utilities to use a custom `.env` loader in `load-environment.js`, eliminating external dependencies like `dotenv` in script environments and improving cross-platform compatibility (Linux/macOS).
- **CI Task Visibility**: Improved CI workflow observability by splitting lint, test, and build into distinct steps while suppressing unnecessary Node 22 warnings.

### Fixed

- **PocketBase SDK Alignment**: Fixed authorization and deprecation errors by aligning all scripts with PocketBase SDK v0.23+ (`_superusers` collection, `isSuperuser` checks).
- **Automation Diagnostics**: Enhanced error reporting across `eco-store:pb:import`, `eco-store:pb:seed`, and `eco-store:pb:export` to provide detailed diagnostics for file and record synchronization failures.
- **CI Workflow Logic**: Resolved issues where `nx fix-ci` was incorrectly triggered and fixed workspace-wide Vitest configuration inconsistencies.
- Updated PocketBase to version `0.36.7` in the automated download script.

## [2026-03-17] - Order Sorting and UI Consistency

### Added

- Implemented order sorting by status and update date in the user's order list ([#86c8r2ar3](https://app.clickup.com/t/86c8r2ar3))
- Added localized sort labels for orders list across English, Spanish, and Catalan.
- Automated local PocketBase initialization and schema synchronization via `populate-pocketbase.js` utility.
- Integrated database population into `install:local` and `eco-store:local` workflows.

### Changed

- Updated `EcoStoreOrdersListComponent` to include the `SortSelectorComponent` and unified the sorting navigation logic ([#86c8r2ar3](https://app.clickup.com/t/86c8r2ar3))
- Renamed `sortProducts` to `sort` in `EcoStoreProductsFeatureComponent` for better consistency across feature components.
- Enhanced `EcoStoreOrdersStore` with dynamic sorting options for order status.
- Updated README files for orders and products features to include sorting capabilities.
- Refactored `download-pocketbase.js` to improve code quality, logging standards, and Linux compatibility.
- Made `sort` methods explicitly `public` in feature components to ensure robust type resolution in tests.

### Fixed

- Fixed unit tests for `EcoStoreOrdersListComponent` and `EcoStoreProductsFeatureComponent` by adding missing router context and sort method verification.
- Fixed unit tests for `EcoStoreOrdersStore` to verify the presence of status sort options.

## [2026-03-16] - Refactoring, Performance, and Linux Support

### Added

- Added support for Linux systems in the PocketBase download script, including HTTP redirect handling and a fallback for extraction using `python3 -m zipfile` if `unzip` is missing.

### Changed

- Moved `EcoStoreLayoutService` from `@plastik/eco-store/entities` to `@plastik/eco-store/layout` to correctly align with DDD boundaries.
- Refactored `EcoStoreLayoutService` and `BodyBackgroundService` to use strict ES6 private fields (`#`) for improved internal state management.
- Improved `EcoStoreLayoutService` scrolling logic by replacing manual `requestAnimationFrame` and `setTimeout` with the modern Angular `afterNextRender` hook for more predictable execution timing.
- Optimized `withPocketBaseCrud` store feature by replacing `any` casts with proper `keyof T` type checks in the sorting logic.
- Updated documentation across `core/entities` and `core/layout` libraries to reflect architectural changes and new features.

### Fixed

- Fixed malformed JSDoc return type for `EcoStoreLayoutService.#getRouteData`.
- Resolved potential NG0602 error in `EcoStoreLayoutService` by wrapping the render hook call in `untracked()`.

## [2026-03-16] - Contextual Backgrounds and UI Modernization

### Added

- Implemented dynamic, contextual background illustrations for the `eco-store` application based on the active route.
- Generated a suite of hand-drawn, whimsical assets using AI (Leaf, Strawberries, Basket, Box, Shopping Bag, Wheat) matching the "no-results" style.
- Created `BodyBackgroundService` using Angular Signals to automatically manage `body` background classes based on the first URL segment.
- Integrated `provideEnvironmentInitializer` in layout routes to decouple background management from UI components.
- Installation script for PocketBase binary.

### Changed

- Enhanced visual contrast for body text across `eco-store` components (Shipping Unavailable, Cart Confirmation, Product Detail, Order Cards) to ensure WCAG AA compliance.
- Refined UX copy in internationalization files (`en.json`, `ca.json`, `es.json`) for better clarity and tone.
- Increased global paragraph `line-height` to `1.6` in `_base.scss` for improved reading flow.
- Modernized `SharedImgContainerComponent` template using property-based `[ngTemplateOutlet]` and `@let` for cleaner, more declarative logic.
- Improved `withPocketBaseCrud` store feature to maintain UI sorting when a new entity is created by manually managing state updates instead of using the default `addEntity`.
- Refined global styles in `_base.scss` with CSS variables for background images, including smooth transitions and responsive visibility (desktop only).
- Improved accessibility focus ring color by switching from hardcoded values to the theme-friendly `var(--tertiary-600)`.
- Optimized generated images with a custom Python script to ensure true alpha channel transparency and better blending with background gradients.

### Fixed

- Resolved background image conflict with Tailwind gradients by moving decorative imagery to a `body::before` pseudo-element.
- Fixed "fake" checkerboard transparency issues in generated assets by re-processing them with a custom white-to-alpha threshold script.
- Fixed CI workflow to use correct versions and coverage reporting.
- Updated README files to include installation instructions for PocketBase binary.

## [2026-03-14] - CI Fixes, UI Image Optimization and Accessibility Enhancements

### Added

- Implemented reusable `EcoStoreSharedNoResultsComponent` for consistent empty states across the application ([#86c8ryj2q](https://app.clickup.com/t/86c8ryj2q))

### Changed

- Enhanced accessibility in orders and products lists by implementing semantic landmarks (`<main>`, `role="region"`), list structures (`<ul>`, `<li>`), and establish proper heading hierarchy ([#86c8ryj2q](https://app.clickup.com/t/86c8ryj2q))
- Improved `CartOrderSummaryComponent` by centralizing submission availability logic, simplifying inputs, and enhancing disabled state handling ([#86c8ryj2q](https://app.clickup.com/t/86c8ryj2q))
- Improved loading state announcements with `aria-live` regions, `aria-busy` indicators, and `inert` attribute application ([#86c8ryj2q](https://app.clickup.com/t/86c8ryj2q))
- Enhanced order cards with detailed ARIA labels and `role="article"` for better screen reader support ([#86c8ryj2q](https://app.clickup.com/t/86c8ryj2q))
- Updated translation files (en, es, ca) with comprehensive accessibility and empty state keys ([#86c8ryj2q](https://app.clickup.com/t/86c8ryj2q))
- Refactored cart and orders empty states to use the new shared component with correct content projection and improved "Go to Store" action styling ([#86c8ryj2q](https://app.clickup.com/t/86c8ryj2q))
- Implemented dynamic preconnect links in `AppComponent` for both API and application origins to optimize image delivery and resolve `NgOptimizedImage` warnings ([#86c8ryj2q](https://app.clickup.com/t/86c8ryj2q))
- Updated unit tests with automated accessibility checks using `vitest-axe` and more robust element selectors ([#86c8ryj2q](https://app.clickup.com/t/86c8ryj2q))
- Improved CI coverage reporting logic with better debug logging and more robust calculation ([#86c8tqjma](https://app.clickup.com/t/86c8tqjma))
- Enabled coverage badge updates for pushes to the main branch ([#86c8tqjma](https://app.clickup.com/t/86c8tqjma))
- Synchronized Angular package versions to 21.1.2 to resolve compiler mismatch in CI ([#86c8tqjma](https://app.clickup.com/t/86c8tqjma))
- Optimized image loading in order views using `SharedImgContainerComponent` ([#86c8uj73e](https://app.clickup.com/t/86c8uj73e))
- Exposed local assets under `local/img` via `project.json` and updated storage loader to support path bypass ([#86c8uj73e](https://app.clickup.com/t/86c8uj73e))
- Improved product list loading experience with UI indicators and refined pagination logic ([#86c8ujubv](https://app.clickup.com/t/86c8ujubv))
- Applied `inert` attribute to orders and products lists during loading to prevent keyboard interaction and improve accessibility
- Implemented safer array-based filter concatenation in `EcoStoreProductsApiService` to prevent syntax errors with empty values
- Refactored `EcoStoreProductsFeatureComponent` and `EcoStoreOrdersListComponent` to ensure injected dependencies are `protected readonly`, use host bindings for accessibility, and added missing JSDoc documentation
- Enhanced `pocketBaseStorageLoader` JSDoc to document absolute and local path bypass logic

### Fixed

- Resolved missing i18n keys for orders empty state illustration ([#86c8tqjma](https://app.clickup.com/t/86c8tqjma))
- Corrected attribute order for `NgOptimizedImage` compliance ([#86c8tqjma](https://app.clickup.com/t/86c8tqjma))
- Reverted GitHub Actions to stable versions for better reliability ([#86c8tqjma](https://app.clickup.com/t/86c8tqjma))
- Resolved category routing issue by removing redundant slug from product list resolver ([#86c8ujubv](https://app.clickup.com/t/86c8ujubv))

## [2026-03-13] - Order Filtering and Shared UI Components

### Added

- Implemented order filtering by status in the user's order list ([#86c8r2ajj](https://app.clickup.com/t/86c8r2ajj))
- Created a new `select-with-icons` shared UI component with status-aware styling ([#86c8r2ajj](https://app.clickup.com/t/86c8r2ajj))
- Added localized status labels and status-specific empty state messages for orders ([#86c8r2ajj](https://app.clickup.com/t/86c8r2ajj))

### Changed

- Updated `withPocketBaseListFeature` to correctly format complex filters ([#86c8r2ajj](https://app.clickup.com/t/86c8r2ajj))
- Refactored `EcoStoreOrderStatus` to use centralized status configuration ([#86c8r2ajj](https://app.clickup.com/t/86c8r2ajj))

### Fixed

- Fixed test coverage summary reporting for CI badges ([#86c8tqjma](https://app.clickup.com/t/86c8tqjma))
- Corrected CI workflow test flag from `--code-coverage` to `--coverage` ([#86c8tqjma](https://app.clickup.com/t/86c8tqjma))

## [2026-03-12] - Performance, SEO and Deployment Optimizations

### Added

- Implemented early `preconnect` and `dns-prefetch` for Google Fonts and API backend to improve FCP ([#86c8cjggm](https://app.clickup.com/t/86c8cjggm))
- Added asynchronous loading for Material Symbols stylesheet using `preload` pattern to avoid render-blocking ([#86c8cjggm](https://app.clickup.com/t/86c8cjggm))
- Added dynamic meta description in `AppComponent` based on translated tenant description for better SEO ([#86c8cjggm](https://app.clickup.com/t/86c8cjggm))
- Introduced `build-cf` target and `add-cfasync.js` script to bypass Cloudflare Rocket Loader for application scripts ([#86c8cjggm](https://app.clickup.com/t/86c8cjggm))

### Changed

- Updated `LOADING_STRATEGIES.md` with documentation on `index.html` performance optimizations ([#86c8cjggm](https://app.clickup.com/t/86c8cjggm))
- Refined `ecoStoreTenantStore` to include `tenantDescriptionTranslated` computed signal ([#86c8cjggm](https://app.clickup.com/t/86c8cjggm))
- Optimized `cspell.json` and staging deployment workflow ([#86c8cjggm](https://app.clickup.com/t/86c8cjggm))

### Fixed

- Resolved order creation flow issues to prevent cart reset on failure ([#86c8tkjx7](https://app.clickup.com/t/86c8tkjx7))
- Improved `on_create_order` PocketBase hook with better tax calculation and robust item name handling ([#86c8tkjx7](https://app.clickup.com/t/86c8tkjx7))
- Added unit tests for `AppComponent` ensuring correct preconnect injection and SVG icon registration ([#86c8cjggm](https://app.clickup.com/t/86c8cjggm))

---

## [2026-03-12] - Checkout improvements and PocketBase verification

### Added

- Added server-side price verification and total calculation for orders in PocketBase ([#86c8t0h3e](https://app.clickup.com/t/86c8t0h3e))
- Added timezone-aware scheduling for order cycles in PocketBase ([#86c8t0h3e](https://app.clickup.com/t/86c8t0h3e))

### Changed

- Refactored cart items grouping for better template performance ([#86c8t0h3e](https://app.clickup.com/t/86c8t0h3e))
- Optimized notification durations and actions ([#86c8t0h3e](https://app.clickup.com/t/86c8t0h3e))

### Fixed

- Fixed optional label support in textarea components ([#86c8t0h3e](https://app.clickup.com/t/86c8t0h3e))
- Fixed optional toast ID handling in notification service ([#86c8t0h3e](https://app.clickup.com/t/86c8t0h3e))

---

## [2026-03-11] - Orders List UI, i18n & Accessibility Fixes

### Added

- Improved empty state for the orders list with an icon, description, and "Go to Store" call-to-action button.
- Added missing translation keys (`emptyDescription`, `goToStore`) for the orders list across English, Spanish, and Catalan.
- Synchronized translation files to ensure consistency across all supported languages.

### Changed

- Refined vertical centering for the empty state in `EcoStoreOrdersListComponent` using flexbox and updated CSS.
- Updated `EcoStoreOrdersListComponent` to include `RouterLink` for navigation to the store.
- Fixed accessibility issue by replacing `<header>` with `<div>` in `EcoStoreOrdersListComponent` to avoid landmark nesting violations.
- Updated README for `libs/eco-store/orders/feature/list` to include the "Empty State" feature.
- Standardized the README title and description for `libs/eco-store/orders/feature/created` library.

### Fixed

- Fixed unit tests for `EcoStoreOrdersListComponent` and `OrderCardComponent` by providing necessary router context and improving translation mocks.
- Resolved typo in HTML tag closing in `EcoStoreOrdersListComponent`.

## [2026-03-11] - Orders List, i18n & Documentation

### Added

- Created README documentation for `libs/eco-store/orders/feature/list` and `libs/eco-store/orders/feature/detail` features.
- Implemented comprehensive unit tests with accessibility checks (Axe) for:
  - `SharedChipComponent` in `@plastik/shared/chip/ui`.
  - `OrderCardComponent` in `@plastik/eco-store/orders/feature/list`.
  - `EcoStoreOrdersListComponent` in `@plastik/eco-store/orders/feature/list`.
- Added missing translation keys for orders (`list.list`, `deliveryMethod`) across English, Catalan, and Spanish i18n files.

### Changed

- Updated main `README.md` and `apps/eco-store/README.md` with links to the new order feature libraries.
- Standardized unit test patterns for signal-based components and accessibility validation.

## [2026-03-10] - AI Agent Readiness & Modernization

### Added

- Created a comprehensive set of agent skills for **Cursor**, **Gemini**, and **OpenCode** IDEs, focusing on **Nx workspace management**, **CI monitoring**, and **automated dependency linking** ([#86c8r2534](https://app.clickup.com/t/86c8r2534)).
- Added `AGENTS.md` to track and summarize the integration of agentic infrastructure.
- Added `opencode.json` configuration for the **OpenCode** IDE integration.
- Added pocketbase best practices skills.
- Added a new internal path mapping for `@plastik/eco-store/orders/created` in `tsconfig.base.json`.

### Changed

- Standardized `generateOrderNumber` helper to include the normalized tenant name for better traceability ([#86c8r2534](https://app.clickup.com/t/86c8r2534)).
- Improved `activityStore.setActivity` method with a default message fallback.
- Restructured `eco-store-order-confirmation` feature into a new library `libs/eco-store/orders/feature/created` to follow modern naming conventions.
- Formatted `tsconfig.base.json` for better readability and structure.

### Fixed

- Resolved redundant configuration in `cspell.json`.
- Updated `.mcp.json` by removing legacy project-specific configurations.

---

## [2026-03-10] - Hot Toast Notification

### Added

- Added hot toast shared library (`shared/notification/ui/hot-toast`) and applied it to the `eco-store` app ([#86c8cjgk7](https://app.clickup.com/t/86c8cjgk7))
  - Integrated `SharedNotificationUiHotToastComponent` into `AppComponent`.
  - Added notification configuration to `notificationStore`.
  - Added `productAdded` and `productRemoved` i18n keys for cart notifications.
  - Added path mapping for `@plastik/shared/notification/ui/hot-toast` in `tsconfig.base.json`.

### Changed

- Updated `README.md` with the new hot toast shared library.
- Standardized Vitest setup files and naming conventions (`setup-vitest.d.ts`) across multiple shared libraries.
- Aligned `tsconfig.lib.json` and `tsconfig.spec.json` configurations for better project consistency.

### Fixed

- Fixed `$schema` path in `shared-notification-entities` project configuration.
- Improved `pocketBaseStorageLoader` query parameter handling for better URL generation.

---

## [2026-03-07] - Vitest Migration & Systemic Fixes

### Changed

- Migrated workspace-wide testing from Jest to Vitest ([#86c8nmpfz](https://app.clickup.com/t/86c8nmpfz))
  - Patched 130+ `vite.config.mts` files with `ssr.noExternal` for Firebase and Apollo.
  - Updated `tsconfig.base.json` and `nx.json` to standardize on Vitest.
  - Refactored `done()` callbacks and fixed `IntersectionObserver` mocks in unit tests.

### Fixed

- Resolved "Cannot find type definition" errors by removing legacy Jest types ([#86c8nmpfz](https://app.clickup.com/t/86c8nmpfz))
- Fixed assertion type mismatches in `eco-store` spec files by adding explicit Vitest imports ([#86c8nmpfz](https://app.clickup.com/t/86c8nmpfz))

---

## [2026-03-06] - Themes, UI & PWA Standardization

### Added

- Added honey and test themes for eco-store ([#86c8mnyxt](https://app.clickup.com/t/86c8mnyxt))
- Standardized PWA manifest and updated brand icons for eco-store ([#86c8mhjye](https://app.clickup.com/t/86c8mhjye))
  - Moved and renamed `site.webmanifest` to `public/manifest.webmanifest`.
  - Updated icons to use new brand primary green `#356a1f`.
  - Added JSON schema and VS Code file associations for better manifest linting.

### Changed

- Refined product quantity and cart component material overrides ([#86c8mnyxt](https://app.clickup.com/t/86c8mnyxt))
- Updated transition durations and hover states for buttons across UI components ([#86c8mnyxt](https://app.clickup.com/t/86c8mnyxt))

### Fixed

- Updated Jules analysis workflow with explicit GH_TOKEN export instructions for the GitHub CLI.
- Fixed old iOS Safari and Chrome loading issue by forcing esbuild to transpile static blocks ([#86c8mf42g](https://app.clickup.com/t/86c8mf42g))

---

## [2026-03-05] - Router State, i18n & Accessibility Improvements

### Added

- Created `eco-store-router-data-access` library (`@plastik/eco-store/core/router-state`) with `EcoStorePrefixTitleService`,
  `EcoStoreCategoryRouteTitleService`, and `EcoStoreCategoryProductTitleService` for reactive, signal-based page title resolution
  ([#86c8hgkev](https://app.clickup.com/t/86c8hgkev))
- Added `findProductBySlug` computed signal factory to `ecoStoreProductsStore` for signal-based product title lookup
  ([#86c8hgkev](https://app.clickup.com/t/86c8hgkev))
- Added mock store factories for `ecoStoreProductsStore` and `ecoStoreProductCategoriesStore` accessible via `/testing` sub-paths
  ([#86c8hgkev](https://app.clickup.com/t/86c8hgkev))
- Added `title: 'auth.login.title'` i18n key to the login route for translated browser tab titles
  ([#86c8hgkev](https://app.clickup.com/t/86c8hgkev))
- Added `title` resolver to the order confirmation route using `EcoStoreCategoryRouteTitleService`
  ([#86c8hgkev](https://app.clickup.com/t/86c8hgkev))
- Integrated `EcoStorePrefixTitleService` as the `TitleStrategy` in `eco-store` application configuration
  ([#86c8hgkev](https://app.clickup.com/t/86c8hgkev))
- Updated Catalan, Spanish, and English i18n JSON files with missing translation keys
  ([#86c8hgkev](https://app.clickup.com/t/86c8hgkev))

### Changed

- Refactored core `PrefixTitleService` to be Signal-based and reactive using Angular `effect()`, replacing the previous subscription approach
  ([#86c8hgkev](https://app.clickup.com/t/86c8hgkev))
- Refactored `skeletonItems` logic to use `linkedSignal` across all cart feature steps (shipping, confirmation) for better synchronization with store state
  ([#86c8hgkev](https://app.clickup.com/t/86c8hgkev))
- Improved accessibility by adding `aria-hidden="true"` to skeleton loaders and decorative pulse animations across cart and product components
  ([#86c8hgkev](https://app.clickup.com/t/86c8hgkev))
- Added JSDoc documentation to complex `skeletonItems` computation logic in `EcoStoreProductsFeatureComponent`
  ([#86c8hgkev](https://app.clickup.com/t/86c8hgkev))
- Moved `EcoStoreCategoryRouteTitleService` from `eco-store/core/layout` into the new `eco-store/core/router` library
  ([#86c8hgkev](https://app.clickup.com/t/86c8hgkev))
- Updated `tsconfig.base.json` with path mapping for `@plastik/eco-store/core/router-state`
  ([#86c8hgkev](https://app.clickup.com/t/86c8hgkev))
- Optimized history iteration in `NavigationService` by replacing `for...of` with `Array.prototype.find()`
  ([#949](https://github.com/plastikaweb/plastikspace/pull/949))
- Refactored `eco-store-products` store dependencies to strictly use ES6 private fields
  ([#86c8hgkev](https://app.clickup.com/t/86c8hgkev))

### Fixed

- Fixed Jules analysis workflow by injecting the GitHub token to authenticate the `gh` CLI for PR comments.
- Fixed `ExpressionChangedAfterItHasBeenCheckedError` in `shared-util-dynamic-bg-color` unit test by adjusting the initialization order.
- Fixed missing project references and compiler paths in `eco-store/core/router` and `shared/util/dynamic-bg-color` `tsconfig.spec.json` files.
- Fixed unit tests and tsconfig configurations for `shared-product-price` library
  ([#86c8hgkev](https://app.clickup.com/t/86c8hgkev))

---

## [2026-03-04] - API Loading State Review & Documentation

### Added

- Added `LOADING_STRATEGIES.md` at `apps/eco-store` documenting all five loading-state strategies
  ([#86c8jmwp4](https://app.clickup.com/t/86c8jmwp4))
- Added missing unit tests for `ecoStoreOrdersStore` covering `createOrder()` orchestration, loading-state lifecycle, cart conversion, and post-checkout navigation ([#86c8jmwp4](https://app.clickup.com/t/86c8jmwp4))
- Added missing unit tests for `pocketBaseActivityInterceptor` covering opt-in header behaviour, debounce, and silent-request passthrough ([#86c8jmwp4](https://app.clickup.com/t/86c8jmwp4))

### Changed

- Updated `shared/activity/data-access` README to document the `pocketBaseActivityInterceptor`,
  the opt-in `require-global-loading` header pattern, `setActivity()` manual control, and correct testing ([#86c8jmwp4](https://app.clickup.com/t/86c8jmwp4))
- Updated `eco-store/orders/data-access` README to document the explicit `activityStore` loading strategy used in `createOrder()` and link to the central loading-strategies document ([#86c8jmwp4](https://app.clickup.com/t/86c8jmwp4))
- Updated `eco-store/cart/data-access` and `eco-store/cart/feature` READMEs with loading strategy notes linking to the central document ([#86c8jmwp4](https://app.clickup.com/t/86c8jmwp4))
- Updated `apps/eco-store` README with a link to the new architecture documentation section ([#86c8jmwp4](https://app.clickup.com/t/86c8jmwp4))

---

## [2026-03-03] - Jules PR Analysis, Order Confirmation & Testing Fixes

### Added

- Added Jules PR analysis workflow for automated code review in modern Angular 21 projects. ([#86c8kbgu3](https://app.clickup.com/t/86c8kbgu3))
- Implemented `EcoStoreOrder` confirmation feature with dedicated lazy-loaded feature library, UI component, and routing. ([#86c8cjgmf](https://app.clickup.com/t/86c8cjgmf))
- Added order confirmation email using a translated template inside the `on_create_order` PocketBase hook. ([#86c8hgazq](https://app.clickup.com/t/86c8hgazq))
- Added `language` field to `EcoStoreOrder` entity to determine the language for the confirmation email. ([#86c8hgazq](https://app.clickup.com/t/86c8hgazq))

### Fixed

- Fixed environment mock import paths and standalone spec configurations across multiple test suites.
- Fixed `$app` to `e.app` and `id` to `getId()` calls in PocketBase hooks. ([#86c8hgazq](https://app.clickup.com/t/86c8hgazq))
- Fixed PB hooks documentation to properly reference `on_create_order.pb.js`. ([#86c8hgazq](https://app.clickup.com/t/86c8hgazq))

---

## [2026-03-02] - Signal Store Refactoring & Type Cleanup

### Added

- Created `eco-store-orders-data-access` library with `EcoStoreOrder` entity, API service, and Signal Store. ([#86c8hgazq](https://app.clickup.com/t/86c8hgazq))
- Added `createOrder()` method to orders store orchestrating checkout flow (order creation, cart reset, navigation). ([#86c8hgazq](https://app.clickup.com/t/86c8hgazq))
- Added `CartFinishComponent` and `/cistella/:id` route for post-checkout confirmation page. ([#86c8hgazq](https://app.clickup.com/t/86c8hgazq))
- Added `toOrder()` and `resetCartAfterCheckout()` methods to the cart store. ([#86c8hgazq](https://app.clickup.com/t/86c8hgazq))

### Changed

- Refactored `withPocketBaseCrud` CRUD mutations (`create`, `update`, `delete`) from `rxMethod` to plain `async` methods returning `Promise<T>`. ([#86c8hgazq](https://app.clickup.com/t/86c8hgazq))
- Refactored signal stores across `eco-store` and `shared` libraries to improve type safety and remove unnecessary type assertions.
- Updated `tsconfig.base.json` with correct path mappings and project configurations.
- Fixed `isDevMode` implementation in `PocketBaseTenantStore` for proper conditional DevTools integration.

### Fixed

- Fixed `EcoStoreProduct` and `ProductCategory` type inconsistencies with base PocketBase entities.
- Configured project references in `products-data-access` library `tsconfig` to align with the composite build architecture.
- Fixed cart re-sync error after checkout by keeping `isSynced: true` in `resetCartAfterCheckout()`. ([#86c8hgazq](https://app.clickup.com/t/86c8hgazq))
- Made remote cart lookup in `_loadAndMergeUserCart` gracefully handle missing carts (returns `null` instead of throwing). ([#86c8hgazq](https://app.clickup.com/t/86c8hgazq))

---

## [2026-03-02] - NASA Images Performance & Defer Loading

### Added

- Implemented `@defer` blocks in NASA images search and FAQs features to optimize initial load and improve performance. ([#86c8ftb3j](https://app.clickup.com/t/86c8ftb3j))
- Exported `layout.effects` and `layout.feature` from `core-cms-layout` data-access. ([#86c8ftb3j](https://app.clickup.com/t/86c8ftb3j))

### Changed

- Updated NASA images search routes to include `provideFormlyConfig()` and `NASA_IMAGES_PROVIDERS` for better configuration management. ([#86c8ftb3j](https://app.clickup.com/t/86c8ftb3j))
- Refined NASA images search table configuration with explicit thumbnail dimensions. ([#86c8ftb3j](https://app.clickup.com/t/86c8ftb3j))
- Optimized bundle size by replacing `AngularSvgIconModule` with `SvgIconComponent` in `CoreCmsLayoutFeatureComponent`. ([#86c8ftb3j](https://app.clickup.com/t/86c8ftb3j))
- Reduced `maximumError` bundle size threshold for `nasa-images` application. ([#86c8ftb3j](https://app.clickup.com/t/86c8ftb3j))

---

## [2026-03-01] - Stitch Agent Skills

### Added

- Added stitch skills for UI generation, react components, remotion, and design-md

---

## [2026-03-01] - Store Status Banner & Loading State Enhancements

### Added

- Added local `isLoading` and `error` state management to products and categories signal stores, replacing global activity loaders. ([#86c8hbc26](https://app.clickup.com/t/86c8hbc26))
- Implemented skeleton loading UI pattern in the products grid. ([#86c8hbc26](https://app.clickup.com/t/86c8hbc26))

### Changed

- Made the `store-status-banner`'s countdown and top-bar tenant logo natively responsive. ([#86c8hbc26](https://app.clickup.com/t/86c8hbc26))
- Cleaned up redundant `isActiveForTransition` view transition bindings across product cards. ([#86c8hbc26](https://app.clickup.com/t/86c8hbc26))
- Refactored `shared-img-container` to compute and apply CSS `aspect-ratio` automatically. ([#86c8hbc26](https://app.clickup.com/t/86c8hbc26))
- Restructured product detail breadcrumbs to include the category's icon. ([#86c8hbc26](https://app.clickup.com/t/86c8hbc26))
- Inverted PocketBase interceptor logic to use explicit `require-global-loading`. ([#86c8hbc26](https://app.clickup.com/t/86c8hbc26))

### Fixed

- Fixed typescript composite build errors by removing `composite: true` and external references from `products/data-access` and `shared/store-status-banner` tsconfig files. ([#86c8hbc26](https://app.clickup.com/t/86c8hbc26))

---

## [2026-03-01] - PocketBase Loading Params Fix

### Fixed

- Fixed pocketbase store parameter update loop by properly tracking object equality and preventing redundant fetches. ([#86c8hant7](https://app.clickup.com/t/86c8hant7))
- Fixed the `areObjectEntriesEqual` method to accurately compare objects with different keys or values. ([#86c8hant7](https://app.clickup.com/t/86c8hant7))

---

## [2026-02-28] - View Transitions Service

### Added

- Added ViewTransitionsService and ViewportTransitionNameDirective within a new library (`shared-util-view-transition`) to support view transitions and prevent broken animations ([86c8h2kjj](https://app.clickup.com/t/86c8h2kjj))

### Changed

- Updated products grid, detail view, and custom cards in `eco-store` to use `ViewTransitionsService` for smooth transitions between listing and product details ([86c8h2kjj](https://app.clickup.com/t/86c8h2kjj))

---

## [2026-02-28] - ngx-translate evaluate errors

### Fixed

- Resolved ngx-translate evaluate errors, updated HTML evaluation for csp, and refactored product quantity controls ([86c8h2gjm](https://app.clickup.com/t/86c8h2gjm))

---

## [2026-02-26] - Confirmation Checkout View

### Added

- Implemented the confirmation checkout step and view ([86c8cjgmk](https://app.clickup.com/t/86c8cjgmk))

### Changed

- Enhanced product cards and checkout layout with improved hover states, shadows, and backdrop blur effects
- Implemented ICU pluralization support for character counts in translation files
- Improved form validation UX by triggering on blur for checkout notes

---

## [2026-02-26] - Tailwind Collision Fix

### Fixed

- Fixed collision naming with tailwind ([86c8fq7wh](https://app.clickup.com/t/86c8fq7wh))

---

## [2026-02-26] - Dependencies Update

### Changed

- Bumped the npm_and_yarn group across 1 directory with 2 updates
- Bumped basic-ftp in the npm_and_yarn group across 1 directory

### Added

- Added `ngx-translate-messageformat-compiler` and `@messageformat/core` for ICU message support

---

## [2026-02-26] - Shipping Logic Refactoring

### Changed

- Refactored shipping logic in cart and tenant stores to simplify logistics state and improve code organization ([86c8f9zu0](https://app.clickup.com/t/86c8f9zu0))
- Updated Formly field configurations to use prioritized tenant logistics settings ([86c8f9zu0](https://app.clickup.com/t/86c8f9zu0))
- Simplified logistics state in cart store by removing redundant properties ([86c8f9zu0](https://app.clickup.com/t/86c8f9zu0))
- Improved `getTiersOrInstructions` logic in tenant store to prioritize address-specific configurations ([86c8f9zu0](https://app.clickup.com/t/86c8f9zu0))

### Added

- Added crossorigin attribute to API preconnect link ([#86c8fpm3n](https://app.clickup.com/t/86c8fpm3n))

---

## [2026-02-25] - Checkout Shipping View Responsive

### Changed

- Refactored checkout shipping view and shipping method selector for improved responsiveness and layout stability ([86c8cjggp](https://app.clickup.com/t/86c8cjggp))
- Converted custom label component to use CSS Grid for better alignment and responsive behavior ([86c8cjggp](https://app.clickup.com/t/86c8cjggp))
- Fixed multiple emissions and redundant state updates in cart shipping feature ([86c8cjggp](https://app.clickup.com/t/86c8cjggp))
- Added unit tests and improved accessibility for address and shipping selector components ([86c8cjggp](https://app.clickup.com/t/86c8cjggp))

---

## [2026-02-25] - Tenant Subdomain Resolution Fix

### Fixed

- Simplified tenant slug resolution in `EcoStoreTenantService` to correctly handle `www.` and `admin.` prefixes on staging subdomains (e.g., `el-llevat.9botiga.top`) ([86c8cjggg](https://app.clickup.com/t/86c8cjggg))

---

## [2026-02-24] - Shared Chip Component Refactoring & Bundle Audit

### Added

- Created a reusable `SharedChipComponent` in `@plastik/shared/chip/ui` to standardize semantic badges across the application ([86c8ec5zd](https://app.clickup.com/t/86c8ec5zd))
  - Features: Semantic types (primary, success, warning, error, neutral, tertiary), icon support (MatIcon), built-in accessibility (role="status"), and performance optimization (Angular Signals, OnPush).

### Changed

- Refactored product cards, price display, detail view (ECO, NOVETAT, OFERTA tags), and store status window to use the new shared chip component, ensuring consistent styling and better maintenance ([86c8ec5zd](https://app.clickup.com/t/86c8ec5zd))
- Updated README documentation for all affected libraries to reflect the new shared chip integration ([86c8ec5zd](https://app.clickup.com/t/86c8ec5zd))

### Performance

- Optimized initial bundle size by ensuring `MatChipsModule` remains excluded from the initial payload ([86c8ec5zd](https://app.clickup.com/t/86c8ec5zd))
- Conducted a bundle audit identifying heavy dependencies for future lazy-loading optimizations:
  - `@angular/material/datepicker` (~192kB)
  - `@firebase/auth` (~438kB)
  - `@angular/material/chips` & `list` (~220kB total)

---

## [2026-02-24] - LCP & Security Optimizations

### Changed

- Resolved CSP violation error in staging by adding Google Fonts domains to the `connect-src` directive ([86c8e5jcy](https://app.clickup.com/t/86c8e5jcy))
- Optimized LCP by parallelizing categories and products data fetching in the `eco-store` products resolver ([86c8e5jcy](https://app.clickup.com/t/86c8e5jcy))
- Reduced Cumulative Layout Shift (CLS) in the products grid feature ([86c8e5jcy](https://app.clickup.com/t/86c8e5jcy))
- Updated `cspell.json` configuration ([86c8e5jcy](https://app.clickup.com/t/86c8e5jcy))

### Added

- Enhanced security by implementing dynamic headers generation in the staging deployment workflow ([86c8e5jcy](https://app.clickup.com/t/86c8e5jcy))

---

## [2026-02-24] - Tenant Info Fix & TSConfig Alignment

### Fixed

- Resolved an issue where tenant information was missing on web reload in staging by ensuring session storage is checked when the query parameter is absent ([86c8e10eu](https://app.clickup.com/t/86c8e10eu))
- Fixed TypeScript compilation and IDE errors by aligning `composite` settings across countdown and entity libraries and adding missing project references ([86c8e10eu](https://app.clickup.com/t/86c8e10eu))

### Changed

- Updated Material Symbols icon names in `index.html` ([86c8e10eu](https://app.clickup.com/t/86c8e10eu))

---

## [2026-02-24] - Performance Improvements

### Added

- Implemented browser-side tenant caching in localStorage to improve FCP ([86c8dt3qn](https://app.clickup.com/t/86c8dt3qn))

### Changed

- Optimized initial load by inlining critical CSS, sub setting Material Symbols font, and adding WebP image support ([86c8dt3qn](https://app.clickup.com/t/86c8dt3qn))
- Refactored shipping method selector styles to use SCSS `@each` for theme-based classes ([86c8dt3qn](https://app.clickup.com/t/86c8dt3qn))

## [2026-02-23] - Smooth Transitions

### Added

- Added smooth CSS view transitions in products grid and detail ([86c8d3n0y](https://app.clickup.com/t/86c8d3n0y))

### Changed

- Replaced `transition: all` with explicit properties to prevent non-composited animations and layout shifts ([86c8dmjp4](https://app.clickup.com/t/86c8dmjp4))

## [2026-02-22] - Product Grid & Layout Optimization

### Changed

- Improved LCP by marking critical above-the-fold images (tenant logo and user avatar) for priority loading ([86c8cvpwh](https://app.clickup.com/t/86c8cvpwh))
- Renamed core layout components (Header, Footer, Menu, etc.) for better naming consistency across the codebase ([86c8cvpwh](https://app.clickup.com/t/86c8cvpwh))

### Fixed

- Resolved resolver hang during SSR by providing the necessary `Injector` context to `toObservable` calls ([86c8cvpwh](https://app.clickup.com/t/86c8cvpwh))
- Optimized product data fetching by removing `debounceTime` from the base PocketBase store, ensuring immediate response to parameter changes ([86c8cvpwh](https://app.clickup.com/t/86c8cvpwh))
- Fixed data stale issues by ensuring `initiallyLoaded` is correctly reset to `false` when store parameters change ([86c8cvpwh](https://app.clickup.com/t/86c8cvpwh))

---

## [2026-02-22] - Render-Blocking Optimizations

### Changed

- Optimized Google Fonts loading by adding `preconnect`/`dns-prefetch` hints and using a non-blocking `preload` pattern in `index.html` ([86c8cuxwv](https://app.clickup.com/t/86c8cuxwv))
- Enabled build optimizations and output hashing for the `staging` environment in `project.json` to reduce render-blocking CSS impact ([86c8cuxwv](https://app.clickup.com/t/86c8cuxwv))

---

## [2026-02-22] - cspell add clickup tasks ids to ignoreRegExpList

### Changed

- Added clickup tasks ids to ignoreRegExpList in cspell.json

---

## [2026-02-22] - App Loading Fix

### Fixed

- Resolved an issue where the application would hang on a blank screen during initial load by removing a redundant wait for `initiallyLoaded` in the products resolver ([86c8cu7rd](https://app.clickup.com/t/86c8cu7rd))

---

## [2026-02-22] - Layout Performance

### Changed

- Replaced `@defer` with `@if` in product list and updated route resolver to wait for data, ensuring LCP images are rendered during SSR and immediately discoverable ([86c8ctf0x](https://app.clickup.com/t/86c8ctf0x))

### Fixed

- Prevented synchronous forced reflows during page load by disabling `mat-sidenav` autofocus and `mat-stepper` animations ([86c8cte5c](https://app.clickup.com/t/86c8cte5c))

---

## [2026-02-22] - CI Workflows

### Changed

- Disconnected `pa11y` CI workflows for `eco-store` and `nasa-images` temporarily due to limited Nx Cloud credits ([#912](https://github.com/plastikaweb/plastikspace/pull/912))

---

## [2026-02-22] - Font Display Performance

### Changed

- Updated Google Fonts links to use `display=swap` to fix Lighthouse font-display warnings ([86c8ctctm](https://app.clickup.com/t/86c8ctctm))

---

## [2026-02-21] - Accessibility Contrast Fixes

### Fixed

- Improved contrast ratio for category counts in product list and product category labels ([86c8cnjg3](https://app.clickup.com/t/86c8cnjg3))

---

## [2026-02-21] - Service Worker & Workspace Fixes

### Changed

- Enabled Angular Service Worker for local testing by using `!isDevMode()` instead of environment-based check ([86c8ck3rv](https://app.clickup.com/t/86c8ck3rv))

### Fixed

- Resolved VS Code `package.json` schema loading warning by enabling absolute schema downloads in `settings.json` ([86c8ck3rv](https://app.clickup.com/t/86c8ck3rv))

---

## [2026-02-21] - Tenant Logo A11y & Commitizen Rules

### Fixed

- Replaced redundant `aria-label` with `aria-hidden` and cleared `title` on tenant logo to improve accessibility screen reader behavior ([#906](https://github.com/plastikaweb/plastikspace/issues/906))
- Updated commitizen skill instructions regarding hook behaviors and changelog single-commit rules

---

## [2026-02-21] - Layout Shifts Fixes

### Fixed

- Implemented router data binding for sidenav positioning to prevent layout shifts ([#904](https://github.com/plastikaweb/plastikspace/issues/904))
- Added explicit width and height attributes to prevent image shifts and related lint errors ([#904](https://github.com/plastikaweb/plastikspace/issues/904))

---

## [2026-02-20] - API & Firebase Optimizations

### Changed

- Replaced `getFullList` with `getList(1)` in `getOneBySlug` query to reduce PocketBase API overhead ([#900](https://github.com/plastikaweb/plastikspace/issues/900))
- Replaced quadratic product aggregation logic with a `Map`-based approach in `onChangeUserOrderUpdateOrderListTotal` Firebase trigger, achieving ~29x speedup

---

## [2026-02-20] - Core User Menu Extraction

### Changed

- Extracted header user menu template into a reusable `CoreCmsLayoutUiUserMenuComponent` with signal-based inputs

---

## [2026-02-20] - Test Infrastructure

### Changed

- Added `IntersectionObserver` mock to `test-setup.ts` across all eco-store libs and app to fix CI failures in Jest

---

## [2026-02-20] - Fix Product Grid Reload on Quantity Change

### Fixed

- Restored `getItemCount()` per-product computed signal in cart store to prevent the entire products grid from re-rendering on each quantity control click ([#901](https://github.com/plastikaweb/plastikspace/issues/901))

---

## [2026-02-20] - Performance Improvements

### Changed

- Replaced inline function calls in templates with computed signals to reduce per-render recalculations ([#895](https://github.com/plastikaweb/plastikspace/issues/895))
- Consolidated CSS color palette into theme files, eliminating redundant `color-palette.css` ([#895](https://github.com/plastikaweb/plastikspace/issues/895))
- Refactored cart store and `img-container` component for better performance ([#895](https://github.com/plastikaweb/plastikspace/issues/895))
- Improved PocketBase storage loader efficiency ([#895](https://github.com/plastikaweb/plastikspace/issues/895))

---

## [2026-02-19] - Responsive Design Improvements

### Added

- Added custom Material stepper icons per cart step (`shopping_cart`, `box`, `thumb_up`) via `STEPPER_GLOBAL_OPTIONS` ([#874](https://github.com/plastikaweb/plastikspace/issues/874))
- Added CSS container queries (`@container` / `@xl`) for responsive cart item card layout ([#874](https://github.com/plastikaweb/plastikspace/issues/874))

### Changed

- Refactored core Tailwind breakpoint system to align with Angular Material breakpoints and added descriptive comments ([#874](https://github.com/plastikaweb/plastikspace/issues/874))
- Restructured cart summary and shipping layouts using CSS Grid (`md:grid-cols-3`) ([#874](https://github.com/plastikaweb/plastikspace/issues/874))
- Renamed spacing CSS variables from `eco-space-*` to `space-*` ([#874](https://github.com/plastikaweb/plastikspace/issues/874))
- Updated theme CSS variables across all five eco-store themes ([#874](https://github.com/plastikaweb/plastikspace/issues/874))

---

## [2026-02-18] - README Links & JSDoc Warnings

### Fixed

- Fixed broken links in `eco-store` README ([#892](https://github.com/plastikaweb/plastikspace/issues/892))
- Resolved JSDoc warnings in core entities and layout utilities ([#892](https://github.com/plastikaweb/plastikspace/issues/892))
- Enabled TypeScript project references for `pagination` UI library ([#892](https://github.com/plastikaweb/plastikspace/issues/892))

---

## [2026-02-18] - Test Coverage & Accessibility

### Added

- Added comprehensive unit tests for `UserAvatar`, `EcoStoreUnitChip`, `StoreStatusBanner`, and `ShippingUnavailable` components ([#890](https://github.com/plastikaweb/plastikspace/issues/890))
- Implemented unit tests for multiple shared pipes and directives including `BytesToSize`, `HumanizeUnit`, `PocketBaseImageUrl`, `TableCellTitle`, and `PaginationComponent` ([#890](https://github.com/plastikaweb/plastikspace/issues/890))

### Changed

- Initialized global `jest-axe` configuration in `test-setup.ts` and improved accessibility coverage for multiple `eco-store` components ([#890](https://github.com/plastikaweb/plastikspace/issues/890))

---

## [2026-02-17] - Product Detail Layout

### Fixed

- Refactored product detail media section to use CSS Grid for better responsiveness and layout stability ([#870](https://github.com/plastikaweb/plastikspace/issues/870))

## [2026-02-17] - Eco Store Improvements

### Added

- Added data migration script for eco-store ([#871](https://github.com/plastikaweb/plastikspace/issues/871))
- Added mobile navigation and user menu components ([#873](https://github.com/plastikaweb/plastikspace/issues/873))

### Changed

- Updated layout components (header, footer) and improved products list feature and pagination styles ([#871](https://github.com/plastikaweb/plastikspace/issues/871))
- Refactored layout architecture and updated shared libraries ([#873](https://github.com/plastikaweb/plastikspace/issues/873))

---

## [2026-02-11] - Agent Documentation

### Added

- Added `GEMINI.md` guidance for AI agents and refined project documentation ([#866](https://github.com/plastikaweb/plastikspace/issues/866))

---

## [2026-02-11] - Open Closed Store & Styling

### Added

- Implemented open/closed store logic and components ([#814](https://github.com/plastikaweb/plastikspace/issues/814))
- Added "Closing Soon" state to store status with automated 1-hour threshold logic ([#814](https://github.com/plastikaweb/plastikspace/issues/814))
- Implemented pulsing urgency indicator in store status chip ([#814](https://github.com/plastikaweb/plastikspace/issues/814))
- Added `isStoreOpenGuard` to prevent checkout when the store is closed ([#814](https://github.com/plastikaweb/plastikspace/issues/814))
- Added product detail links to cart summary items ([#857](https://github.com/plastikaweb/plastikspace/issues/857))

### Changed

- Improved Angular style and cleaned up tsconfig configurations across multiple libraries ([#859](https://github.com/plastikaweb/plastikspace/issues/859))
- Fixed duplicate template attributes and unused variables ([#859](https://github.com/plastikaweb/plastikspace/issues/859))
- Enhanced Signal Store features and utility pipes ([#859](https://github.com/plastikaweb/plastikspace/issues/859))

---

## [2026-02-06] - Agent Skills Configuration

### Added

- Added `CHANGELOG.md` with project history ([#854](https://github.com/plastikaweb/plastikspace/issues/854))
- Added commitizen skill integration for automated changelog prompts ([#854](https://github.com/plastikaweb/plastikspace/issues/854))
- Added agent skills configuration for multiple IDE integrations (Cursor, Claude, Trae, Windsurf) ([#854](https://github.com/plastikaweb/plastikspace/issues/854))

---

## [2026-02-06] - CI Test Coverage

### Added

- Added test coverage reporting to CI workflow and PRs ([#853](https://github.com/plastikaweb/plastikspace/pull/853))

---

## [2026-02-05] - Persistent Cart Synchronization

### Added

- Added `NewPriceWarningComponent` to cart summary to display price changes ([#851](https://github.com/plastikaweb/plastikspace/pull/851))
- Added persistent cart synchronization between local and remote storage ([#850](https://github.com/plastikaweb/plastikspace/pull/850), [#848](https://github.com/plastikaweb/plastikspace/pull/848))
- Added cart posting to PocketBase ([#848](https://github.com/plastikaweb/plastikspace/pull/848))

### Changed

- Enhanced cart state management with dedicated properties and PocketBase structure ([#851](https://github.com/plastikaweb/plastikspace/pull/851))
- Refactored cart item as the entity for cart store ([#848](https://github.com/plastikaweb/plastikspace/pull/848))

### Fixed

- Fixed cart store issues reviewed by Claude Code ([#851](https://github.com/plastikaweb/plastikspace/pull/851))
- Fixed `isolatedModules` and removed `types` compiler from tsconfig.spec ([#851](https://github.com/plastikaweb/plastikspace/pull/851))
- Replaced markdownlint-cli with markdownlint-cli2 ([#848](https://github.com/plastikaweb/plastikspace/pull/848))

---

## [2026-02-02] - Claude GitHub Actions & Shipping Improvements

### Added

- Added Claude Code Review and PR Assistant GitHub Actions ([#843](https://github.com/plastikaweb/plastikspace/pull/843))
- Added shipping unavailable route and view ([#842](https://github.com/plastikaweb/plastikspace/pull/842))
- Added i18n validation and CI integration ([#842](https://github.com/plastikaweb/plastikspace/pull/842))

### Changed

- Improved shipping form with centralized tier and instruction handling ([#842](https://github.com/plastikaweb/plastikspace/pull/842))
- Enhanced tenant address slots handling ([#842](https://github.com/plastikaweb/plastikspace/pull/842))
- Added dynamic title to custom-label for shipping type ([#842](https://github.com/plastikaweb/plastikspace/pull/842))

---

## [2026-01-31] - Categories Loading Fix

### Fixed

- Fixed categories loading issue - prevent loading without tenant ([#840](https://github.com/plastikaweb/plastikspace/pull/840))

---

## [2026-01-30] - Nx Upgrade & Cloud Setup

### Changed

- Upgraded Nx to v22.4.3 ([#838](https://github.com/plastikaweb/plastikspace/pull/838), [#837](https://github.com/plastikaweb/plastikspace/pull/837))
- Configured Nx Cloud setup ([#834](https://github.com/plastikaweb/plastikspace/pull/834))

### Fixed

- Fixed CI workflow errors ([#838](https://github.com/plastikaweb/plastikspace/pull/838))

---

## [2026-01-28] - Focus Tab Navigation Fix

### Fixed

- Fixed focus tab navigation ([#831](https://github.com/plastikaweb/plastikspace/pull/831))

---

## [2026-01-27] - Default Address Refactoring

### Changed

- Refactored default address handling ([#830](https://github.com/plastikaweb/plastikspace/pull/830))

---

## [2026-01-26] - Tenant Addresses & Categories Stats

### Changed

- Refactored tenant addresses with dynamic slots handling ([#826](https://github.com/plastikaweb/plastikspace/pull/826), [#825](https://github.com/plastikaweb/plastikspace/pull/825), [#823](https://github.com/plastikaweb/plastikspace/pull/823))

### Fixed

- Fixed categories stats display ([#829](https://github.com/plastikaweb/plastikspace/pull/829), [#828](https://github.com/plastikaweb/plastikspace/pull/828))

---

## [2026-01-25] - Tenant Store & PocketHost

### Changed

- Refactored tenant store architecture ([#821](https://github.com/plastikaweb/plastikspace/pull/821))

### Fixed

- Fixed PocketHost FTP configuration ([#822](https://github.com/plastikaweb/plastikspace/pull/822))

---

## [2026-01-24] - Shipping Form & User Addresses

### Added

- Added shipping form and user addresses feature ([#818](https://github.com/plastikaweb/plastikspace/pull/818))

---

## [2026-01-13] - Tenant Configuration

### Added

- Added tenant configuration system ([#810](https://github.com/plastikaweb/plastikspace/pull/810), [#809](https://github.com/plastikaweb/plastikspace/pull/809))

---

## [2026-01-11] - User Logout

### Added

- Added logout functionality ([#807](https://github.com/plastikaweb/plastikspace/pull/807))

---

## [2026-01-10] - Profile Avatar

### Added

- Added profile avatar feature ([#806](https://github.com/plastikaweb/plastikspace/pull/806))

---

## [2026-01-09] - User Login

### Added

- Added login functionality ([#805](https://github.com/plastikaweb/plastikspace/pull/805))

---

## [2025-12-30] - Auth & Cart View

### Added

- Added PocketBase authentication integration ([#803](https://github.com/plastikaweb/plastikspace/pull/803))
- Added cart view feature ([#802](https://github.com/plastikaweb/plastikspace/pull/802))

---

## [2025-12-27] - Bundle Optimization

### Changed

- Reduced bundle size with optimizations ([#801](https://github.com/plastikaweb/plastikspace/pull/801))

---

## [2025-12-24] - Cart Store & Badge

### Added

- Added cart badge component ([#800](https://github.com/plastikaweb/plastikspace/pull/800))
- Added cart store with state management ([#797](https://github.com/plastikaweb/plastikspace/pull/797))

---

## [2025-12-23] - Angular 21 & CI Staging

### Added

- Added eco-store staging workflow ([#796](https://github.com/plastikaweb/plastikspace/pull/796))

### Changed

- Upgraded to Angular 21 ([#795](https://github.com/plastikaweb/plastikspace/pull/795), [#794](https://github.com/plastikaweb/plastikspace/pull/794), [#793](https://github.com/plastikaweb/plastikspace/pull/793))

---

## [2025-12-22] - Product Detail View

### Added

- Added product detail page ([#792](https://github.com/plastikaweb/plastikspace/pull/792), [#791](https://github.com/plastikaweb/plastikspace/pull/791))

---

## [2025-12-17] - Eco Tokens Fix

### Fixed

- Fixed eco tokens styling issues ([#786](https://github.com/plastikaweb/plastikspace/pull/786))

---

## [2025-12-16] - Products Grid Fixes

### Fixed

- Fixed products grid layout issues ([#784](https://github.com/plastikaweb/plastikspace/pull/784), [#783](https://github.com/plastikaweb/plastikspace/pull/783))

---

## [2025-12-15] - A11y & Image Loading

### Changed

- Humanized units display ([#780](https://github.com/plastikaweb/plastikspace/pull/780))
- Improved accessibility compliance ([#779](https://github.com/plastikaweb/plastikspace/pull/779), [#778](https://github.com/plastikaweb/plastikspace/pull/778))

### Fixed

- Fixed image loading errors ([#782](https://github.com/plastikaweb/plastikspace/pull/782))

---

## [2025-12-12] - Image Loader Refactoring

### Changed

- Refactored image loader component ([#774](https://github.com/plastikaweb/plastikspace/pull/774))

---

## [2025-12-11] - Product Ordering

### Added

- Added product ordering functionality ([#772](https://github.com/plastikaweb/plastikspace/pull/772), [#770](https://github.com/plastikaweb/plastikspace/pull/770))

---

## [2025-12-10] - Categories Menu & NgImage

### Added

- Added categories menu ([#765](https://github.com/plastikaweb/plastikspace/pull/765))

### Changed

- Refactored product component to use NgImage ([#767](https://github.com/plastikaweb/plastikspace/pull/767))

### Fixed

- Fixed image display improvements ([#769](https://github.com/plastikaweb/plastikspace/pull/769))

---

## [2025-12-09] - Loading State & Card Hover

### Added

- Added loading state indicators ([#759](https://github.com/plastikaweb/plastikspace/pull/759))

### Changed

- Refactored card product hover effects ([#761](https://github.com/plastikaweb/plastikspace/pull/761))

### Fixed

- Fixed nasa-images build issues ([#763](https://github.com/plastikaweb/plastikspace/pull/763))

---

## [2025-12-05] - Store Pagination

### Added

- Added store pagination feature ([#756](https://github.com/plastikaweb/plastikspace/pull/756))

---

## [2025-12-03] - PocketBase CI Export

### Added

- Added PocketBase export to CI workflow ([#753](https://github.com/plastikaweb/plastikspace/pull/753) - [#744](https://github.com/plastikaweb/plastikspace/pull/744))

### Fixed

- Fixed PocketBase ignore configuration ([#754](https://github.com/plastikaweb/plastikspace/pull/754))

---

## [2025-12-02] - Products List

### Added

- Added products list view ([#743](https://github.com/plastikaweb/plastikspace/pull/743))

---

## [2025-11-28] - API Store Refactoring

### Changed

- Refactored API store architecture ([#740](https://github.com/plastikaweb/plastikspace/pull/740))

---

## [2025-11-21] - Nx 22.1.0 Upgrade

### Changed

- Upgraded Nx to v22.1.0 ([#739](https://github.com/plastikaweb/plastikspace/pull/739))

---

## [2025-11-20] - Store Layout

### Added

- Added store layout structure ([#738](https://github.com/plastikaweb/plastikspace/pull/738))

---

## [2025-11-18] - Products Feature

### Added

- Added products feature ([#735](https://github.com/plastikaweb/plastikspace/pull/735))

---

## [2025-11-17] - Translation Support

### Added

- Added translation/i18n support ([#734](https://github.com/plastikaweb/plastikspace/pull/734))

---

## [2025-11-14] - Categories Store

### Added

- Added categories store with state management ([#733](https://github.com/plastikaweb/plastikspace/pull/733))

---

## [2025-11-12] - Store Layout & CI Fixes

### Added

- Added initial store layout ([#729](https://github.com/plastikaweb/plastikspace/pull/729))

### Fixed

- Fixed pa11y accessibility issues ([#731](https://github.com/plastikaweb/plastikspace/pull/731))
- Fixed CI pipeline failures ([#730](https://github.com/plastikaweb/plastikspace/pull/730))

---

## [2025-11-04] - Environment Configuration

### Added

- Added environment configuration setup ([#726](https://github.com/plastikaweb/plastikspace/pull/726))

---

## [2025-10-30] - Nx 22 & Products/Categories

### Added

- Created products and categories structure ([#723](https://github.com/plastikaweb/plastikspace/pull/723))

### Changed

- Upgraded Nx to v22 ([#725](https://github.com/plastikaweb/plastikspace/pull/725))

---

## [2025-10-29] - Project Setup

### Added

- Initial eco-store project setup ([#720](https://github.com/plastikaweb/plastikspace/pull/720))

---

## [2025-10-22] - CI Error Fixes

### Fixed

- Fixed CI pipeline errors ([#683](https://github.com/plastikaweb/plastikspace/pull/683))
- Fixed CI pipeline errors ([#682](https://github.com/plastikaweb/plastikspace/pull/682))
- Fixed CI pipeline errors ([#681](https://github.com/plastikaweb/plastikspace/pull/681))
- Fixed CI pipeline errors ([#680](https://github.com/plastikaweb/plastikspace/pull/680))
- Fixed CI pipeline errors ([#679](https://github.com/plastikaweb/plastikspace/pull/679))
- Fixed CI pipeline errors ([#678](https://github.com/plastikaweb/plastikspace/pull/678))
- Fixed CI pipeline errors ([#677](https://github.com/plastikaweb/plastikspace/pull/677))
- Fixed CI pipeline errors ([#676](https://github.com/plastikaweb/plastikspace/pull/676))

### Added

- Added AI instructions for development ([#675](https://github.com/plastikaweb/plastikspace/pull/675))

---

## [2025-10-21] - Nx 21.6.5 Upgrade

### Changed

- Upgraded Nx to v21.6.5 ([#674](https://github.com/plastikaweb/plastikspace/pull/674))

---

## [2025-07-03] - Styles Review

### Changed

- Reviewed and refactored styles ([#673](https://github.com/plastikaweb/plastikspace/pull/673))

---

## [2025-06-27] - Mini Cart

### Added

- Added mini cart feature ([#672](https://github.com/plastikaweb/plastikspace/pull/672))

---

## [2025-06-20] - Order Local Storage

### Added

- Added order persistence with local storage ([#668](https://github.com/plastikaweb/plastikspace/pull/668))

---

## [2025-06-18] - Nx 21 Upgrade

### Changed

- Upgraded Nx to v21 ([#666](https://github.com/plastikaweb/plastikspace/pull/666))

---

## [2025-06-17] - Nx Cloud Setup

### Added

- Added Nx Cloud setup ([#665](https://github.com/plastikaweb/plastikspace/pull/665))

---

## [2025-06-06] - Public Store

### Added

- Added public store feature ([#663](https://github.com/plastikaweb/plastikspace/pull/663))

---

## [2025-05-27] - Profile State Refactoring

### Changed

- Refactored profile state management ([#660](https://github.com/plastikaweb/plastikspace/pull/660))

---

## [2025-05-20] - Date.js & Image Upload

### Changed

- Improved date handling with Date.js ([#656](https://github.com/plastikaweb/plastikspace/pull/656))

### Fixed

- Fixed image upload functionality ([#655](https://github.com/plastikaweb/plastikspace/pull/655))

---

## [2025-05-16] - Performance Improvements

### Changed

- Performance improvements to application ([#654](https://github.com/plastikaweb/plastikspace/pull/654))

---

## [2025-05-05] - Storage Rules Fix

### Fixed

- Fixed Firebase storage rules ([#647](https://github.com/plastikaweb/plastikspace/pull/647))

---

## [2025-05-01] - A11y Focus Fix

### Fixed

- Fixed accessibility focus issues ([#645](https://github.com/plastikaweb/plastikspace/pull/645))

---

## [2025-04-30] - A11y Review

### Changed

- Comprehensive accessibility review and improvements ([#643](https://github.com/plastikaweb/plastikspace/pull/643))

---

## [2025-04-26] - A11y Lists & Login Modal

### Changed

- Improved accessibility for list components ([#641](https://github.com/plastikaweb/plastikspace/pull/641))

### Fixed

- Fixed login modal issues ([#640](https://github.com/plastikaweb/plastikspace/pull/640))

---

## [2025-04-25] - Error Handler Fix

### Fixed

- Fixed error handler issues ([#639](https://github.com/plastikaweb/plastikspace/pull/639))

---

## [2025-04-24] - Query Params & Filter Input

### Changed

- Improved user query params handling ([#636](https://github.com/plastikaweb/plastikspace/pull/636))

### Fixed

- Fixed product query params ([#635](https://github.com/plastikaweb/plastikspace/pull/635))
- Fixed filter input component ([#634](https://github.com/plastikaweb/plastikspace/pull/634))

---

## [2025-04-23] - Product Image

### Added

- Added product image feature ([#633](https://github.com/plastikaweb/plastikspace/pull/633))

---

## [2025-04-09] - Plastikaweb Skills

### Added

- Added plastikaweb skills configuration ([#631](https://github.com/plastikaweb/plastikspace/pull/631))

---

## [2025-04-08] - Plastikaweb Init

### Added

- Initialized plastikaweb application ([#630](https://github.com/plastikaweb/plastikspace/pull/630))

---

## [2025-04-06] - Category Params

### Changed

- Improved category params handling ([#622](https://github.com/plastikaweb/plastikspace/pull/622))

---

## [2025-04-04] - Form Disabled & Product Categories

### Fixed

- Fixed form disabled state handling ([#615](https://github.com/plastikaweb/plastikspace/pull/615))
- Fixed product edit categories list ([#614](https://github.com/plastikaweb/plastikspace/pull/614))

---

## [2025-04-03] - Menu Users & User Loading

### Fixed

- Fixed menu users display ([#613](https://github.com/plastikaweb/plastikspace/pull/613))
- Fixed user loading state ([#612](https://github.com/plastikaweb/plastikspace/pull/612))

---

## [2025-04-02] - Orders List Refactoring

### Changed

- Refactored orders list component ([#611](https://github.com/plastikaweb/plastikspace/pull/611))

---

## [2025-03-25] - Social Login & Order Status

### Added

- Added user order status feature ([#606](https://github.com/plastikaweb/plastikspace/pull/606))

### Fixed

- Fixed social login functionality ([#607](https://github.com/plastikaweb/plastikspace/pull/607))

---

## [2025-03-20] - Order List Cancel/Delete

### Fixed

- Fixed order list cancel and delete functionality ([#602](https://github.com/plastikaweb/plastikspace/pull/602))

---

## [2025-03-19] - Deliver Action & Order Status

### Added

- Added deliver action feature ([#599](https://github.com/plastikaweb/plastikspace/pull/599))

### Fixed

- Fixed no edit order issue ([#601](https://github.com/plastikaweb/plastikspace/pull/601))
- Fixed order status handling ([#598](https://github.com/plastikaweb/plastikspace/pull/598))

---

## [2025-03-17] - Product Categories Fix

### Fixed

- Fixed product categories functionality ([#591](https://github.com/plastikaweb/plastikspace/pull/591))

---

## [2025-03-04] - User Name Registration

### Added

- Added user name during registration ([#577](https://github.com/plastikaweb/plastikspace/pull/577))

---

## [2025-03-01] - Password Form & Category Pagination

### Changed

- Improved category pagination performance ([#572](https://github.com/plastikaweb/plastikspace/pull/572))

### Fixed

- Fixed request password form ([#573](https://github.com/plastikaweb/plastikspace/pull/573))

---

## [2025-02-11] - Products Pagination

### Changed

- Improved products pagination performance ([#562](https://github.com/plastikaweb/plastikspace/pull/562))

---

## [2025-02-04] - Zoneless Refactoring

### Changed

- Refactored to zoneless change detection ([#561](https://github.com/plastikaweb/plastikspace/pull/561))

---

## [2025-01-28] - Sort Category Product Fix

### Fixed

- Fixed sort category product functionality ([#558](https://github.com/plastikaweb/plastikspace/pull/558))

---

## [2025-01-23] - Overlay & Cell Refactoring

### Changed

- Refactored category name cell component ([#555](https://github.com/plastikaweb/plastikspace/pull/555))

### Fixed

- Fixed overlay overflow issues ([#556](https://github.com/plastikaweb/plastikspace/pull/556))

---

## [2025-01-22] - Product Name UI

### Changed

- Refactored product name UI component ([#554](https://github.com/plastikaweb/plastikspace/pull/554))

---

## [2025-01-21] - User Order & Notifications

### Fixed

- Fixed user order count display ([#549](https://github.com/plastikaweb/plastikspace/pull/549))
- Fixed dismiss notification on routing ([#547](https://github.com/plastikaweb/plastikspace/pull/547))
- Fixed link hover styling ([#545](https://github.com/plastikaweb/plastikspace/pull/545))

---

## [2025-01-08] - Material 19 Upgrade

### Changed

- Upgraded to Angular Material 19 ([#522](https://github.com/plastikaweb/plastikspace/pull/522))

---

## [2024-12-31] - Order Total

### Added

- Added order total feature ([#520](https://github.com/plastikaweb/plastikspace/pull/520))

---

## [2024-12-19] - NgRx 19 & View Config

### Changed

- Upgraded to NgRx 19 ([#517](https://github.com/plastikaweb/plastikspace/pull/517))

### Fixed

- Fixed view config issues ([#516](https://github.com/plastikaweb/plastikspace/pull/516))

---

## [2024-12-18] - ES6 Private Fields

### Changed

- Refactored to use ES6 private fields ([#515](https://github.com/plastikaweb/plastikspace/pull/515))

---

## [2024-12-13] - NgOptimizedImage

### Changed

- Implemented NgOptimizedImage for performance ([#513](https://github.com/plastikaweb/plastikspace/pull/513))

---

## [2024-12-12] - Angular 19 Upgrade

### Changed

- Upgraded to Angular 19 ([#511](https://github.com/plastikaweb/plastikspace/pull/511))

---

## [2024-12-11] - User Order Resume

### Added

- Added user order resume feature ([#509](https://github.com/plastikaweb/plastikspace/pull/509))

---

## [2024-12-06] - Deactivate Guard

### Added

- Added deactivate guard functionality ([#506](https://github.com/plastikaweb/plastikspace/pull/506))

---

## [2024-12-05] - Shared Form UI

### Changed

- Refactored shared form UI components ([#497](https://github.com/plastikaweb/plastikspace/pull/497))

---

## [2024-12-03] - User Order Form & Activity Store

### Changed

- Refactored activity store ([#493](https://github.com/plastikaweb/plastikspace/pull/493))

### Fixed

- Fixed user order form issues ([#495](https://github.com/plastikaweb/plastikspace/pull/495))

---

## [2024-11-29] - Llecoop Layout

### Changed

- Refactored llecoop layout ([#489](https://github.com/plastikaweb/plastikspace/pull/489))

---

## [2024-11-27] - Color Picker Spec Fix

### Fixed

- Fixed input color picker spec ([#486](https://github.com/plastikaweb/plastikspace/pull/486))

---

## [2024-11-26] - Nx 20 & Nasa Images Fixes

### Changed

- Upgraded to Nx 20 and Angular 19 ([#477](https://github.com/plastikaweb/plastikspace/pull/477))

### Fixed

- Fixed nasa images e2e tests ([#482](https://github.com/plastikaweb/plastikspace/pull/482))
- Fixed workflow errors ([#481](https://github.com/plastikaweb/plastikspace/pull/481))
- Fixed nasa images serve ([#480](https://github.com/plastikaweb/plastikspace/pull/480))

---

## [2024-11-23] - Order List UI Improvements

### Changed

- Improved status icon in order list ([#475](https://github.com/plastikaweb/plastikspace/pull/475))

### Fixed

- Fixed status column width ([#473](https://github.com/plastikaweb/plastikspace/pull/473))
- Fixed order products sort ([#472](https://github.com/plastikaweb/plastikspace/pull/472))

---

## [2024-11-22] - Deactivate Order & Submit Config

### Added

- Added deactivate order button ([#471](https://github.com/plastikaweb/plastikspace/pull/471))

### Changed

- Refactored submit configuration ([#466](https://github.com/plastikaweb/plastikspace/pull/466))

---

## [2024-11-20] - User Order UI Improvements

### Changed

- Improved user order styles ([#463](https://github.com/plastikaweb/plastikspace/pull/463))
- Refactored new order modal ([#462](https://github.com/plastikaweb/plastikspace/pull/462))

### Fixed

- Fixed cart button issues ([#461](https://github.com/plastikaweb/plastikspace/pull/461))
- Fixed disable edit user order ([#460](https://github.com/plastikaweb/plastikspace/pull/460))

---

## [2024-11-19] - Shared Documentation

### Added

- Added shared component documentation ([#457](https://github.com/plastikaweb/plastikspace/pull/457))

---

## [2024-11-15] - Order Detail & Modal Styles

### Changed

- Refactored modal styles ([#449](https://github.com/plastikaweb/plastikspace/pull/449))
- Improved mobile UI ([#448](https://github.com/plastikaweb/plastikspace/pull/448))

### Fixed

- Fixed order detail form ([#456](https://github.com/plastikaweb/plastikspace/pull/456))

---

## [2024-11-14] - Staging Workflow

### Added

- Added staging workflow ([#438](https://github.com/plastikaweb/plastikspace/pull/438))

---

## [2024-11-13] - Cloud Hosting

### Added

- Added cloud hosting configuration ([#437](https://github.com/plastikaweb/plastikspace/pull/437), [#436](https://github.com/plastikaweb/plastikspace/pull/436), [#435](https://github.com/plastikaweb/plastikspace/pull/435))

---

## [2024-11-11] - Order List Orders View

### Added

- Added order list orders view ([#432](https://github.com/plastikaweb/plastikspace/pull/432))

---

## [2024-10-23] - Orders Count & Edit User Order

### Added

- Added orders count feature ([#428](https://github.com/plastikaweb/plastikspace/pull/428))
- Added edit user order functionality ([#426](https://github.com/plastikaweb/plastikspace/pull/426))

---

## [2024-10-21] - Order Totals & Filters

### Added

- Added totals to order view ([#424](https://github.com/plastikaweb/plastikspace/pull/424))
- Added filters functionality ([#422](https://github.com/plastikaweb/plastikspace/pull/422))

---

## [2024-10-19] - Product Category Filter

### Added

- Added product category filter ([#418](https://github.com/plastikaweb/plastikspace/pull/418))

---

## [2024-10-18] - Layout Fix

### Changed

- Refactored and fixed layout issues ([#415](https://github.com/plastikaweb/plastikspace/pull/415))

---

## [2024-10-17] - Order Detail Header

### Added

- Added header for order detail view ([#413](https://github.com/plastikaweb/plastikspace/pull/413))

---

## [2024-10-16] - Delete User Order & Order List

### Added

- Added delete user order functionality ([#410](https://github.com/plastikaweb/plastikspace/pull/410))
- Added user order list ([#408](https://github.com/plastikaweb/plastikspace/pull/408))

---

## [2024-10-15] - Close List Order & User Order

### Added

- Added close list order functionality ([#407](https://github.com/plastikaweb/plastikspace/pull/407))
- Added user order feature ([#404](https://github.com/plastikaweb/plastikspace/pull/404))

---

## [2024-10-09] - Activate Order & Delete User

### Added

- Added activate order functionality ([#402](https://github.com/plastikaweb/plastikspace/pull/402))
- Added delete user functionality ([#400](https://github.com/plastikaweb/plastikspace/pull/400))

### Fixed

- Fixed product stock unit change ([#398](https://github.com/plastikaweb/plastikspace/pull/398))

---

## [2024-10-08] - Login Activity & Order Management

### Added

- Added delete order functionality ([#394](https://github.com/plastikaweb/plastikspace/pull/394))
- Added new order feature ([#392](https://github.com/plastikaweb/plastikspace/pull/392))

### Changed

- Refactored login activity handling ([#396](https://github.com/plastikaweb/plastikspace/pull/396))

---

## [2024-10-07] - Hide Admin Button Fix

### Fixed

- Fixed hide admin button functionality ([#389](https://github.com/plastikaweb/plastikspace/pull/389))

---

## [2024-10-05] - Categories Fix

### Fixed

- Fixed categories functionality ([#386](https://github.com/plastikaweb/plastikspace/pull/386))

---

## [2024-10-04] - Admin Claim & User Registration

### Added

- Added admin claim functionality ([#384](https://github.com/plastikaweb/plastikspace/pull/384))
- Added admin claim functionality ([#381](https://github.com/plastikaweb/plastikspace/pull/381))
- Added admin claim functionality ([#378](https://github.com/plastikaweb/plastikspace/pull/378))
- Added admin claim functionality ([#376](https://github.com/plastikaweb/plastikspace/pull/376))

### Changed

- Set email header style ([#384](https://github.com/plastikaweb/plastikspace/pull/384))

### Fixed

- Fixed block duplicate user creation ([#375](https://github.com/plastikaweb/plastikspace/pull/375))

---

## [2024-10-03] - Improved Registration & White List

### Added

- Added white listed users feature ([#368](https://github.com/plastikaweb/plastikspace/pull/368))

### Changed

- Improved registration flow ([#372](https://github.com/plastikaweb/plastikspace/pull/372), [#370](https://github.com/plastikaweb/plastikspace/pull/370))

---

## [2024-10-02] - Auth Activity & Password Recovery

### Added

- Added auth activity display ([#364](https://github.com/plastikaweb/plastikspace/pull/364))
- Added password recovery functionality ([#362](https://github.com/plastikaweb/plastikspace/pull/362))
- Added auth links ([#360](https://github.com/plastikaweb/plastikspace/pull/360))
- Added user list feature ([#357](https://github.com/plastikaweb/plastikspace/pull/357))

---

## [2024-10-01] - User List

### Added

- Added user list functionality ([#354](https://github.com/plastikaweb/plastikspace/pull/354))

---

## [2024-09-30] - User List Enhancements

### Added

- Enhanced user list features ([#352](https://github.com/plastikaweb/plastikspace/pull/352), [#351](https://github.com/plastikaweb/plastikspace/pull/351))

---

## [2024-09-29] - Auth Session Fixes

### Fixed

- Removed Firebase session issues ([#348](https://github.com/plastikaweb/plastikspace/pull/348))
- Fixed auth persistence in production ([#346](https://github.com/plastikaweb/plastikspace/pull/346))

---

## [2024-09-28] - Workflows & Firebase Functions

### Added

- Added CRUD products triggers ([#338](https://github.com/plastikaweb/plastikspace/pull/338))

### Fixed

- Fixed workflows configuration ([#343](https://github.com/plastikaweb/plastikspace/pull/343))
- Fixed budget max size ([#340](https://github.com/plastikaweb/plastikspace/pull/340))

---

## [2024-09-27] - Firebase Functions

### Added

- Added Firebase functions ([#336](https://github.com/plastikaweb/plastikspace/pull/336))

---

## [2024-09-26] - Assets Fix

### Fixed

- Fixed assets configuration ([#335](https://github.com/plastikaweb/plastikspace/pull/335))

---

## [2024-09-25] - Products List Refactoring

### Changed

- Refactored products list ([#333](https://github.com/plastikaweb/plastikspace/pull/333))

---

## [2024-09-23] - Product Management

### Added

- Added product availability toggle ([#331](https://github.com/plastikaweb/plastikspace/pull/331))
- Added delete product functionality ([#329](https://github.com/plastikaweb/plastikspace/pull/329))
- Added delete category functionality ([#327](https://github.com/plastikaweb/plastikspace/pull/327))

---

## [2024-09-22] - Notifications

### Added

- Added notifications system ([#325](https://github.com/plastikaweb/plastikspace/pull/325))

---

## [2024-09-21] - Bundle Size Optimization

### Fixed

- Fixed bundle size issues ([#323](https://github.com/plastikaweb/plastikspace/pull/323))

---

## [2024-09-20] - Product & Category Edit

### Added

- Added product edit functionality ([#321](https://github.com/plastikaweb/plastikspace/pull/321))
- Added category edit functionality ([#320](https://github.com/plastikaweb/plastikspace/pull/320))

---

## [2024-09-19] - Form Validators & Firebase Emulator

### Added

- Added Firebase emulator for llecoop ([#315](https://github.com/plastikaweb/plastikspace/pull/315))

### Fixed

- Fixed form validators ([#318](https://github.com/plastikaweb/plastikspace/pull/318))

---

## [2024-09-18] - Products Filter

### Added

- Added products filter functionality ([#313](https://github.com/plastikaweb/plastikspace/pull/313))

---

## [2024-09-16] - New Product Form

### Added

- Added new product form ([#311](https://github.com/plastikaweb/plastikspace/pull/311))

---

## [2024-09-14] - New Category Form

### Added

- Added new category form ([#309](https://github.com/plastikaweb/plastikspace/pull/309))

---

## [2024-09-13] - Llecoop Login

### Added

- Added llecoop login functionality ([#307](https://github.com/plastikaweb/plastikspace/pull/307))

---

## [2024-09-06] - Abstract Facade Refactoring

### Changed

- Refactored abstract facade pattern ([#305](https://github.com/plastikaweb/plastikspace/pull/305))

---

## [2024-09-05] - Products List

### Added

- Added products list feature ([#303](https://github.com/plastikaweb/plastikspace/pull/303))

---

## [2024-09-03] - Llecoop Deploy CI

### Added

- Added llecoop deployment CI workflow ([#297](https://github.com/plastikaweb/plastikspace/pull/297) - [#293](https://github.com/plastikaweb/plastikspace/pull/293))

---

## [2024-09-02] - Categories Filter

### Added

- Added categories filter functionality ([#290](https://github.com/plastikaweb/plastikspace/pull/290))

---

## [2024-08-29] - Sort Categories Table

### Added

- Added sort functionality for categories table ([#287](https://github.com/plastikaweb/plastikspace/pull/287))

---

## [2024-08-28] - Shared List View

### Changed

- Refactored shared list view component ([#285](https://github.com/plastikaweb/plastikspace/pull/285))

---

## [2024-08-27] - Menu Skeleton Llecoop

### Changed

- Refactored menu skeleton for llecoop ([#284](https://github.com/plastikaweb/plastikspace/pull/284))

---

## [2024-08-24] - Llecoop Favicon

### Added

- Added llecoop favicon ([#283](https://github.com/plastikaweb/plastikspace/pull/283))

---

## [2024-08-23] - Loading Indicator & Categories

### Added

- Added loading indicator ([#281](https://github.com/plastikaweb/plastikspace/pull/281))
- Added categories title ([#279](https://github.com/plastikaweb/plastikspace/pull/279))
- Added categories list ([#270](https://github.com/plastikaweb/plastikspace/pull/270))

### Fixed

- Fixed llevat title ([#277](https://github.com/plastikaweb/plastikspace/pull/277))

---

## [2024-08-08] - Angular 18 Upgrade

### Changed

- Upgraded to Angular 18 ([#268](https://github.com/plastikaweb/plastikspace/pull/268))

---

## [2024-07-09] - Llecoop Layout

### Added

- Added llecoop layout ([#266](https://github.com/plastikaweb/plastikspace/pull/266))

---

## [2024-06-29] - Llecoop Init

### Added

- Initialized llecoop application ([#264](https://github.com/plastikaweb/plastikspace/pull/264))

---

## [2024-01-06] - Angular 17 Upgrade

### Changed

- Upgraded to Angular 17 ([#261](https://github.com/plastikaweb/plastikspace/pull/261))

---

## [2023-11-21] - Material Tailwind

### Added

- Added Material Tailwind integration ([#259](https://github.com/plastikaweb/plastikspace/pull/259))

---

## [2023-09-12] - Nx Upgrade

### Changed

- Upgraded Nx version ([#256](https://github.com/plastikaweb/plastikspace/pull/256))

---

## [2023-09-10] - Highlight Directive

### Added

- Added highlight directive ([#253](https://github.com/plastikaweb/plastikspace/pull/253))

---

## [2023-09-09] - Search Images E2E

### Added

- Added search images e2e tests ([#251](https://github.com/plastikaweb/plastikspace/pull/251))

---

## [2023-08-24] - FAQs E2E Tests

### Added

- Added FAQs e2e tests ([#250](https://github.com/plastikaweb/plastikspace/pull/250))

---

## [2023-08-21] - App E2E Tests

### Added

- Added app e2e tests ([#249](https://github.com/plastikaweb/plastikspace/pull/249))

---

## [2023-08-14] - API Cache

### Changed

- Implemented API caching for performance ([#247](https://github.com/plastikaweb/plastikspace/pull/247))

---

## [2023-08-03] - NgRx Refactoring

### Changed

- Refactored to use ngrxLet directive ([#244](https://github.com/plastikaweb/plastikspace/pull/244))
- Refactored NgRx state management ([#242](https://github.com/plastikaweb/plastikspace/pull/242))

---

## [2023-07-28] - Remove CoreCMS

### Changed

- Removed CoreCMS dependency ([#241](https://github.com/plastikaweb/plastikspace/pull/241))

---

## [2023-07-19] - CSS Performance

### Changed

- CSS performance improvements ([#238](https://github.com/plastikaweb/plastikspace/pull/238))

---

## [2023-07-17] - Experimental Features

### Added

- Added experimental features ([#237](https://github.com/plastikaweb/plastikspace/pull/237))

---

## [2023-07-14] - FAQs Titles Refactoring

### Changed

- Refactored FAQs titles ([#235](https://github.com/plastikaweb/plastikspace/pull/235))

---

## [2023-07-13] - Angular 16.5.1 Upgrade

### Changed

- Upgraded to Angular 16.5.1 ([#234](https://github.com/plastikaweb/plastikspace/pull/234))

---

## [2023-06-15] - Search Form & Year Picker

### Added

- Added year picker component ([#227](https://github.com/plastikaweb/plastikspace/pull/227))

### Fixed

- Fixed search form mobile issues ([#229](https://github.com/plastikaweb/plastikspace/pull/229))

---

## [2023-05-22] - Query Reset Fix

### Fixed

- Fixed query reset functionality ([#225](https://github.com/plastikaweb/plastikspace/pull/225))

---

## [2023-05-20] - Remove Enum

### Changed

- Removed enum for performance ([#224](https://github.com/plastikaweb/plastikspace/pull/224))

---

## [2023-05-18] - Test Warnings Fix

### Fixed

- Fixed test warnings ([#221](https://github.com/plastikaweb/plastikspace/pull/221))

---

## [2023-04-06] - Shared Entities Documentation

### Added

- Added shared entities documentation ([#166](https://github.com/plastikaweb/plastikspace/pull/166))

---

## [2023-02-10] - Custom Index & API

### Added

- Added custom index functionality ([#77](https://github.com/plastikaweb/plastikspace/pull/77))
- Added API integration ([#76](https://github.com/plastikaweb/plastikspace/pull/76))

---

## [2023-02-02] - Header Social

### Added

- Added header social links ([#74](https://github.com/plastikaweb/plastikspace/pull/74))

---

## [2023-01-29] - Header Title & Sidenav

### Added

- Added sidenav component ([#71](https://github.com/plastikaweb/plastikspace/pull/71))

### Fixed

- Fixed header title on small screens ([#72](https://github.com/plastikaweb/plastikspace/pull/72))

---

## [2023-01-12] - App Scope & Favicon

### Added

- Added head favicon ([#66](https://github.com/plastikaweb/plastikspace/pull/66))
- Added Nx boundaries configuration ([#64](https://github.com/plastikaweb/plastikspace/pull/64))

### Fixed

- Fixed app scope issues ([#67](https://github.com/plastikaweb/plastikspace/pull/67))

---

## [2022-12-21] - Plastik Path Style

### Changed

- Styled plastik path component ([#61](https://github.com/plastikaweb/plastikspace/pull/61))

---

## [2022-12-20] - Commitizen Fix

### Fixed

- Fixed commitizen configuration ([#60](https://github.com/plastikaweb/plastikspace/pull/60))

---

## [2022-12-15] - README & JSDoc

### Added

- Added README documentation ([#55](https://github.com/plastikaweb/plastikspace/pull/55))

### Changed

- Updated JSDoc format ([#54](https://github.com/plastikaweb/plastikspace/pull/54))

---

## [2022-12-01] - ESLint & Code Quality

### Added

- Added utils library ([#43](https://github.com/plastikaweb/plastikspace/pull/43))

### Changed

- Fixed deprecation warnings ([#52](https://github.com/plastikaweb/plastikspace/pull/52))
- Added readonly rule ([#50](https://github.com/plastikaweb/plastikspace/pull/50))
- Added no-console rule ([#49](https://github.com/plastikaweb/plastikspace/pull/49))
- Added ESLint NgRx rules ([#48](https://github.com/plastikaweb/plastikspace/pull/48))

---

## [2022-11-30] - NgRx 15 Upgrade

### Changed

- Upgraded to NgRx 15 ([#39](https://github.com/plastikaweb/plastikspace/pull/39))
- Upgraded to Nx 15 ([#38](https://github.com/plastikaweb/plastikspace/pull/38))

---

## [2022-11-20] - Core Components

### Added

- Added core components library ([#35](https://github.com/plastikaweb/plastikspace/pull/35))

---

## [2022-11-15] - Nx 15 Upgrade

### Changed

- Upgraded to Nx 15 ([#32](https://github.com/plastikaweb/plastikspace/pull/32))

---

## [2022-11-10] - Initial Setup

### Added

- Initial project setup ([#1](https://github.com/plastikaweb/plastikspace/pull/1))
