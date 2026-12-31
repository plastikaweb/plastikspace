# @plastik/shared/notification/ui/mat-snackbar

![Nx](https://img.shields.io/badge/nx-143055?style=for-the-badge&logo=nx&logoColor=white)
![Angular Material](https://img.shields.io/badge/angular_material-%233f51b5?style=for-the-badge&logo=angular&logoColor=white)

- [@plastik/shared/notification/ui/mat-snackbar](#plastiksharednotificationuimat-snackbar)
  - [Description](#description)
  - [HTML elements](#html-elements)
  - [Inputs](#inputs)
  - [Outputs](#outputs)
  - [How to use](#how-to-use)
    - [1. Add it to your feature component](#1-add-it-to-your-feature-component)
    - [2. Snackbar configuration (optional)](#2-snackbar-configuration-optional)
  - [Undoing something](#undoing-something)
  - [Running unit tests](#running-unit-tests)
  - [Resources](#resources)

## Description

A visual notification using **Material Snackbar** to warn users about different important information in some state change.

![shared-notification-ui-mat-snackbar](shared-notification-ui-mat-snackbar.png)

It has by default 4 different states, the values of `NotificationType` (`@plastik/shared/notification/entities`):

- `error`: Important information that blocks the user flow and/or needs to take some action.
- `warning`: Information with no blocking state.
- `success`: Information about any action or state change that succeeds.
- `info`: Other relevant not blocking information that we want to share with the user and doesn't need any further action.

## HTML elements

It exposes the `NotificationUiMatSnackbarDirective` to use.

`[plastikSnackbar]`

## Inputs

| Name                         | Type                              | Description                                   | Default |
| :--------------------------- | :-------------------------------- | :-------------------------------------------- | :------ |
| `plastikSnackbar` (`config`) | `MatSnackBarConfig<Notification>` | The configuration to styling the notification |         |

## Outputs

| Name          | Type                 | Description                             |
| :------------ | :------------------- | :-------------------------------------- |
| `sendDismiss` | `EventEmitter<void>` | Emitted when the snackBar is dismissed. |

## How to use

### 1. Add it to your feature component

```html
<!-- feature.component.html -->

<div [plastikSnackbar]="snackBarConfiguration" (sendDismiss)="onNotificationDismiss()"></div>
```

```typescript
// feature.component.ts
import { Notification } from '@plastik/shared/notification/entities';

@Component({
  selector: 'plastik-feature',
  imports: [NotificationUiMatSnackbarDirective],
})
export class CoreCmsLayoutFeatureComponent {
  snackBarConfiguration: Notification = {
    type: 'info',
    message: 'Test',
    action: 'close',
  };

  onNotificationDismiss() {
    // dispatch any action when snackBar is dismissed
    console.log('RESET');
  }
}
```

### 2. Snackbar configuration (optional)

If you want to adjust some of the snackbar material component properties, use the [`MAT_SNACK_BAR_DEFAULT_OPTIONS`](https://material.angular.io/components/snack-bar/api#MAT_SNACK_BAR_DEFAULT_OPTIONS) token.

```typescript
// apps/my-app/src/main.ts
import { MAT_SNACK_BAR_DEFAULT_OPTIONS } from '@angular/material/snack-bar';

bootstrapApplication(AppComponent, {
  providers: [
    {
      provide: MAT_SNACK_BAR_DEFAULT_OPTIONS,
      useValue: {
        verticalPosition: 'top',
        politeness: 'assertive',
      },
    },
  ],
});
```

## Undoing something

`UndoSnackBarComponent` says what was done and offers to undo it. It counts its own six seconds, stops while it has the pointer or the focus, and undoes on Control+Z or Command+Z.

```typescript
const snackBarRef = inject(MatSnackBar).openFromComponent(UndoSnackBarComponent, {
  politeness: 'polite',
});

snackBarRef.instance.messageKey.set('tags.notice.removed');
snackBarRef.instance.messageParams.set({ name: 'llibres' });
snackBarRef.onAction().subscribe(() => restore());
```

`actionKey` gives the button another text, for a notice that brings something back under another name.

The application needs `common.undo.action`, `common.undo.shortcut` and `common.undo.shortcutMac` in its language files.

## Running unit tests

Run `nx test shared-notification-ui-mat-snackbar` to execute the unit tests.

## Resources

- [MatSnackBar](https://material.angular.io/components/snack-bar)
