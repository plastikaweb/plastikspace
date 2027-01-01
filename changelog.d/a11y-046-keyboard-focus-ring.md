## [2027-01-01] - The focus ring shows where the app moves the focus after a key (A11Y-046)

### Fixed

- **Who uses the keyboard sees where the focus went when the app moves it**: in the tracker, eco-store and eco-admin the focus ring went out every time, for instance after recovering an expense from the bin or revoking an invitation. It still does not show after a click or a touch (A11Y-046, [#123kjkdurgn](https://app.clickup.com/t/123kjkdurgn))
- **The focus ring shows inside menus and dialogs**: in eco-store and eco-admin it stayed under them, so moving through their options or buttons with the keyboard showed nothing (A11Y-046, [#123kjkdurgn](https://app.clickup.com/t/123kjkdurgn))
- **The focus ring of eco-store can be seen on a wide screen and in dark**: the background pattern was painted on the same element and left it at 5% opacity, and its color in dark had a contrast of 1.8:1 (A11Y-046, [#123kjkdurgn](https://app.clickup.com/t/123kjkdurgn))
- **Opening a screen with the keyboard no longer makes the ring grow to the edges of the window** before it goes out (A11Y-046, [#123kjkdurgn](https://app.clickup.com/t/123kjkdurgn))
