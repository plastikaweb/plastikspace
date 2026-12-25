# Eco-Admin

![Nx](https://img.shields.io/badge/nx-143055?style=for-the-badge&logo=nx&logoColor=white)
![Angular](https://img.shields.io/badge/angular-%23DD0031.svg?style=for-the-badge&logo=angular&logoColor=white)
![PocketBase](https://img.shields.io/badge/pocketbase-%23b8dbe4.svg?style=for-the-badge&logo=Pocketbase&logoColor=black)

- [Eco-Admin](#eco-admin)
  - [Description](#description)
  - [Quick Start](#quick-start)
  - [Development Commands](#development-commands)
  - [Backends](#backends)
  - [Routes](#routes)
  - [Who Can Sign In](#who-can-sign-in)
  - [Language and Theme](#language-and-theme)
  - [Architecture \& Libraries](#architecture--libraries)
  - [Testing](#testing)
    - [Unit tests](#unit-tests)
    - [Accessibility](#accessibility)
    - [End to end](#end-to-end)
  - [Documentation](#documentation)

## Description

**Eco-Admin** is the administration panel of the eco platform: the place where the team of a cooperative runs its store, and where the platform team runs the cooperatives.

It is a client-rendered single-page application (no SSR, no service worker) built with **Angular 22** (zoneless, signals, standalone) on the **PocketBase** instance it shares with [eco-store](../eco-store/README.md).
It is served from its own origin, and it takes the cooperative from the signed-in account, never from the domain.

The application is being built row by row (`TASKS.md`, phases AP-0 and AP-1). Today it has the login and password-recovery screens, the application shell (the side navigation and the top bar), the requests inbox of Sol·licituds, with its replies (AP-1 1.1 and 1.1b), and the member allowlist under Socis (AP-1 1.4). Every other section shows a provisional view until its own lands.

## Quick Start

1. **Start the backend**: `yarn eco-store:pocketbase:run` (the local PocketBase on `http://127.0.0.1:8090`).
2. **Run the app**: `yarn eco-admin:serve`, then open `http://localhost:4204`. The script also runs `eco-admin:watch-scss`: the dev server does not rebuild the global stylesheet when a partial changes, so the watcher touches `src/styles/styles.scss` for it. `yarn nx run eco-admin:serve` starts the server alone.

## Development Commands

| Task                   | Command                    |
| :--------------------- | :------------------------- |
| **Serve (local data)** | `yarn eco-admin:serve`     |
| **Build**              | `yarn eco-admin:build`     |
| **Test**               | `yarn eco-admin:test`      |
| **Lint**               | `yarn eco-admin:lint`      |
| **E2E Tests**          | `yarn eco-admin:e2e`       |
| **E2E (interactive)**  | `yarn eco-admin:e2e:local` |
| **Accessibility**      | `yarn eco-a11y:e2e`        |

## Backends

The configuration decides which PocketBase the application talks to. Check it before signing in with anything.

| Configuration | Used by                                         | PocketBase                                               |
| :------------ | :---------------------------------------------- | :------------------------------------------------------- |
| `development` | `yarn eco-admin:serve` (the default of `serve`) | `http://127.0.0.1:8090/` (local)                         |
| `production`  | `yarn eco-admin:build` (the default of `build`) | the hosted instance in `src/environments/environment.ts` |

The instance is the one eco-store uses: its schema, hooks and scripts live in `apps/eco-pocketbase`, with the guide to the backend in [POCKETBASE.md](../eco-pocketbase/POCKETBASE.md) and the one to its email in [MAILTRAP.md](../eco-pocketbase/MAILTRAP.md).

The accessibility suite and the `serve-static` target serve the **production** build: never type test credentials into them.

## Routes

| Path                                                       | Guards                                                                    | What it shows                                                                                                                             |
| :--------------------------------------------------------- | :------------------------------------------------------------------------ | :---------------------------------------------------------------------------------------------------------------------------------------- |
| `/accedir`                                                 | `ecoAdminAnonymousGuard`                                                  | The login screen, with its code step.                                                                                                     |
| `/recuperar-contrasenya`, `/recuperar-contrasenya-enviada` | `ecoAdminAnonymousGuard`                                                  | Asking for a password reset, and the notice that it was sent.                                                                             |
| `/restablir-contrasenya`                                   | `ecoAdminAnonymousGuard`                                                  | The new password, from the link in the mail.                                                                                              |
| `/sol-licituds`, `/sol-licituds/:id`                       | `ecoAdminSessionGuard`, `ecoAdminTenantContextGuard`, `TENANT_ADMIN` only | The requests inbox: pending requests and messages, the resolved ones, and one request in a side sheet, where it is dismissed or answered. |
| `/socis`, `/socis/llista-blanca`                           | the same                                                                  | The members section: a provisional «Socis» tab, and the allowlist of addresses that may create an account in the store.                   |
| `/tauler`, `/comandes`, `/lliuraments`, `/cicles`          | the same                                                                  | The shell, with a provisional view titled with the section.                                                                               |
| `/productes`, `/categories`, `/botiga`, `/estadistiques`   | the same                                                                  | the same                                                                                                                                  |
| `/cooperatives`, `/catalegs`, `/idiomes`                   | `ecoAdminSessionGuard`, `ecoAdminTenantContextGuard`, `GLOBAL_ADMIN` only | the same, with the platform's dark rail                                                                                                   |
| `/` and any unknown path                                   | —                                                                         | Redirect to the home of the role, or to `/accedir`.                                                                                       |

Every screen is lazy-loaded. The routes under the shell are written out in `app.routes.ts`, one per entry of the two rails in `@plastik/eco-admin/layout-config`, so `tools/feature-map.cjs` can read them; `app.routes.spec.ts` fails when a rail entry and its route drift apart.
A role that opens the other role's section is sent to its own home. A deep link opened without a session keeps its path in `returnUrl` through the login.
The session and tenant guards also run as `canActivateChild`, so moving between sections notices a session that expired; the role guard sits on each section.

## Who Can Sign In

| Role           | Result                                                                                    |
| :------------- | :---------------------------------------------------------------------------------------- |
| `TENANT_ADMIN` | Signs in with the password and the emailed code; home `/tauler`.                          |
| `GLOBAL_ADMIN` | Signs in with the password and the emailed code; home `/cooperatives`.                    |
| `PARTNER`      | Refused. The session is closed and the screen says the account belongs to a store member. |

PocketBase asks both administrator roles for a second factor (B-34: `mfa.rule` = `role != 'PARTNER'` in `users`): a code of 8 digits it emails, which the login takes in a second step on the same screen.
In local development that email lands in Mailtrap's sandbox ([MAILTRAP.md](../eco-pocketbase/MAILTRAP.md)).

The guards close a stored session whose role is not admitted before they redirect, so a session pasted in by hand cannot bounce between `/accedir` and `/`.
The API rules of PocketBase are the real barrier; the guards only keep the interface honest.

## Language and Theme

- **Languages**: Catalan (`ca`, the default) and Spanish (`es`). The files live in `public/i18n/` and are loaded over HTTP; messages use the ICU compiler, so an apostrophe is written twice (`l''adreça`).
  `yarn i18n:validate` fails when the two files do not hold the same keys and arguments.
- **Language choice**: `localStorage['eco-lang']`, then the browser language, then `ca`. `<html lang>` follows it.
- **Theme**: `localStorage['eco-theme']` (`light` or `dark`), then the system preference. A script in `index.html` applies it before the first paint.
- **State colors**: `src/app/status-binding.spec.ts` checks the status binding of [`libs/eco/styles`](../../libs/eco/styles/README.md#showing-a-state),
  the one place where a variant is bound to its colors: every type a component can carry is bound once, to its own pair, with tokens that exist, and an icon takes the color of the text.
- **Page title**: `{view title} · Eco Admin`, translated again when the language changes (`EcoAdminTitleStrategy`).

## Architecture & Libraries

| Library                                                                        | Alias                                  | What it holds                                                       |
| :----------------------------------------------------------------------------- | :------------------------------------- | :------------------------------------------------------------------ |
| [**Auth · data access**](../../libs/eco-admin/auth/data-access/README.md)      | `@plastik/eco-admin/auth/data-access`  | Admitted roles, home per role, the two guards, `resolveReturnUrl`.  |
| [**Auth · login**](../../libs/eco-admin/auth/feature/login/README.md)          | `@plastik/eco-admin/auth/login`        | The login screen and its facade.                                    |
| [**Auth · recovery**](../../libs/eco-admin/auth/feature/recovery/README.md)    | `@plastik/eco-admin/auth/recovery`     | The three password-recovery screens.                                |
| [**Tenant context**](../../libs/eco-admin/core/tenant-context/README.md)       | `@plastik/eco-admin/tenant-context`    | The cooperative of the signed-in administrator, and its wait guard. |
| [**Layout**](../../libs/eco-admin/core/layout/README.md)                       | `@plastik/eco-admin/layout`            | The application shell: rail, drawer, top bar, account menu.         |
| [**Layout config**](../../libs/eco-admin/core/layout-config/README.md)         | `@plastik/eco-admin/layout-config`     | The two rails and the navigation of the signed-in role.             |
| [**Entities**](../../libs/eco-admin/core/entities/README.md)                   | `@plastik/eco-admin/entities`          | Admin-only models and constants: the app and platform names.        |
| [**Swipe to close**](../../libs/shared/util/swipe-to-close/README.md)          | `@plastik/shared/util/swipe-to-close`  | The swipe that closes the drawer, which Material does not offer.    |
| [**Eco styles**](../../libs/eco/styles/README.md)                              | Sass include path `eco_tokens`         | The colour tokens shared with eco-store.                            |
| [**PocketBase auth**](../../libs/shared/auth/pocketbase/data-access/README.md) | `@plastik/auth/pocketbase/data-access` | The session store both eco applications use.                        |

The application's own styles live in `src/styles/`: `styles.scss` wires Tailwind, the shared tokens and Material; `_base.scss` holds the admin-only variables (`--eco-admin-*`) and the 15 px root. Colours come from the Material roles of `eco_tokens`; do not add fixed colours here.

## Testing

### Unit tests

```bash
yarn eco-admin:test
```

Nx hides most of Vitest's output. To read a failure, run Vitest from the project directory:

```bash
cd apps/eco-admin && npx vitest run
```

### Accessibility

```bash
yarn eco-a11y:e2e
```

Builds eco-admin and eco-store (production configuration) and runs the Playwright + axe suite of `apps/eco-a11y-e2e` (META-40), which replaced Pa11y here.
For eco-admin it audits the login screen, its code step, the first screen after signing in and the two ends of a password reset, at 320 px light and dark and at 1280 px,
with PocketBase answered from fixtures: it never signs in to a real instance.
The CI workflow is `.github/workflows/eco-a11y.yml`.

### End to end

```bash
yarn eco-admin:e2e          # headless
yarn eco-admin:e2e:local    # interactive
```

A Playwright suite (`apps/eco-admin-e2e`) for the flows that need the real local PocketBase, such as AMBR-07 and AORD-03 (REQUIREMENTS §6).
Nx starts `eco-admin:serve` (development configuration, local PocketBase) on port 4204, or uses the one already running, and the suite runs in the system Chrome.
The local mode opens Playwright's UI. No hook or CI job runs it, and Nx never caches it.

The `signedInAs` option starts a test with a session, without going through the login screen:

```ts
import { expect, test } from './support/test';

test.use({ signedInAs: 'TENANT_ADMIN' });
```

An administrator's password alone opens no session since B-34: PocketBase also asks for a code it emails, which a test cannot read.
So the helper signs in as the superuser of the local instance and asks it for a session of the test user (`impersonate`), which goes through no second step.
It reads both from the environment:

| What            | Variables                                                                                            |
| :-------------- | :--------------------------------------------------------------------------------------------------- |
| Local superuser | `POCKETBASE_DEV_ADMIN_EMAIL`, `POCKETBASE_DEV_ADMIN_PASSWORD` (the names the eco-store scripts read) |
| `TENANT_ADMIN`  | `ECO_ADMIN_TENANT_ADMIN_EMAIL`                                                                       |
| `GLOBAL_ADMIN`  | `ECO_ADMIN_GLOBAL_ADMIN_EMAIL`                                                                       |
| `PARTNER`       | `ECO_ADMIN_PARTNER_EMAIL`                                                                            |

The address of a role must belong to a user of that role, or the helper refuses it. The session lasts an hour and cannot be renewed, which no test needs.
It signs in against `http://127.0.0.1:8090` and nothing else. The address is a constant on purpose: no variable can point a test login at a hosted instance.
The requests go through Node's `fetch`, so Playwright's trace and report never hold the credentials.
Keep them in the shell or in `apps/eco-admin-e2e/.env`, which git ignores and the config loads; never in a committed file.

## Documentation

- [REQUIREMENTS.md](./REQUIREMENTS.md): what the panel must do, and the decisions behind it.
- [TASKS.md](./TASKS.md): what each row builds, with its ClickUp ticket; status and order live only in ClickUp.
- [DESIGN-BRIEF.md](./DESIGN-BRIEF.md): the design contract.
- [DESIGN-REVIEWS.md](./DESIGN-REVIEWS.md): the record of the design rounds.
