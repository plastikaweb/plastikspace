## [2026-12-29] - plastikTracker asks for a sign-in, and a forgotten password can be recovered (BAS-04)

### Added

- **Sign in, sign out and recover the password** against the PocketBase of the tracker, on the shared sign-in screen with the look of the approved design. Without a session every address leads to the sign-in, and back to where it was going (BAS-04, [#123kjkdufz9](https://app.clickup.com/t/123kjkdufz9))
- **`libs/tracker/auth`**, with a session store of its own that loads nothing from eco (BAS-04, [#123kjkdufz9](https://app.clickup.com/t/123kjkdufz9))
- **The recovery email in Catalan**, with a link to the screen that sets the new password (BAS-04, [#123kjkdufz9](https://app.clickup.com/t/123kjkdufz9))
- **`yarn tracker:pb:mail`**, a local inbox that prints the emails of the PocketBase of the tracker and their links (BAS-04, [#123kjkdufz9](https://app.clickup.com/t/123kjkdufz9))
- **The icons of the tracker**, in a font served by the app with only the ones in use (BAS-04, [#123kjkdufz9](https://app.clickup.com/t/123kjkdufz9))
- **The focus goes to the main region when the page changes**, so a screen reader follows it (BAS-04, [#123kjkdufz9](https://app.clickup.com/t/123kjkdufz9))
