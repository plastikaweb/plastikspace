# Accessibility

- [Accessibility](#accessibility)
  - [Analysis](#analysis)
  - [Review list](#review-list)
    - [Semantic HTML](#semantic-html)
    - [Headings](#headings)
    - [Images](#images)
    - [Interactive](#interactive)
    - [Forms](#forms)
    - [Tables](#tables)
    - [Text](#text)
    - [Tabulation](#tabulation)
    - [ARIA](#aria)
    - [Reduced motion](#reduced-motion)
    - [Focus](#focus)
      - [How it works](#how-it-works)
      - [How `is-keyboard-active` is set on `body`](#how-is-keyboard-active-is-set-on-body)
      - [Focus ring customization](#focus-ring-customization)
      - [Which elements get the focus ring](#which-elements-get-the-focus-ring)
      - [How to make an element focusable](#how-to-make-an-element-focusable)
      - [Tabindex guidelines](#tabindex-guidelines)
    - [Colors](#colors)
    - [Skip Link](#skip-link)
    - [Angular Material / CDK](#angular-material--cdk)
  - [Testing tools](#testing-tools)
    - [Lighthouse](#lighthouse)
    - [Angular ESLint](#angular-eslint)
    - [Pa11y CI Accessibility Test Runner](#pa11y-ci-accessibility-test-runner)
    - [Playwright and axe (eco apps)](#playwright-and-axe-eco-apps)
    - [jest axe](#jest-axe)
  - [Useful links](#useful-links)

## Analysis

Every app targets **WCAG 2.2 AA** (since 2026-11-24).
eco-store and eco-admin are checked by the [Playwright suite](#playwright-and-axe-eco-apps) (META-40), which replaced Pa11y there:
axe with every WCAG 2.2 AA rule, of which only `target-size` is new in 2.2, plus 2.4.11, 3.3.7 and 3.3.8 on the screens it opens.
The PWA install sheet failures that Pa11y's axe reported in eco-store (`aria-dialog-name`, `aria-hidden-focus`, `aria-required-children`) do not show there.
The other apps use Pa11y, whose `WCAG2AA` standard means 2.1 AA at most.
Wherever the suite does not reach, review the other five AA criteria 2.2 adds by hand:

- 2.4.11 Focus Not Obscured (Minimum)
- 2.5.7 Dragging Movements
- 3.2.6 Consistent Help
- 3.3.7 Redundant Entry
- 3.3.8 Accessible Authentication (Minimum)

The first review (META-39, 2026-11-24) found three failures, all fixed since. Look for the same patterns:

- 2.4.11: the eco-store shell scrolls inside `mat-sidenav-content`, so the scroll padding that keeps focus clear of the fixed bars belongs there, not on `html`.
- 2.5.7: every drag needs a single-pointer alternative, as the image cropper's pan and zoom buttons.
- 1.3.5: a field that collects the user's own data takes its `autocomplete` token (`name`, `tel`, `email`), not `off`.

Its open points are in the META-39 section of the root `TASKS.md`.

A todo list of accessibility actions and related information can be found in the [Accessibility](https://github.com/plastikaweb/plastikspace/wiki/Accessibility) wiki page.

## Review list

### Semantic HTML

- Use semantic HTML.
- Use landmarks: `<header>`, `<footer>`, `<main>`, `<aside>`.
  While using material components, you can mark elements like `mat-toolbar` or `mat-sidenav-content` with the correct `role`:
   > `<mat-toolbar role="banner"></mat-toolbar>`
   >
   > `<mat-sidenav-content role="main"></mat-sidenav-content>`
- Use angular dynamic title strategy.

### Headings

- Use headings with the correct order. Just one `h1` per page.

### Images

- Use `alt` attributes for images.
- If the image is decorative, use an empty alt attribute. You can also hide it form the Accessibility Tree using `aria-hidden=true`.
- Add hidden description inside the tag that uses a bg image.
- Use `role="img"` and a title to describe `<svg>` images.

```html
<svg role="img" aria-labelledby="twitter-title">
    <title id="twitter-title">Follow on Twitter</title>
    <path ....>
</svg>
```

### Interactive

- Use buttons for interactive elements.
- Use links for navigation and external linking.
- Links must have context and be descriptive.

### Forms

- Use `label` with form controls.
- Add `role` to form: 'search' for a search form.
- Add `novalidate` to each form.
- Add input `type` attributes.
- Use `fieldset` and `legend` for describing complex forms parts.

### Tables

- Use `caption` to describe the table contents.
- Use `scope` attr (col | row).

### Text

- Use `em` or `rem` as text size units.

### Tabulation

- Don't use positive `tabindex`. Visual order should match DOM order.

### ARIA

- Use `aria-label`, `aria-labelledby` when needed to add meaning to links, svg images, tables and buttons.
- In a menu that chooses one of several options, each item is `role="menuitemradio"` with
  `[attr.aria-checked]` set to `true` or `false`, and the `mat-menu` has an `aria-label`. Bold text,
  opacity or a check icon say it only to the eye, and `aria-current` marks where the user is, not what
  they chose (A11Y-015). Examples: the theme toggle, the sort selector, the language switcher and the
  compact filter bar.

### Reduced motion

- Apply `Tailwind Reduced Motion Variants` for elements with animations or transitions to disable them for users with reduced motion.

```css
<mat-loading-bar class="animate-radar motion-reduce:animate-none"></mat-loading-bar>
```

### Focus

- The focus ring is handled globally by the app a11y styles (instead of defining ad-hoc `:focus-visible` rules per feature).
- In your app, the global focus styles are included in `apps/<app>/src/styles/styles.scss` via:

```scss
@use 'core_a11y';
```

- The focus system lives in `libs/core/styles/util/material/src/_core_a11y.scss`.

#### How it works

- Focus is only visually emphasized when the user is navigating with the keyboard.
- When the page is in keyboard navigation mode, `body` has the class `is-keyboard-active`.
- The focused element is “marked” using `anchor-name: --focus-element` (CSS Anchor Positioning), and a fixed `body::after` draws a single focus ring around that anchor.
- The CDK opens menus and dialogs in popovers, which the browser paints above the whole page, ring of the body
  included. So the popover that holds the focus draws the ring on its own `::after`, and that pseudo-element is
  not free for other styles either (A11Y-046).
- The focus ring styling can be customized via CSS variables.
- `body::after` belongs to the ring. An app that styles it, to paint a background for instance, changes the
  ring too: in eco-store its `opacity: 0.05` made the ring almost invisible (A11Y-046). Use another
  pseudo-element.

#### How `is-keyboard-active` is set on `body`

- The root component of your app calls `trackKeyboardFocus()` (`@plastik/shared/skip-link`) in its constructor. It watches the focus origin with the `FocusMonitor` of Angular CDK and toggles the class on `document.body`.
- When the focus origin is `keyboard`, `body` gets `is-keyboard-active`. A mouse or touch origin removes it.
- When the app moves the focus (origin `program`), what the person used last decides: after a key the ring
  shows, and after a click or a touch it does not (A11Y-046). So call `focus()` and nothing else:
  `focusVisible: true` draws no ring without the class.

```ts
constructor() {
  trackKeyboardFocus();
}
```

> **Note**: Without this call the app shows no focus ring at all, because `core_a11y` hides the native outlines.

#### Focus ring customization

- `--focus-ring-color` and `--focus-ring-width` are the design tokens used by the global focus ring.
- Defaults are defined in `libs/core/styles/util/material/src/_core_a11y.scss` under `:root`.
- The color needs 3:1 against the page in light and in dark (WCAG 1.4.11), so take a Material role (`var(--mat-sys-tertiary)`), which changes with the theme, and not a fixed tone of a palette.
- You can override them at app level (e.g. in `apps/<app>/src/styles/styles.scss` or a theme file) to match the brand colors.

```css
:root {
  --focus-ring-color: rgb(191, 37, 186);
  --focus-ring-width: 2px;
}
```

#### Which elements get the focus ring

- Native interactive elements, e.g. `a:focus-visible`, `button:focus-visible`.
- Angular CDK focus classes: `.cdk-keyboard-focused`, and `.cdk-program-focused` when the app moved the focus after a key.
- Not a container that takes the focus with `tabindex="-1"`, such as the main content after a navigation or a dialog: the ring is hidden while it has the focus.
- Angular Material buttons: `.mat-mdc-button:focus-visible` (and variants).
- Custom elements that opt-in with the class `.make-it-focusable:focus-visible`.
- A card with `.make-it-focusable-within` that holds a visually hidden radio button: the card draws
  the ring while the radio has keyboard focus. Use it instead of giving the card a `tabindex` and a
  role: the native radio already has them, with arrow keys.

#### How to make an element focusable

- Prefer semantic elements first:

```html
<button type="button">Action</button>
<a href="/path">Go</a>
```

- If you must use a non-interactive element (e.g. `div`, `span`, `mat-card`), you must:
  - Make it focusable with `tabindex="0"`.
  - Give it an appropriate `role`.
  - Provide keyboard interaction (at least Enter/Space) in addition to click.
  - Optionally add `.make-it-focusable` to ensure it participates in the global focus styling.

```html
<div
  class="make-it-focusable"
  tabindex="0"
  role="button"
  (click)="onAction()"
  (keydown.enter)="onAction()"
  (keydown.space)="onAction()"
>
  Action
</div>
```

#### Tabindex guidelines

- To intentionally remove an element from the tab order, use `tabindex="-1"`.
- To make an element focusable, use `tabindex="0"`.
- Do not use positive `tabindex` values.

### Colors

- Make sure to use contrast ratios of at least 4.5:1 for regular text and background colors and 3:1 for large text.

### Skip Link

- Use `skip-link` to navigate to the main content.
- Use the available [`skip-link-util`](../libs/shared/util/skip-link/README.md) component.

```html
<plastik-skip-link></plastik-skip-link>
```

### Angular Material / CDK

- Please review Accessibility guides for each component at the end of the Overview tab: [Angular Material Components](https://material.angular.io/components/categories).
- Please review `A11y` guidelines from [CDK documentation](https://material.angular.io/cdk/a11y/overview).
- Use [`LiveAnnouncer`](https://material.angular.io/cdk/a11y/overview) to announce messages for screen-reader users using `aria-live` region. Specially to inform of the state of API requests.

## Testing tools

### Lighthouse

Using [lighthouse plugin](https://developer.chrome.com/docs/lighthouse), passes the automatic accessibility test with a value of 100.

![lighthouse](img/lighthouse.png)

Other tools:

- [WAVE](https://wave.webaim.org/extension/)
- [axe DevTools](https://www.deque.com/axe/)
- [Accessibility Insights](https://accessibilityinsights.io/)
- [Firefox Accessibility Inspector](https://firefox-source-docs.mozilla.org/devtools-user/accessibility_inspector/)
- [NoCoffee – Vision Simulator for Chrome](https://accessgarage.wordpress.com/2013/02/09/458/)

### Angular ESLint

Some lint patterns are used to review accessibility.

See [@angular-eslint/schematics](https://github.com/angular-eslint/angular-eslint#readme) for further information.

```js
// Root eslint.config.mjs, abridged: every *.html file gets the template presets, then the
// accessibility rules below (and more template rules; the file has the full list).
...scoped([...angular.configs.templateRecommended, ...angular.configs.templateAccessibility], ['**/*.html']),
{
  files: ['**/*.html'],
  rules: {
    '@angular-eslint/template/no-positive-tabindex': 'error',
    '@angular-eslint/template/alt-text': 'error',
    '@angular-eslint/template/click-events-have-key-events': 'error',
    '@angular-eslint/template/elements-content': 'error',
    '@angular-eslint/template/interactive-supports-focus': 'error',
    '@angular-eslint/template/label-has-associated-control': 'error',
    '@angular-eslint/template/mouse-events-have-key-events': 'error',
    '@angular-eslint/template/no-autofocus': 'error',
    '@angular-eslint/template/role-has-required-aria': 'error',
    '@angular-eslint/template/table-scope': 'error',
    '@angular-eslint/template/valid-aria': 'error',
    '@angular-eslint/template/no-distracting-elements': 'error',
  },
},
```

### Pa11y CI Accessibility Test Runner

We use [pa11cy-ci](https://github.com/pa11y/pa11y-ci) accessibility test runner.

It runs against the different app pages, so each app should have a configuration file named `.pa11yci.json`:

```json
{
  "defaults": {
    "timeout": 5000
  },
  "urls": [
    "http://localhost:4200/page1",
    "http://localhost:4200/page2",
  ]
}
```

In `package.json` you must add a script to run the test runner:

```json
"my-app:http-server": "angular-http-server --path dist/apps/my-app --port 8080 --silent",
"my-app:a11y": "nx run my-app:build",
"my-app:a11y": "npm-run-all --parallel --race my-app:http-server my-app:a11y:run",
"my-app:a11y:run": "pa11y-ci --config ./apps/my-app/.pa11yci.json",
```

This script (`my-app:a11y`) can be used with `husky hooks` and `github actions CI`. You can see an example in the [git-flow](./git-flow.md#pull-request-github-actions) section.

### Playwright and axe (eco apps)

Pa11y loads a URL and audits what is there.
For eco-store that is little: without products the product page never leaves its loading screen, the cart pages redirect with an empty cart, and nothing is signed in.
`apps/eco-a11y-e2e` (META-40) audits each screen in the state a user sees it instead.
The audit itself is `libs/shared/util/a11y-audit`, which the suite of the tracker runs too (below); the screens, the data and the known violations are the suite's:

- **Screens.** eco-store: the catalogue, the catalogue sorted 75 a page, a product page, the cart summary with two products, the delivery step after signing in,
  the sign-in and password recovery screens, the two ends of a password reset (the password changed, a link that no longer works),
  the personal details form, and the catalogue with the PWA install sheet open.
  eco-admin: the sign-in screen, its code step (the code sent, a wrong code), the first screen after signing in, the two ends of a password reset,
  the member allowlist (the list, the menu of a row, and the add dialog with an address already on the list),
  and Sol·licituds (META-43): both trays, pending and resolved; the detail of each kind of request; the dismiss dialog and the discard confirm;
  the reply dialog to a message, as the acknowledgment of a deletion with its calendar open and as a new date; the alert of a reply that was not sent;
  and the snackbar that offers to undo. Its keyboard is checked too: each dialog gives the focus back, Escape closes it, Control+Z undoes,
  and the countdown waits while the snackbar has the focus.
  Each one at 320 px light, 320 px dark and 1280 px.
- **Data.** The production builds talk to the hosted PocketBase; the suite answers every request to it from `src/support/records.ts`
  (a tenant open every day, one category, two products, a member, an administrator, an allowlist with one address in each state,
  requests of every kind, pending and resolved, dated from the day of the run, and an order in flight)
  and aborts anything else outside the two apps, which serve their own fonts.
  Sign-in accepts any password and returns an unsigned token, which the PocketBase SDK takes as a session;
  as the `users` collection rules, an administrator is first asked for the code of the email, and only `LOGIN_CODE` is accepted.
  A new password is taken with `RESET_LINK` as the link's token and refused with any other.
  An answer a screen is there to show (a wrong code, a dead link) is logged as `refused`, apart from the 4xx of a request the records do not cover.
  No PocketBase runs, local or remote.
- **Checks.** axe with every WCAG 2.2 AA rule (`wcag2a` to `wcag22aa`), after the loading overlay of eco-store leaves the page and Material Symbols loads.
  The overlay fades out over content that is already visible, and axe would read its text half transparent.
  Until the font loads an icon is the word of its ligature, and axe reads it as the button's text.
  Then the icons: a font icon whose line is taller than its box fails, since `mat-icon` hides the overflow and draws it low and cut
  (an icon without the class of its font set, where `MAT_ICON_DEFAULT_OPTIONS` is not provided: 0.7d).
  Then, in the light projects, 2.4.11: 40 presses of Tab, failing when a focused element is wholly covered by fixed or sticky content it is not part of;
  each press waits for the page to stop scrolling, as eco-store scrolls smoothly.
  A state that a key press would end (an open menu, which closes on Tab) gets the audit without that walk (`auditInPlace`).
  Both wait first for the running animations to end: axe reads a dialog that is fading in as a contrast failure.
  Sol·licituds also fails on anything past the sides of the window (1.4.10), and on a press area under 44 px of the button that discards a message
  (the panel's own rule, over the 24 px of 2.5.8).
  The sign-in screens check 3.3.8 (`autocomplete` tokens, paste allowed), and so does the code step (`one-time-code`, the numeric keyboard, paste allowed),
  which also checks that its waiting text reads like the text over the field: axe measures no contrast on a control that is off.
  The personal details form checks 1.3.5, and the delivery step 3.3.7 (home delivery offers the saved address).
- **Controls a screen reader user cannot tell apart** (META-66, `controls-alike.ts` of the library), on every screen of the audit, as axe has no rule for them.
  `repeated-name` fails on two buttons, or two links to different places, with the same role and accessible name, each in its own item of a repeated set:
  the two children of their nearest common ancestor that hold them share a tag name (rows of a table, items of a list, cards of one `@for`).
  A «Tanca» in the header and another in the footer pass; so do two links to the same place.
  `toggle-without-state` fails on a button with no `aria-expanded` that has `aria-controls` or draws a disclosure chevron
  (`expand_more`, `keyboard_arrow_down`, `unfold_more` and their pairs); a button with `aria-haspopup`, `aria-pressed` or `aria-selected` is left out.
  Both read the accessibility tree, not the screen: a card below the fold counts.
  Neither sees a name that differs only in words that do not identify the item, nor a toggle drawn without a chevron or `aria-controls`.
  Two `div`s that are no set, each with its own «Cancel», fail as well: such a case goes to the known violations.
  No screen of the suite draws an expandable table, so `controls-alike.spec.ts` proves the check
  on the rows of A11Y-012 (#1688) as they were and as they are.
- **The color of a state.** `status-binding.spec.ts` reads from each application's stylesheets the variants its status binding binds
  (`libs/eco/styles`, «Showing a state») and paints each one twice: on its own fill, and as text alone (`--status-ink`) on each surface role
  from `surface` to `surface-container-high`. It fails under 4.5:1 (1.4.3), on a fill or a text that is not opaque, on a variant with nothing bound,
  and when a type a component accepts is missing from the page; it runs with and without `prefers-contrast: more`.
  Each sample holds an icon, which must take the color of the text while the icons around the samples are given another.
  A chip, a banner, a notification and an option of a list paint with those colors, so the state colors are checked in light and in dark
  whether or not a screen of the suite shows them.
- **Known violations.** A failure found before its fix is listed as a `KnownViolation` in `src/support/known-violations.ts`, never in a spec:
  one rule (an axe rule, or `repeated-name` or `toggle-without-state`), the nodes it hits, the criterion and the task.
  An edit to that file, or to the audit, asks for confirmation (lane 3 of `tools/risk-lanes.json`, META-48).
  It passes and shows in the report as `known violation`; once fixed, the report says `known violation not found`, and the entry goes.
  A whole rule is never switched off.
- **Running it.** `yarn eco-a11y:e2e` builds both apps (`dependsOn: ["^build"]`), serves them on 4300 (as `el-llevat.localhost`, the tenant's host) and 4304,
  and runs in the system Chrome (`channel: 'chrome'`), with no browser download.
  It takes about two minutes on four cores; Playwright's default of two workers was faster there than four.
  An assertion waits up to 15 s, not Playwright's 5 s: every test loads its app from scratch, and on a saturated machine the first heading of the catalogue took up to 9 s.
  The HTML report, with each test's axe results, is in `dist/.playwright/apps/eco-a11y-e2e/playwright-report`.

The pre-push and the "Eco a11y suite" step of `ci.yml` on a pull request run it when Nx finds `eco-a11y-e2e` affected,
and `.github/workflows/eco-a11y.yml` after each CI run on `develop`. Both workflows keep the HTML report as an artifact when it fails.

### Playwright and axe (tracker)

`apps/tracker-a11y-e2e` (BAS-07) runs the same audit on plastikTracker. What is different from the suite of the eco apps:

- **Screens.** Signing in and recovering the password, with their validation errors and refusals; «Despeses», «Mes», «Etiquetes», «Paperera» and «Ajustos»;
  the screen that did not load; the sheet of a tag and the sheet of an expense; the question before emptying the bin.
  Each one at 320 px and 1280 px, in light and in dark, and a test checks that the dark projects paint a dark page.
- **Data.** `src/support/pocketbase.ts` answers `/api/` on any host, so the address of the backend can change without touching the suite.
  A request that no answer covers fails the test. The service worker is blocked, since its requests would pass by the answers.
- **Every screen** also fails on anything past the sides of the window (1.4.10, `expectNothingOffTheSides` of the library).
- **No known violations.** What the suite finds is fixed, so it has no list, and `yarn risk-lanes:test` fails if one appears.
- **Running it.** `yarn tracker-a11y:e2e` builds the app and serves it on 4306.
  The "Tracker a11y suite" step of `ci.yml` runs it on a pull request and on `develop` when Nx finds it affected; the pre-push does not.

### jest axe

We should also add unit testing for any UI type component using the [jest-axe](https://github.com/nickcolley/jest-axe#readme) library.

```typescript
import { axe } from 'jest-axe';
// other imports...

describe('MyComponent', () => {
  let component: MyComponent;
  let fixture: ComponentFixture<MyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MyComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(MyComponent);
    component = fixture.componentInstance;
  });

  it('should have no accessibility violations', async () => {
    expect.extend(toHaveNoViolations);
    const results = await axe(fixture.nativeElement);
    expect(results).toHaveNoViolations();
  });
});
```

## Useful links

- [https://www.w3.org/WAI/tips/](https://www.w3.org/WAI/tips/)
- [https://www.w3.org/WAI/tutorials/](https://www.w3.org/WAI/tutorials/)
- [lighthouse for chrome](https://chrome.google.com/webstore/detail/lighthouse/blipmdconlkpinefehnmjammfjpmpbjk/related?hl=es)
- [@angular-eslint/schematics](https://github.com/angular-eslint/angular-eslint#readme)
- [Build more accessible apps in Angular](https://www.youtube.com/watch?v=Gm_bD1abFXI)
- [Angular a11y: 11 tips on how to make your apps more accessible](https://indepth.dev/posts/1152/angular-a11y-11-tips-on-how-to-make-your-apps-more-accessible)
- [Accessibility in Angular](https://angular.io/guide/accessibility)
- [Angular ESLint Rules for Accessibility Series' Articles](https://dev.to/sandikbarr/series/20450)
- [Learnings from Accessibility Workshop from Enterprise NG 2020](https://dev.to/alfredoperez/learnings-from-accessibility-workshop-from-enterprise-ng-2020-2k57)
- [Angular, Accessibility, and You](https://dev.to/mattnmoore/angular-accessibility-and-you-12g9)
- [Pa11y CI](https://github.com/pa11y/pa11y-ci)
- [Test for accessibility and help millions of people by Tim Deschryver](https://timdeschryver.dev/blog/test-for-accessibility-and-help-millions-of-people#pa11y)
- [jest-axe](https://github.com/nickcolley/jest-axe#readme)
