# eco-styles

![Nx](https://img.shields.io/badge/nx-143055?style=for-the-badge&logo=nx&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/tailwindcss-0F172A?style=for-the-badge&logo=tailwindcss)

- [eco-styles](#eco-styles)
  - [Description](#description)
  - [What the file defines](#what-the-file-defines)
  - [Showing a state](#showing-a-state)
  - [The three opt-in partials](#the-three-opt-in-partials)
    - [`eco_form_field`](#eco_form_field)
    - [`eco_error_shake`](#eco_error_shake)
    - [`eco_auth_card`](#eco_auth_card)
  - [Who can consume it](#who-can-consume-it)
  - [Usage](#usage)
  - [Changing a token](#changing-a-token)

## Description

The styles of the eco platform, shared by `eco-store` and `eco-admin`: the Material 3 token base and three small opt-in partials.
There is no TypeScript, no path alias and no targets.

| File                        | What it is                                                            |
| --------------------------- | --------------------------------------------------------------------- |
| `src/_eco_tokens.css`       | The token base. Plain CSS.                                            |
| `src/_eco_form_field.scss`  | The look of a form field in the eco family.                           |
| `src/_eco_error_shake.scss` | The class `eco-shake-on-error`: a container that shakes on a failure. |
| `src/_eco_auth_card.scss`   | The fill and the hairline edge of the card of the auth screens.       |

The token file was `apps/eco-store/src/styles/eco-store-theme.css` until AREF-09 moved it here.
While it lived inside an application, `eco-admin` could not use it without pointing its build at another app's folder.

## What the file defines

- **Tonal palettes** `50`–`950` for `primary`, `secondary`, `tertiary`, `neutral`, `error`, `success`, `warning` and `info`, plus `--black`, `--white` and `--transparent`.
- **Color scheme switches**: `html` follows the system, `html.dark` and `html.light` force one mode.
- **Material 3 system tokens** (`--mat-sys-*`): color roles written with `light-dark()`, typescale, elevation, shape and state layers.
- **Status pairs** (`--status-<variant>-bg`, `--status-<variant>-fg`) for `success`, `info`, `warning`, `error`, `neutral` and `inverse`: the fill and the text of a state,
  the «Parells d'estat» of the `Eco Admin DS` §06, with the names the canvas uses. Material has roles for error alone, so they are palette steps read through `var()`.
- **The status binding** (AP-0 0.6e), the one place where a variant is bound to its colors: see [Showing a state](#showing-a-state).
- **High-contrast values** for the color roles, inside `@media (prefers-contrast: more)`.
- **Spacing scale** `--space-tiny` … `--space-xxl`.
- **`@custom-variant dark`**, which makes Tailwind's `dark:` follow the same scheme as `light-dark()`: `html.dark`, or the OS in dark mode when `html` has no `.light` (A11Y-026).

The values are literal: nothing is computed at build time.
This file and the eco-store `*-theme.css` files are the eco token sources: `yarn eco-conventions:check` (META-15) allows hex colors and `--mat-sys-*` declarations
in them and nowhere else in eco. A new token source goes into `TOKEN_SOURCES` in `tools/scripts/check-eco-conventions.cjs`.
The status pairs and their binding live in this file alone: a tenant theme of eco-store may not name one either.
The Tailwind aliases for these variables (`bg-sys-primary-container`, `text-on-surface`…) live in
[`core_tailwind_theme`](../../core/styles/util/tailwind4/README.md), not here.

## Showing a state

A chip, a banner, a notification, an option of a list and a form label all show states, and each used to choose its own colors for them:
five recipes for one «success».
The token file now binds each variant to its colors once, and every component reads that binding.

| Piece          | Where                                            | What it is                                                                                        |
| -------------- | ------------------------------------------------ | ------------------------------------------------------------------------------------------------- |
| The vocabulary | `StatusVariant`, `@plastik/core/entities`        | `neutral`, `info`, `success`, `warning`, `error`. The chip adds `primary`, `tertiary`, `inverse`. |
| The tokens     | `--status-<variant>-bg`, `--status-<variant>-fg` | The pair of each variant, named after it.                                                         |
| The binding    | `[data-status='<variant>']`, in the token file   | Gives the element the colors of the variant it carries, in four properties: the table below.      |

| Bound property  | Utility              | What it paints                                                                |
| --------------- | -------------------- | ----------------------------------------------------------------------------- |
| `--status-bg`   | `bg-status-bg`       | The fill.                                                                     |
| `--status-fg`   | `text-status-fg`     | The text and the icon that stand on that fill.                                |
| `--status-edge` | `border-status-edge` | The edge: transparent, except for `tertiary`.                                 |
| `--status-ink`  | `text-status-ink`    | The variant as text alone, on a surface of the page, with no fill of its own. |

A component sets the attribute and paints with the bound properties. It never names a variant in its styles:

```html
<span [attr.data-status]="variant()" class="bg-status-bg text-status-fg border-status-edge border"
  >…</span
>
```

```scss
:host {
  background-color: var(--status-bg);
  color: var(--status-fg);
}
```

- **The edge** is transparent in every variant but `tertiary`. Keep the border, so that nothing changes size from one variant to another.
- **An icon** (`mat-icon`) in an element that carries a variant takes the color of the text it stands in, whatever color the icons have around the element:
  the binding sets Angular Material's `--mat-icon-color` to `currentColor` there. A component writes no rule for its icons.
  An icon button has a color of its own and still needs one (`mat.icon-button-overrides`).
- **Text with no fill under it** (an option of a list, a count under a field) reads `--status-ink`, never `--status-fg`: the text of a pair is only
  promised on its own fill. The ink is the text of the pair where that also reads on the surfaces from `surface` to `surface-container-high`,
  and the text of the surface for `inverse`, whose light text reads on its dark fill alone. On any other background, paint the fill too.
  Under `prefers-contrast: more` the ink of every variant is the text of the surface: Material's roles change there
  (the containers swap light for dark, the surfaces get darker), and the text of a pair reads on its own fill alone.
- **`primary` and `tertiary`** read Material roles (`*-primary-container`, `*-tertiary-container`): they have no pair of their own.
- **A state of the domain is not a variant.** Map it onto one where the state is defined, as `ORDER_STATUS_CONFIG` and the families of `libs/eco/entities` do.
- **The bound properties inherit.** A component that paints with them always carries its own `data-status`, `neutral` when it has nothing to say,
  or it would take the pair of a banner it happens to sit in.

Three checks hold it:

- `yarn eco-conventions:check` (rule `status-token`) fails, outside this file, on any `--status-*` name other than the four bound properties
  and on one of the four being given a value (a declaration, a `[style.--status-bg]` binding, a `setProperty`): either would be a second binding.
  It reads eco, `libs/shared` and `libs/core`.
- `apps/eco-admin/src/app/status-binding.spec.ts` reads this file and fails when a type a component accepts has no rule or has two,
  when a rule gives a variant anything but its own pair, when a rule reads a token that does not exist,
  or when the icon rule is missing or a second one gives the icons a color.
- `apps/eco-a11y-e2e/src/status-binding.spec.ts` paints every bound variant in both applications, in light and in dark, with and without
  `prefers-contrast: more`, and fails under 4.5:1 or on a color that is not opaque: the text on its fill, and the ink on each of those five surfaces.
  It also fails when an icon in a sample takes another color than the text, with the icons around the samples given a color of their own.

## The three opt-in partials

None is part of the token base. An application gets one only by loading it from its global stylesheet.

### `eco_form_field`

One look for every Material form field of the eco family: 48px high, 12px corners, a 0.9rem text, a medium-weight label, and a 44px password toggle with an 18px icon.
It writes nothing of its own: it includes the mixin `material-form-field` of
[`core_input_material`](../../core/styles/util/material/README.md), which no application gets unless it asks.
`--mat-field-height` sets the height of the field per application (`48px` without it). The leading icon takes `--mat-sys-on-surface-variant` in both apps.

The partial needs `libs/core/styles/util/material/src` among the `includePaths` of the application.

How a field **behaves** — where its label rests, whether it keeps room for an error, which icon leads it — is not said here but in the Formly configuration of each form.

### `eco_error_shake`

`eco-shake-on-error` shakes its element once, for 0.4s, whenever an error or a warning of the shared alert (`plastik-shared-alert`) appears inside it:

```scss
.eco-shake-on-error:has(.plastik-alert[data-status='error'], .plastik-alert[data-status='warning']) { … }
```

It is CSS alone: the animation starts when the alert enters the DOM, so a screen that draws its alert again for every failed attempt shakes again every time.
It is switched off under `prefers-reduced-motion: reduce`. Both eco applications put the class on the card of their auth screens, through `AUTH_SCREEN_DEFAULTS`.

### `eco_auth_card`

The card of the auth screens (`plastik-auth-feature`, a Material card) looks the same way in both applications: a fill and a hairline edge in the palette's outline color.

```scss
plastik-auth-feature .mat-mdc-card {
  background-color: var(--eco-auth-card-background, …);
  outline: 1px solid var(--mat-sys-outline-variant);
}
```

The rule is shared; the fill is not, because each application has a page of its own color and the card has to stand apart from it.
Each one names its fill in `--eco-auth-card-background`, in its `_base.scss`:

| Application | The page                                            | `--eco-auth-card-background`                                                                            |
| ----------- | --------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `eco-admin` | `surface-container-low` in light, `-lowest` in dark | `--eco-admin-card-background`, the color of every card of the panel.                                    |
| `eco-store` | `surface-container`, under a gradient and a grain   | A surface role at 80%, over the blur of the card: `surface-container-low` in light, `-highest` in dark. |

Without the variable the card keeps the fill the shared screen gives it (`surface-container-low` at 80%).
In dark that role is darker than the storefront's page, which is why the storefront names another one.

- **An outline, not a border.** The shared screen switches the border of the card off and owns its box shadow, both with `!important`.
- **Out of every cascade layer.** The fill of the shared screen is a Tailwind utility, which lives in a layer; a rule outside the layers wins over it without `!important`.
- **One color function per custom property.** The build writes fallbacks for `light-dark()` and for `color-mix()`. In a custom property of a global stylesheet that uses
  both, the fallbacks overwrite each other and the fill comes out opaque. The storefront therefore says its fill in two steps, `--eco-auth-card-surface` (the role for each
  theme) and `--eco-auth-card-background` (that role at 80%). A plain property of a component stylesheet is not affected.
  Check the computed alpha in a browser, not the numbers of the color, after touching either.

## Who can consume it

The library is tagged `scope:eco`, `type:util`: it belongs to `eco-store` and `eco-admin` and to no other application.

**Nx does not enforce that.** The file reaches an app through `stylePreprocessorOptions.includePaths`, which is build configuration, not a TypeScript import,
so `@nx/enforce-module-boundaries` never sees it and the project graph gets no edge from it.
Two things hold the rule instead:

- Each consuming app declares `"implicitDependencies": ["eco-styles", "core-styles-util-tailwind4"]` in its `project.json`.
  Without the first, `nx affected` would not rebuild the app when a token changes; without the second, when a Tailwind alias does
  (`bg-status-bg` is one), since that library reaches the app by the same road.
- Review. An app outside the eco family that adds `libs/eco/styles/src` to its `includePaths` builds without a single warning.

## Usage

1. Add the path and the dependency to the app's `project.json`:

   ```json
   {
     "implicitDependencies": ["eco-styles", "core-styles-util-tailwind4"],
     "targets": {
       "build": {
         "options": {
           "stylePreprocessorOptions": {
             "includePaths": [
               "libs/core/styles/util/material/src",
               "libs/core/styles/util/tailwind4/src",
               "libs/eco/styles/src"
             ]
           }
         }
       }
     }
   }
   ```

2. Load it from the app's `styles.scss`, **after** `tailwindcss`:

   ```scss
   @use 'core_tailwind_theme';
   @use 'tailwindcss';
   @use 'eco_tokens';
   @use 'eco_error_shake';
   @use 'eco_auth_card';
   @use 'core_input_material';
   @use 'eco_form_field';
   ```

   The order matters: `eco_tokens` ends in a `@custom-variant` rule, which Tailwind only understands once it is loaded.
   The last four lines are optional, each on its own; `eco_form_field` needs `core_input_material` before it.

## Changing a token

A change here reaches both applications, the storefront included.
Build both (`yarn nx build eco-store`, `yarn nx build eco-admin`) and look at the storefront in light, dark and high contrast before merging.

The color roles are edited by hand. The Material schematic that generated the first version writes a new file without the hand-made parts of this one
(the lifted dark containers, the extra palettes, the spacing scale), so regenerating would lose them.
