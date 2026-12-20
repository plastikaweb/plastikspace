# plastik-auth-config-util

## Table of Contents

- [plastik-auth-config-util](#plastik-auth-config-util)
  - [Table of Contents](#table-of-contents)
  - [Description](#description)
  - [Usage](#usage)
  - [Running unit tests](#running-unit-tests)

## Description

The **Shared Auth Config Util** library provides centralized Formly configurations for authentication-related forms across the application.
It ensures consistent form structures and validation rules for login, registration, and password recovery processes.

## Usage

This library exports four functions, each returning the Formly configuration of one authentication form. A route provides one under `FORM_TOKEN`:

- `loginFormConfig(options?)`: the login form.
- `loginCodeFormConfig(options?)`: the form of the second step of a login, the emailed code. A login screen that has that step holds it next to the first form.
- `requestPasswordFormConfig(options?)`: the "forgot password" form.
- `resetPasswordFormConfig(options?)`: the form that sets a new password.

```ts
{ provide: FORM_TOKEN, useFactory: loginFormConfig }
```

These configurations are designed to be used with `@plastik/shared/form` and integrate with shared validation and translation systems.

### One set of forms for every app

The four functions say which fields a form has, what they ask for and how they look:

| Form            | Fields                        | Rules                                                                                            |
| --------------- | ----------------------------- | ------------------------------------------------------------------------------------------------ |
| Login           | `email`, `password`           | Both required; a valid address; the password between 8 and 25 characters.                        |
| Login code      | `code`                        | Required; 8 digits (`LOGIN_CODE_LENGTH`, the `otp.length` of the PocketBase `users` collection). |
| Forgot password | `email`                       | Required; a valid address.                                                                       |
| Reset password  | `password`, `confirmPassword` | Both required, between 8 and 25 characters, and equal (`passwordMatch`, shown under the second). |

Every field says what it holds (`name`, and `autocomplete` set to `email`, `current-password`, `new-password` or `one-time-code`), so a browser, a password manager or a phone can fill it.

The code field keeps the digits of what is typed or pasted, 8 at most, and opens the numeric keyboard (`inputmode="numeric"`). It has no `maxlength`: the browser would cut a pasted text
before the field took the digits out of it, and pasting the whole line of the email must leave the code. A shorter code fails `loginCode`, whose message (`auth.login.code.error.length`)
is one of the auth messages of `@plastik/shared/form/util`.

The email field says `email`, not `username`. The HTML standard allows `username` on a `type="email"` input,
but the HTML_CodeSniffer rules behind Pa11y still reject it (WCAG 1.3.5), and Pa11y gates every eco-store push.

The look is the same wherever a form is drawn, and is written once, in `auth-form-fields.ts`, which the library does not export:

- The label rests inside the field and floats to its border once the field has the focus or a value (no `floatLabel`). The placeholder shows once it floats.
- No required asterisk is drawn.
- A field always keeps the room of one message line under it (`subscriptSizing: 'fixed'`), so a form does not grow when an error shows.
- Each field opens with an icon (`mail`, `key`, `pin`).
- Stacked fields are spaced by `FIELD_GROUP_CLASSES` (`flex flex-col gap-2`).

eco-store and eco-admin both take the first three forms **with no option**: their auth forms are the same. Only eco-admin has the code step:
PocketBase asks administrators alone for the code, and it names the text that describes the field (`describedBy`).

### Options

An app that needs a difference passes options and writes no form of its own. Options change how the fields look, never which fields there are or what they ask for:

| Function                    | Options                                                                      |
| --------------------------- | ---------------------------------------------------------------------------- |
| `loginFormConfig`           | `fieldGroupClassName`, `fieldProps`, `emailProps`, `passwordProps`           |
| `loginCodeFormConfig`       | `fieldProps`, `describedBy`                                                  |
| `requestPasswordFormConfig` | `fieldProps`                                                                 |
| `resetPasswordFormConfig`   | `fieldGroupClassName`, `fieldProps`, `passwordProps`, `confirmPasswordProps` |

```ts
{
  provide: FORM_TOKEN,
  useFactory: () => loginFormConfig({ fieldProps: { subscriptSizing: 'dynamic' } }),
}
```

`fieldProps` reaches every field of the form; the others one field each, laid over `fieldProps`, which is laid over the defaults.
Props are laid key by key, so a nested value such as `attributes` is replaced whole. A key set to `undefined` takes the default away.
In the reset form a longer `maxLength` belongs in `fieldProps`: the second field must take whatever the first one does.
`describedBy` is the id of a text of the screen, such as the one that says where the code was sent: the code field is then described by it, next to its own message line.

### What the route must bring

- The field types: `providePlainInputFormly()` for the address and for the code, `providePasswordWithVisibilityFormly()` for a password.
  The second also brings the auth messages, the one of a short code among them.
- The addons wrapper, `provideFormlyAddons()` of `@plastik/shared/form/util`, for the leading icons. Without it Formly drops them in silence.
- An icon font that holds `mail` and `key` (and `visibility`, `visibility_off` for the password toggle, and `pin` for the code step).

## Running unit tests

Run `nx test plastik-auth-config-util` to execute the unit tests via Vitest.
