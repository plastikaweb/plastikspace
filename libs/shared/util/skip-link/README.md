# skip-link-util

- [skip-link-util](#skip-link-util)
  - [Description](#description)
  - [Features](#features)
  - [Usage](#usage)
    - [1. Add the component to your application layout](#1-add-the-component-to-your-application-layout)
    - [2. Ensure your main content has the ID 'mainContent'](#2-ensure-your-main-content-has-the-id-maincontent)
    - [3. Define its two translation keys](#3-define-its-two-translation-keys)
  - [Keyboard focus](#keyboard-focus)
  - [Implementation Details](#implementation-details)
  - [Running unit tests](#running-unit-tests)

## Description

What the root component of an app needs for keyboard users: a link to skip to the main content, and `trackKeyboardFocus()`, which turns on the focus ring.

## Features

- Improves accessibility by allowing keyboard users to bypass navigation menus
- Visually hidden until focused, following best accessibility practices
- Uses Angular CDK LiveAnnouncer for screen reader announcements
- Automatically scrolls to and focuses the main content area
- Simple implementation with minimal configuration

## Usage

### 1. Add the component to your application layout

```html
<plastik-skip-link></plastik-skip-link>
```

### 2. Ensure your main content has the ID 'mainContent'

```html
<main id="mainContent" tabindex="-1">
  <!-- Your main content here -->
</main>
```

### 3. Define its two translation keys

The component uses `@ngx-translate/core`, so every app that hosts it provides a `TranslateService` and defines in each of its language files:

| Key                                 | Used as                                       |
| ----------------------------------- | --------------------------------------------- |
| `common.a11y.skipToContent`         | The text of the button                        |
| `common.a11y.skipToContentAnnounce` | What a screen reader announces after the jump |

## Keyboard focus

Call `trackKeyboardFocus()` in the constructor of the root component of every app that uses the `core_a11y` styles.
It sets the class `is-keyboard-active` on the body while the focus comes from the keyboard, or from the app when the last thing used was the keyboard. Those styles draw the focus ring only then.

```ts
export class AppComponent {
  constructor() {
    trackKeyboardFocus();
  }
}
```

## Implementation Details

- The skip link is visually hidden using the `sr-only` class but becomes visible when focused.
- When activated, it navigates to the URL fragment `#mainContent`.
- After navigation, it focuses the main content element and scrolls it into view.
- Announces the navigation action to screen readers.

## Running unit tests

Run `nx test skip-link-util` to execute the unit tests.
