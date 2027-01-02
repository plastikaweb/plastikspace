# plastikTracker

A personal expense and income tracker, built mobile first and installable as a PWA.

Its technical name in the workspace is `tracker`: the app, its libraries (`libs/tracker/*`, `@plastik/tracker/*`), the tag `scope:tracker` and the commit scope.

Today it holds the sign-in, the password recovery and the frame of the app: the navigation, «Més», «Etiquetes», «Ajustos» and a provisional «Despeses», with no records yet. It needs its backend running, in [`apps/tracker-pocketbase`](../tracker-pocketbase/README.md).

## Commands

| Task                          | Command                   |
| :---------------------------- | :------------------------ |
| **Serve**                     | `yarn tracker:serve`      |
| **Serve the optimized build** | `yarn tracker:serve:prod` |
| **Build**                     | `yarn tracker:build`      |
| **Lint**                      | `yarn tracker:lint`       |
| **Unit tests**                | `yarn tracker:test`       |
| **Accessibility suite**       | `yarn tracker-a11y:e2e`   |
| **Validate translations**     | `yarn i18n:validate`      |

`yarn tracker:serve` opens on `http://localhost:4205`, or on the next free port of 4215, 4225… 4295 when another worktree has it. It says on starting the address, the checkout and the branch.
The worktrees share the PocketBase of the main checkout unless they have one of their own, and the links of its emails always open 4205.

Sign in with the demo user, whose password is in `apps/tracker-pocketbase/.env` of the checkout whose PocketBase is running.

## What to know

- **Client-rendered**, with no SSR and no zone.js. The initial bundle warns at 700 kB and fails at 1 MB.
  - The defaults of the form fields are in the routes that have a form: their token alone brings about 100 kB.
- **One language**, Catalan: every text is in `public/i18n/ca.json`, with the ICU message syntax.
- **Sign-in**: the screens are the shared ones (`@plastik/auth/feature`), with texts, session and routes in `libs/tracker/auth`.
  - `src/styles/_auth.scss` gives them the look of the approved design.
  - Nobody can sign up: the administrator creates the accounts.
- **Navigation**: `src/app/shell` frames the signed-in screens and draws their heading. The bar is at the bottom, and at the side from 1024 px (the `desk` breakpoint of `_tokens.scss`).
  - A section needs its line in `tracker-nav.ts`, its path in `TRACKER_PATHS`, its route in `app.routes.ts` and its label in `ca.json`. «Més» lists the ones with no place on the bottom bar.
  - The page scrolls, not `<main>`: the router takes only the page back to the top.
- **A screen that does not load**: `src/app/load-error` takes its place and keeps its address, so a reload tries it again. It comes in the initial bundle, with no Material in it.
- **Expired session**: it closes by itself, with no request, and the app goes back to the sign-in.
- **Backend address**: `src/environments`. The one of production does not exist yet (PUB-03).
- **Theme**: light or dark as the system asks, or as chosen in «Ajustos», which puts `html.light` or `html.dark`.
  A script in `index.html` puts it before the first paint. The font is Figtree, served by the app. The icons of `public/icons` are provisional (DES-06).
  - `src/styles/_tokens.scss` holds the approved design, on the `--mat-sys-*` variables of Angular Material, and `theme.spec.ts` checks its contrast. The color of a tag comes from `data-tag` there.
  - `src/styles/_components.scss` holds what a Material component needs beyond them.
  - `material-symbols.txt` lists the icons in use. After adding one, run `node tools/scripts/icon-fonts.cjs tracker`, which downloads the font with only those.
- **Service worker**: only in the production build. `ngsw-config.json` stores the app, its texts and its icons, so it opens with no connection.
- **No stored answers**: `ngsw-config.json` has no `dataGroups` on purpose. What the backend returns will be personal records, and what may stay on the device is a decision of its own.
- **No real data**: the repository is public, so tests, examples and screenshots use invented amounts and shops.

## Try the PWA

`yarn tracker:serve` has no service worker. This builds the app for production and serves it on a port of its own, so the stored copy never shows up in development:

```bash
yarn nx serve-static tracker --port=4305
```
