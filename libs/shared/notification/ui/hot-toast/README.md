# @plastik/shared/notification/ui/hot-toast

![Nx](https://img.shields.io/badge/nx-143055?style=for-the-badge&logo=nx&logoColor=white)
![Angular](https://img.shields.io/badge/angular-%23DD0031.svg?style=for-the-badge&logo=angular&logoColor=white)

- [@plastik/shared/notification/ui/hot-toast](#plastiksharednotificationuihot-toast)
  - [Description](#description)
  - [Features](#features)
  - [How to use](#how-to-use)
  - [Styles](#styles)
  - [Running unit tests](#running-unit-tests)

## Description

A notification UI library built on top of `@ngxpert/hot-toast`, providing a modern, signal-based interface for displaying toast notifications in Angular applications.

## Features

- **Signal-based Inputs**: Uses Angular's modern `input()` and `computed()` APIs.
- **Customizable**: Supports custom templates and images for notifications.
- **Global Configuration Integration**: Merges local notification data with global type and position configurations via DI tokens.
- **Accessible & Responsive**: Inherits the robustness of `hot-toast` with custom styling.

## How to use

Include the component in your layout or app root and pass a notification signal.

```typescript
import { SharedNotificationUiHotToastComponent } from '@plastik/shared/notification/ui/hot-toast';

@Component({
  selector: 'app-root',
  imports: [SharedNotificationUiHotToastComponent],
  template: ` <plastik-shared-notification-ui-hot-toast [notification]="notification()" /> `,
})
export class AppComponent {
  notification = inject(NotificationStore).configuration;
}
```

## Styles

The library ships a stylesheet for the toasts, the partial `_notification-ui-hot-toast.scss`. An application adds `libs/shared/notification/ui/hot-toast/src`
to the `includePaths` of its build (`stylePreprocessorOptions`) and loads the partial from its global stylesheet with `@use 'notification-ui-hot-toast';`,
after the library's own `@use '@ngxpert/hot-toast/src/styles/styles.scss';`, as eco-store and eco-admin do.

The stylesheet chooses no color for a type. The service puts the notification's type on the bar as `data-status`, and the bar takes the fill and the text
that the status binding gives that variant; the icon, the line that counts the time down and the mark of the close button take the text color.
The mark relies on two custom properties and one class of the library (`--hot-toast-close-btn-background-image`,
`--hot-toast-close-btn-opacity`, `.hot-toast-close-btn`): the accessibility suite (`status-binding.spec.ts`) fails if an upgrade renames one.
The application's token source holds the binding (eco: `libs/eco/styles`, «Showing a state»); without one the bar keeps Material's surface.

## Running unit tests

Run `nx test shared-notification-ui-hot-toast` to execute the unit tests via [Vitest](https://vitest.dev).
