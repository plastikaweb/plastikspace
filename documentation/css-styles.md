# CS Styling

- [CS Styling](#cs-styling)
  - [Description](#description)
  - [TailwindCSS configuration](#tailwindcss-configuration)
    - [Option A: Tailwind CSS v4 (Modern Apps - e.g. eco-store)](#option-a-tailwind-css-v4-modern-apps---eg-eco-store)
    - [Option B: Tailwind CSS v3 (Legacy Apps)](#option-b-tailwind-css-v3-legacy-apps)
    - [General Tailwind Best Practices](#general-tailwind-best-practices)
    - [The color of a state (eco apps)](#the-color-of-a-state-eco-apps)
  - [Material configuration](#material-configuration)
    - [1. Create an m3 theme](#1-create-an-m3-theme)
    - [2. Configure your application theme variables](#2-configure-your-application-theme-variables)
    - [3. Apply the theme in your `styles.scss`](#3-apply-the-theme-in-your-stylesscss)
  - [Customize Angular Material Components: CSS custom properties](#customize-angular-material-components-css-custom-properties)
    - [Bad practices to avoid](#bad-practices-to-avoid)
  - [Useful Links](#useful-links)

## Description

We follow the [Angular Component styles](https://angular.io/guide/component-styles) practices.

This repo uses:

- [Angular Material](https://material.angular.io/) components to have a base styling and functionality.
- [tailwindCSS](https://tailwindcss.com/) as the base framework to style components.
- [CSS custom properties](https://developer.mozilla.org/en-US/docs/Web/CSS/Using_CSS_custom_properties) to customize some properties by theme or application.

## TailwindCSS configuration

Since the monorepo contains multiple applications, there are currently two ways Tailwind CSS is configured, depending on the version used by the specific app.

### Option A: Tailwind CSS v4 (Modern Apps - e.g. eco-store)

Newer applications use **Tailwind CSS v4** which relies entirely on CSS variables and native `@import` statements without a `tailwind.config.js`.

- A base [Tailwind CSS theme file](../libs/core/styles/util/tailwind4/src/_core_tailwind_theme.css) already exists as a core util lib. This file maps Tailwind's core variables to our custom properties.
Please refer to its [documentation](../libs/core/styles/util/tailwind4/README.md) for IDE intellisense instructions.

- Each application must provide its own CSS variable definitions in a theme file (e.g., `apps/my-app/src/styles/my-app-theme.css`).

- Applications of one product family share a single theme file kept in a styles-only library, so no app reads another app's folder.
  `eco-store` and `eco-admin` both load [`eco_tokens`](../libs/eco/styles/src/_eco_tokens.css) from [`libs/eco/styles`](../libs/eco/styles/README.md).
  Its README explains the `includePaths` entry and the `implicitDependencies` line each consuming app needs.

A simple app theme example looks like this:

```css
/* apps/my-app/src/styles/my-app-theme.css */

:root {
  /* Define the full 50-950 scale for each palette (Primary, Secondary, Tertiary, Error, etc.) */
  --primary-50: #eef3ec;
  --primary-100: #dfe8dc;
  /* ... */
  --primary-500: #356a1f;
  /* ... */
  --primary-950: #000200;

  /* State colors and basic values */
  --transparent: transparent;
  --black: #000000;
  --white: #ffffff;
}

html {
  /* Define mode-aware variables using light-dark() */
  color-scheme: light;
  --mat-sys-primary: light-dark(#356a1f, #9ad67d);

  /* Organic spacing */
  --space-xs: 0.25rem;
  --space-md: 1rem;
}
```

Import it in the main styles file, along with the core tailwind setup:

```scss
/* apps/my-app/src/styles/styles.scss */

@use 'tailwindcss';
/* Import the core Tailwind theme map */
@use 'core_tailwind_theme';
/* Import your app's custom theme variables */
@use 'my-app-theme';

@use 'base';
@use 'components';
@use 'utilities';
```

### Option B: Tailwind CSS v3 (Legacy Apps)

Older applications still use **Tailwind CSS v3** which relies on the `tailwind.config.js` and PostCSS setup.

- A base [tailwind.config.js](../libs/core/styles/util/tailwind-preset/src/lib/tailwind.config.js) file already exists as a core util lib.
- Each application should [inject the shared styles](../libs/core/styles/util/tailwind-preset/README.md).
- Each application should define its theme using SCSS maps or standard CSS variables in `apps/my-app/src/styles/_theme.scss`.

```css
/* apps/my-app/src/styles/_theme_.scss */
:root {
  --primary-500: #0b5394;
  --primary: var(--primary-500);
}
```

Import it in the main styles.scss app file:

```text
/* apps/my-app/src/styles/styles.scss */

/* Main app theme variables */
@use 'theme';

@tailwind base;
@tailwind components;
@tailwind utilities;
```

### General Tailwind Best Practices

Regardless of the version used, after configuration, you can use standard tailwind classes (`bg-primary-500`, `text-secondary`, `p-md`) normally both on global style files and component-based style sheets.

> tailwindcss classes take preference over other libraries.

If you are repeating styling (applying the same list of tailwindCSS classes to an element more than once) be [DRY](https://en.wikipedia.org/wiki/Don%27t_repeat_yourself).

- Maybe that is a symptom that you have to refactor a specific angular component and break it into small pieces.
- As a final solution, extract it to a custom class using `@apply` to combine tailwindCSS classes. To name these classes use [BEM](https://www.freecodecamp.org/news/css-naming-conventions-that-will-save-you-hours-of-debugging-35cea737d849/).

```css
.header__logo {
  @apply flex justify-center items-center p-sm;
}
```

### The color of a state (eco apps)

A component that shows a state (a chip, a banner, a notification, a label) never chooses its color.
It takes a `StatusVariant` (`@plastik/core/entities`: `neutral`, `info`, `success`, `warning`, `error`), puts it on an element as `data-status`,
and paints with what the status binding gives that variant:

| In a template        | In a stylesheet      | What it is                                                         |
| -------------------- | -------------------- | ------------------------------------------------------------------ |
| `bg-status-bg`       | `var(--status-bg)`   | The fill.                                                          |
| `text-status-fg`     | `var(--status-fg)`   | The text and the icon on that fill.                                |
| `border-status-edge` | `var(--status-edge)` | The edge: transparent, except for `tertiary`.                      |
| `text-status-ink`    | `var(--status-ink)`  | The variant as text alone, on a surface, with no fill of its own.  |

The binding is one block of `libs/eco/styles/src/_eco_tokens.css`, the only place that names a variant next to a color;
its [README](../libs/eco/styles/README.md#showing-a-state) has the details and the three checks that hold it.
Do not read a `--status-<variant>-*` token, a palette step or a Material role to color a state, do not give one of the four properties a value
(`yarn eco-conventions:check` fails on both), and do not add a class per variant: a domain state is mapped onto a variant in TypeScript,
where the state is defined. Text that stands on a surface instead of on the fill reads the ink, not `--status-fg`.
An icon (`mat-icon`) inside the element takes the color of that text with no rule of its own: the binding sets it.

### What `yarn eco-conventions:check` fails on

META-15. It reads the templates and styles of `libs/eco*` and `apps/eco-*`, in the pre-commit (the staged ones) and in CI:

- an `<input>`, `<select>` or `<textarea>` without `matInput` or `matNativeControl`;
- a hex color or a `--mat-sys-*` declaration outside the token sources (`libs/eco/styles/src/_eco_tokens.css` and the eco-store `*-theme.css` files);
- in `libs/shared` and `libs/core` too, what only the status binding may write (`status-token`): a `--status-*` name other than the four bound
  properties, or a value for one of them, outside `_eco_tokens.css`;
- in the same four places, a CSS custom property that fails in silence (`unknown-token`, META-75): a `var()` with no fallback whose name nothing declares,
  or a `--mat-*` or `--mdc-*` given a value that the installed Angular Material does not have and nothing reads.

A name counts as declared when eco, `libs/shared`, `libs/core`, Angular Material or the Tailwind theme gives it a value, a template binding or a `setProperty()` included.
What only llecoop or nasa-images declares does not count, as the eco apps never load it: a shared component that takes such a property reads it with a fallback.
A name that one eco app declares passes in the other too.

An exception needs `/* eco:check allow <rule>: <reason> */` on the line before (`<!-- eco:check allow <rule>: <reason> -->` in a template).

## Material configuration

The project uses Angular Material (its version is in `package.json`), which brings several improvements and changes:

- Enhanced Theming system with better CSS custom properties support
- Improved accessibility features
- Better component styling customization options

To use Material in a project:

### 1. Create an m3 theme

```bash
yarn nx generate @angular/material:m3Theme
```

> Follow the prompts to select your primary color palette. Select at least the primary color, use CSS instead of SCSS and select the route of the theme file (e.g. `apps/my-app/src/styles/themes/my-apptheme.css`).

### 2. Configure your application theme variables

Create a `_theme.scss` or `_theme.css` file in your app's styles directory and use the Material Theming system variables to define your tailwindcss or custom application colors.

```scss
   --primary: var(--mat-sys-primary);
   --primary-dark: var(--mat-sys-on-primary);
   --secondary: var(--mat-sys-secondary);
   /* ... */
   --warn: var(--mat-sys-error);
```

### 3. Apply the theme in your `styles.scss`

> [Angular Material Theming](https://material.angular.io/guide/theming)

```scss
/* apps/my-app/src/styles/styles.scss */

@use '@angular/material' as mat;
/* Import core specific material configurations */
@use 'core_input_material';
@use 'core_button_material';

/* For v4 Tailwind */
@use 'tailwindcss';

/* For base SCSS structures */
@use 'base';
@use 'components';
@use 'utilities';
```

## Customize Angular Material Components: CSS custom properties

To customize some Angular Material component properties we can use different approaches:

- Component Tokens

> [Component tokens](https://material.angular.io/guide/theming#component-tokens) are a new way to style Material components.

```css
/* apps/my-app/src/styles/styles.scss */

@include mat.form-field-overrides(
    (
      filled-disabled-label-text-color: var(--mat-sys-outline),
      filled-disabled-input-text-color: var(--mat-sys-outline),
    )
  );
```

- CSS custom properties.
Some component libraries that uses Material components are ready to style some of their properties using global CSS variables that overwrite existing material components variables.

```css
/* apps/my-app/src/styles/_theme.scss */

:root {
  /* more variable definitions... */

  /* Custom Material for Progress Bar Material Component */
  --plastik-mdc-linear-progress-track-color: rgb(var(--secondary-light));
}
```

> These variables must be defined in the main _theme.scss and used in the library component css if only affects this library or in the `core-styles-util-material` libraries if affects more than one library.

```css
/* libs/shared/activity/ui/src/lib/shared-activity-ui-linear/shared-activity-ui-linear.component.ts */

.mat-mdc-progress-bar {
  /*
  --mdc-linear-progress-track-color material custom property is overwritten by our --plastik-mdc-linear-progress-track-color variable.
  */

  --mdc-linear-progress-track-color:
    var(--plastik-mdc-linear-progress-track-color,
    /* remember to provide a fallback */
    rgb(183, 183, 183)
  ) !important;
}
```

```css
/* libs/shared/form/feature/src/lib/shared-form-feature.component.ts */

 :host ::ng-deep .mdc-text-field:not(.mdc-text-field--disabled):not(.mdc-text-field--invalid) .mdc-floating-label {
        color: var(--plastik-mdc-floating-label-color, #000000);
      }
```

For a list of available properties to be customized, take a look at the documentation for each UI library or add yours... and document it.

- CSS overwrite of Angular Material styles
You can also overwrite Material styles if for some reason the previous approach doesn't work.
Try to overwrite them by using [CSS specificity](https://developer.mozilla.org/en-US/docs/Web/CSS/Specificity) and avoid `!important` flag.

```css
/* core/styles/util/material/src/_paginator.scss */

.mat-mdc-paginator .mat-mdc-paginator-range-label {
  @apply mx-sub text-sm;
}
```

### Bad practices to avoid

> **Prefer Material roles to a palette shade with a `dark:` twin.**

In the eco apps, `dark:` matches the same scheme as `light-dark()` and the roles (`@custom-variant dark` in `libs/eco/styles/src/_eco_tokens.css`):
the dark theme chosen in the toggle (`html.dark`), or the OS in dark mode when the default «system» theme is on (`html` without `.light`).
Until A11Y-026 it matched only `.dark`, so with the system in dark mode every `dark:` shade stayed light on a dark surface: a chip at 1.12:1 (A11Y-022), the cart category label at 1.22:1, the «kg» unit at 1.17:1.
A palette shade with no `dark:` twin (`text-primary-700`) never switches at all: the avatar initials were 1.36:1 in dark mode.
Material roles (`bg-sys-primary-container`, `text-sys-on-primary-container`) switch on their own; reach for a shade and its `dark:` twin only where no role fits.

> **Do not break components CSS encapsulation!**

Don't use deprecated `/deep/` pseudo-class to avoid unexpected behaviors while overwritten global styles from a component.

> Applying the ::ng-deep pseudo-class to any CSS rule completely disables view-encapsulation for that rule. Any style with ::ng-deep applied becomes a global style.
>
> In order to scope the specified style to the current component and all its descendants, be sure to include the :host selector before ::ng-deep.
>
> If the ::ng-deep combinator is used without the :host pseudo-class selector, the style can bleed into other components.
>
> Visit [(deprecated) /deep/, >>>, and ::ng-deep](https://angular.io/guide/component-styles#deprecated-deep--and-ng-deep) for more details.

## Useful Links

- [Angular Material Theming](https://material.angular.io/guide/theming)
- [Angular Material System variables](https://material.angular.io/guide/system-variables)
- [Angular Component styles](https://angular.dev/guide/components/styling)
- [tailwindcss](https://tailwindcss.com/)
- [How to use tailwindcss in Angular](https://www.angularjswiki.com/angular/angular-tailwind-css/)
- [tailwindcss Tutorial by the Net Ninja (videos)](https://www.youtube.com/watch?v=bxmDnn7lrnk&list=PL4cUxeGkcC9gpXORlEHjc5bgnIi5HEGhw)
- [Angular Material and tailwindcss (video)](https://www.youtube.com/watch?v=sugHzagGLU4)
- [tailwindcss configuration](https://tailwindcss.com/docs/configuration)
- [tailwindcss JIT mode](https://tailwindcss.com/docs/just-in-time-mode)
- [tailwindcss preflight](https://tailwindcss.com/docs/preflight)
- [Using CSS custom properties (variables)](https://developer.mozilla.org/en-US/docs/Web/CSS/Using_CSS_custom_properties)
- [CSS Variable Secrets | Lea Verou | CSS Day 2022](https://www.youtube.com/watch?v=ZuZizqDF4q8&list=PLjnstNlepBvNqk-CeIgptyQFhZY0s5Ubp&index=21)
- [BEM: CSS Naming Conventions that Will Save You Hours of Debugging](https://www.freecodecamp.org/news/css-naming-conventions-that-will-save-you-hours-of-debugging-35cea737d849/)
- [Material design palette generator](http://mcg.mbitson.com/)
