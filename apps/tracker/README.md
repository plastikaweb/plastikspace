# plastikTracker

A personal expense and income tracker, built mobile first and installable as a PWA.

Its technical name in the workspace is `tracker`: the app, its libraries (`libs/tracker/*`, `@plastik/tracker/*`), the tag `scope:tracker` and the commit scope.

Today it holds the sign-in, the password recovery and one provisional screen behind them: no records yet. It needs its backend running, in [`apps/tracker-pocketbase`](../tracker-pocketbase/README.md).

## Commands

| Task                          | Command                   |
| :---------------------------- | :------------------------ |
| **Serve**                     | `yarn tracker:serve`      |
| **Serve the optimized build** | `yarn tracker:serve:prod` |
| **Build**                     | `yarn tracker:build`      |
| **Lint**                      | `yarn tracker:lint`       |
| **Unit tests**                | `yarn tracker:test`       |
| **Validate translations**     | `yarn i18n:validate`      |

`yarn tracker:serve` opens on `http://localhost:4205`. Sign in with the demo user, whose password is in `apps/tracker-pocketbase/.env`.

## What to know

- **Client-rendered**, with no SSR and no zone.js. The initial bundle warns at 700 kB and fails at 1 MB.
  - The defaults of the form fields are in the routes that have a form: their token alone brings about 100 kB.
- **One language**, Catalan: every text is in `public/i18n/ca.json`, with the ICU message syntax.
- **Sign-in**: the screens are the shared ones (`@plastik/auth/feature`), with texts, session and routes in `libs/tracker/auth`.
  - `src/styles/_auth.scss` gives them the look of the approved design.
  - Nobody can sign up: the administrator creates the accounts.
- **Backend address**: `src/environments`. The one of production does not exist yet (PUB-03).
- **Theme**: light or dark as the system asks, or as `html.light` and `html.dark` say. The font is Figtree, served by the app. The icons of `public/icons` are provisional (DES-06).
  - `src/styles/_tokens.scss` holds the approved design, on the `--mat-sys-*` variables of Angular Material, and `theme.spec.ts` checks its contrast.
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
