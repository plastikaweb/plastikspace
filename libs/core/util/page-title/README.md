# @plastik/core/page-title

![Nx](https://img.shields.io/badge/nx-143055?style=for-the-badge&logo=nx&logoColor=white)
![Angular](https://img.shields.io/badge/angular-%23DD0031.svg?style=for-the-badge&logo=angular&logoColor=white)

`PrefixTitleService` writes the title of the browser tab from the `title` of the active route and the name of the app. Five apps use it, as it is or extended: eco-store, eco-admin, tracker, nasa-images and llecoop.

Project `core-util-page-title`, tags `scope:core` + `type:util`.

- [How to use](#how-to-use)
- [An app with its own format](#an-app-with-its-own-format)
- [Why it is a library of its own](#why-it-is-a-library-of-its-own)
- [Running unit tests](#running-unit-tests)

## How to use

```typescript
import { TitleStrategy } from '@angular/router';
import { PrefixTitleService } from '@plastik/core/page-title';

providers: [{ provide: TitleStrategy, useClass: PrefixTitleService }];
```

A route with `title: 'Home'` gives «App name - Home», and a route without one gives the name alone. The name comes from `ENVIRONMENT`
(`@plastik/core/environments`), which the app has to provide.

In an app with `TranslateService` the `title` is a translation key. The title is written in an effect, so it follows a change of language with no navigation.

## An app with its own format

Extend the service and override one of these:

| Method                      | What it decides                        | Who overrides it                                                                 |
| --------------------------- | -------------------------------------- | -------------------------------------------------------------------------------- |
| `getPrefixedTitle(title)`   | How the title and the name are joined  | `TrackerTitleStrategy`, `EcoAdminTitleStrategy` and `EcoStorePrefixTitleService` |
| `getTranslatedTitle(title)` | What the `title` of a route stands for | `EcoStorePrefixTitleService`, for the names of categories and products           |

## Why it is a library of its own

It used to be in `@plastik/core/router-state`. The bundler keeps every injectable class of a library that is imported, used or not, so an app without NgRx Store
that only wanted the title carried the store, the effects and the router store in its first load: 11.5 kB in eco-admin and in the tracker.

## Running unit tests

Run `yarn nx test core-util-page-title` to execute the unit tests.
