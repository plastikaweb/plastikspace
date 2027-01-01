# @plastik/eco-admin/auth/login

![Nx](https://img.shields.io/badge/nx-143055?style=for-the-badge&logo=nx&logoColor=white)
![Angular](https://img.shields.io/badge/angular-%23DD0031.svg?style=for-the-badge&logo=angular&logoColor=white)
![PocketBase](https://img.shields.io/badge/PocketBase-%23b8dbe4.svg?style=for-the-badge&logo=PocketBase&logoColor=black)

- [@plastik/eco-admin/auth/login](#plastikeco-adminauthlogin)
  - [Structure](#structure)
  - [The route](#the-route)
  - [The screen](#the-screen)
  - [Outcomes](#outcomes)
  - [The code step](#the-code-step)
  - [Facade](#facade)
  - [Accessibility](#accessibility)
  - [What the mock has and this screen has not](#what-the-mock-has-and-this-screen-has-not)
  - [Translation keys](#translation-keys)
  - [Running unit tests](#running-unit-tests)

The login screen of **eco-admin**, for administrators only: address and password, then the code PocketBase emails to an administrator
(AP-0 0.7, rebuilt in 0.7b; the code step is part 3, design Round 42).
Project `eco-admin-auth-login`, tags `scope:eco-admin` + `type:feature`.

## Structure

The library is built like the storefront's login (`@plastik/eco-store/auth/login`), part for part:

| Part      | File                                       | What it does                                                                                      |
| --------- | ------------------------------------------ | ------------------------------------------------------------------------------------------------- |
| Route     | `eco-admin-auth-login.routes.ts`           | Title, guard, and the providers of the screen: the facade, the form and the Formly types.         |
| Component | `eco-admin-auth-login.component.{ts,html}` | A thin view over the shared auth screen. It injects the facade and holds no state.                |
| Facade    | `eco-admin-auth-login-facade.service.ts`   | `AuthFormFacade<LoginData>`: opens the session in two steps, says how each ended, navigates home. |

The library exports `EcoAdminAuthLoginComponent` and `ecoAdminAuthLoginRoutes`. The facade is reached through the route only.

## The route

The application mounts the route table and nothing else:

```ts
{
  path: 'accedir',
  loadChildren: () => import('@plastik/eco-admin/auth/login').then(m => m.ecoAdminAuthLoginRoutes),
}
```

`ecoAdminAuthLoginRoutes` is one route that carries:

- `title: 'auth.login.title'` and `canActivate: [ecoAdminAnonymousGuard]`: an administrator with a session never sees the screen.
- `EcoAdminAuthLoginFacadeService`, and `{ provide: AUTH_FORM_FACADE, useExisting: EcoAdminAuthLoginFacadeService }`: the screen asks for the facade by its class,
  for the code step, which `AuthFormFacade` does not have, and the shared auth screen finds the same instance under the token.
- `{ provide: FORM_TOKEN, useFactory: loginFormConfig }`: the login form every app shares (`@plastik/auth/config/util`), with **no option of its own**.
  Fields, labels, icons, validation and the longest password (25 characters, eco-store BUG-016) are the storefront's.
- `providePlainInputFormly()`, `providePasswordWithVisibilityFormly()` and `provideFormlyAddons()`, so Formly and the field types travel in the chunk of this route and not in the main bundle.
  Loading the component alone leaves the fields without their types.

## The screen

`EcoAdminAuthLoginComponent` (`eco-admin-auth-login`) projects two things into `plastik-auth-feature` (`@plastik/auth/feature`):

- `[title]`: the heading of the step, `auth.login.title` or `auth.login.code.title`.
- `[content]`: on the first step, `plastik-shared-form-feature` over the fields and the submit of the facade's form, with the link to `/recuperar-contrasenya` in its `.extra-links` slot.
  On the second, [the code step](#the-code-step).
- No register block under the form (Carlos, 2026-11-20). The panel has no public sign-up: «Vista Login» says so since its freeze (AUTH-01, «sense registre
  públic aquí — les altes van per PRV-06»), and the administrator role is granted by the cooperative, never requested on this screen.

Everything around them — the mark, the name «Eco Admin», the line under it, the Material card, the notice over the form and the theme control — is drawn by the shared screen
from what `provideEcoAdminAuthScreen()` (`apps/eco-admin/src/app/auth-screen.provider.ts`) says once for the whole application under `AUTH_SCREEN_DEFAULTS`.
The fill and the hairline edge of the card come from the partial both eco applications load (`eco_auth_card`, `libs/eco/styles`);
the panel names its fill in `--eco-auth-card-background` (`apps/eco-admin/src/styles/_base.scss`).
The login screen of eco-admin is the same for every cooperative: it shows the mark of the panel, never a tenant's.

Every control is an Angular Material component drawn by Formly. The screen has no stylesheet: how a field looks is said by the shared form configuration and by the
eco field style (`eco_form_field`, in `libs/eco/styles`), which the application loads from its global stylesheet.

## Outcomes

The facade asks `pocketBaseUserProfileStore.login()` with `allowedRoles` set to the two administrator roles and `notifyOnFailure: false`:
how an attempt ended is said inside the card, never in a toast.

| Store outcome    | What the screen shows                                                                                                 |
| ---------------- | --------------------------------------------------------------------------------------------------------------------- |
| `authenticated`  | The success notice (`global` or `tenant`), an announcement, and the navigation.                                       |
| `failed`         | `auth.login.error.wrong`. The same text whether or not the address exists.                                            |
| `role-rejected`  | `auth.login.error.member`, as a warning: the account belongs to a storefront member.                                  |
| `mfa-required`   | The first code is asked for, and the card moves to [the code step](#the-code-step) once PocketBase takes the request. |
| _(store throws)_ | `auth.login.error.wrong`.                                                                                             |
| _(invalid form)_ | No request and no notice: the submit shows the message of each field and moves the focus to the first invalid one.    |

After a login the facade navigates to `resolveReturnUrl(returnUrl, ecoAdminHomeFor(role), ECO_ADMIN_LOGIN_URL)`, reading `returnUrl` from the query parameters of the route,
so a value that is not a path of this application is ignored.

The notice goes away as soon as a field is edited (`pendingChangesEvent` of the shared form), and when the screen is left.
It also goes away while the next attempt runs and comes back with its answer, which is what shakes the card again (`eco-shake-on-error`, `libs/eco/styles`).

## The code step

PocketBase asks both administrator roles for a second factor since B-34 (`otp` and `mfa` on in `users`, `mfa.rule` = `role != 'PARTNER'`): a code of 8 digits it emails,
which lasts 3 minutes. The step is drawn as design Round 42 froze it (`apps/eco-admin/DESIGN-REVIEWS.md`), on the same card and the same route: after a right password
the fields give way to the code field and the focus goes to it. Nothing navigates.

From top to bottom: the heading `auth.login.code.title`; the notice of the shared screen; a text that says where the code went and how long it lasts, which describes the field too
(`aria-describedby`); the field; the button that asks for another code; the submit, `auth.login.code.submit`; and the way back to the first step.

- **The field** is the one of `loginCodeFormConfig()` (`@plastik/auth/config/util`): one `mat-form-field` with `autocomplete="one-time-code"` and `inputmode="numeric"`.
  It keeps the digits of what is typed or pasted, 8 at most, and has no `maxlength`, so pasting the whole line of the email leaves the code.
  The submit never carries `disabled`: pressed on an empty or short code it asks nobody, says so under the field (`common.form.error.required`, `auth.login.code.error.length`) and takes the focus to it.
- **The first code** is asked for as soon as `login()` resolves `mfa-required`. Until PocketBase takes that request the card stays on the fields, dimmed, as while the form is sent.
  If the request fails, the card stays there with `auth.login.error.codeNotSent` and the pending login is dropped: the submit tries again from the password.
- **Another code** can be asked for 30 seconds after the last one (`ECO_ADMIN_LOGIN_CODE_RESEND_WAIT`). Until then the button is off with `aria-disabled` (Material's `disabledInteractive`),
  so it keeps the focus and stays in the tab order, and its text counts the seconds down. That text is information, so it takes the color of the text over the field
  (`on-surface-variant`) in place of the dimmed one Material gives a disabled button, with no hover layer and the default cursor, as the mock draws it.
  While the request runs the card is dimmed and the text over the field says `auth.login.code.sending`.
  A request PocketBase takes shows the notice `auth.login.code.resent` in the `info` tone, empties the field, gives it the focus and starts the wait again: the code it held no longer works from this screen.
  A request that fails shows `auth.login.error.codeNotSent`, keeps the field and lets another one be asked for at once; the last code still works until it expires.
- **An email that never leaves** has no state: PocketBase answers before it sends the email, so the screen says a code was sent. The way out is another code once the wait is over.
- **The way back** (`auth.login.code.backToLogin`) drops the pending login and shows the first step with the address kept, no password and the focus on the address.

| Outcome of `verifyLoginCode()` | What the screen shows                                                                                                   |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| `authenticated`                | The success notice, an announcement, and the navigation. The wait stops and no other code can be asked for meanwhile.   |
| `invalid-code`                 | `auth.login.error.codeWrong`: wrong, expired or already used, which PocketBase does not tell apart. The code stays.     |
| `too-many-attempts`            | `auth.login.error.tooManyAttempts`, as a warning. The field and the submit stay on: the block ends by itself.           |
| `failed`, or the store throws  | `auth.login.error.codeUnchecked`. The code stays.                                                                       |
| `challenge-expired`            | The first step, with the address, no password and `auth.login.error.expired` as a warning, which takes the focus.       |
| `role-rejected`                | The first step, with `auth.login.error.member`. No account gets here today: only administrators are asked for the code. |

The texts of a failure follow the shared screen: the notice is an alert, takes the focus and shakes the card. A notice goes away as soon as the field is edited.

In local development the emails go to Mailtrap's sandbox (`apps/eco-pocketbase/MAILTRAP.md`), which refuses a second email within a few seconds of the last one;
PocketBase then deletes that code without telling the screen. The 30 seconds of the wait keep the screen clear of it.

## Facade

`EcoAdminAuthLoginFacadeService` implements `AuthFormFacade<LoginData>` (`@plastik/auth/entities`), and adds the code step to it.

- `formConfig`: the form the route provides under `FORM_TOKEN`. `codeFormConfig`: the form of the code step, whose field is described by the text of `ECO_ADMIN_LOGIN_CODE_INTRO_ID`.
- `step()`: `'credentials'` or `'code'`.
- `isLoading()`: whether a request is running. `isSendingCode()`: whether that request asks for another code.
- `error()`: one of `ECO_ADMIN_LOGIN_ERRORS` (`wrong`, `member`, `codeNotSent`, `codeWrong`, `codeUnchecked`, `tooManyAttempts`, `expired`) or `null`.
  `wrong` is the one every login screen shares (`AUTH_LOGIN_ERRORS`). `member`, `tooManyAttempts` and `expired` are warnings: nothing the user typed is wrong.
- `success()`: one of `ECO_ADMIN_LOGIN_SUCCESSES` (`global`, `tenant`), set only between the login and the end of the navigation; or, in the code step, `ECO_ADMIN_LOGIN_NOTICES.codeResent`; or `null`.
- `email()`: the address the code was sent to, as it was typed. `credentials()`: what the first step opens with after the code step (the address, no password), `null` otherwise.
  `shouldFocusEmail()`: whether the first step takes the focus to its address field, which it does after the way back and not after a pending login that ran out.
- `resendWait()`: the seconds left before another code can be asked for. `canResendCode()`: whether one can. `codeResets()`: how many new codes were sent, each of which empties the field.
- `onSubmit(credentials)`: never rejects. It ignores an attempt made while another one runs or after a session was opened.
  The address is trimmed; the password is sent as typed.
- `verifyCode({ code })`, `resendCode()` and `backToCredentials()`: the three actions of the code step. None rejects, and each ignores a call made outside the step or while a request runs.
- `clearError()`: hides the error and the notice of a new code, unless a request is running.
- `reset()`: forgets the visit. It drops a pending login, stops the wait and goes back to an empty first step.

A session whose role is not an administrator's is closed again, even if the store reported it as authenticated.
The route may keep one instance of the facade across visits, which is why the screen calls `reset()` when it is destroyed.

## Accessibility

- The notice is the shared alert (`role="alert"`). A failure also takes the focus, so the keyboard goes on from it.
- The success is announced through `LiveAnnouncer`: the navigation destroys the screen, and a live region inside it would be cut short.
- Each field is named once, by the `<mat-label>` of its form field; the messages under a field are `mat-error` (`common.form.error.*`), tied to it by Material.
  Every field keeps the room of one message line (`subscriptSizing: 'fixed'`), so the card does not grow when one shows.
- The password toggle is a 44×44 button whose name says what a press will do and on which field. It has no `aria-pressed`, which would contradict a name that changes.
- The icons that lead the fields and the ones inside the links are hidden from assistive technology.
- The shake is switched off under `prefers-reduced-motion: reduce`.
- The submit is the shared form's with `alwaysEnabled` (Carlos, 2026-11-20): it never carries `disabled`, so it stays in the tab order and a press on an invalid form
  says why where the user is looking. The submit of the code step follows the same rule.
- The code field is described by the text over it and by its own message line. The two buttons of the step are buttons, not links: they act and lead nowhere.
  The one that asks for another code is never taken out of the tab order: off, it says when it comes back on, in a text that reads at the contrast of the one over the field
  (axe measures no contrast on a control that is off; the accessibility suite compares the two colors).
- The focus follows the step: to the code field when the step opens and after a new code, to the address after the way back, and to the notice after a failure.

## What the mock has and this screen has not

Design redrew «10 Superadmin/Vista Login» on 2026-11-15 from captures of this screen (round «41B · com a l'app»). The mock now has two modes:

- **«Com a l'app»**, the default: this screen as it is — the shared `plastik-auth-feature` on a Material card, the label that rests inside the field and floats,
  the shared alert as the notice and the storefront's texts. Round 42 (2026-11-29) brought it back in line with the screen: the submit never disabled, no register block,
  and the code step.
- **«Proposta»**: what Design suggests and nobody has ruled on. None of it is built.

What the mock still draws and the screen does not:

- **«Proposta»**: a busy label with a spinner; no 8-character minimum
  on the login password; an invitation line as the foot of the card. Each one would change the shared form or the shared login configuration, so the storefront with it.
- «Va a la botiga →» in the member notice: neither `tenants` nor the admin environment knows the storefront's address.
- The notice for a producer account: no role in the schema stands behind it.
- «obre'l ara» in the success notice: `ECO_ADMIN_LOGIN_SUCCESSES` carries no link, and the navigation follows by itself.
- Small measures the mock read off a capture differently from what the screen measures (the weight of the name, the size of the leading icon and of the password toggle,
  the height of the links): they go back to Design, they are not defects of the screen.

- The tones of the notices and of the recovery boxes: Round 42 drew them with the translucent mix the shared alert had then. The screen paints them with the status binding
  (AP-0 0.6e), the §06 pairs of the `Eco Admin DS`; the mock follows in the next design round.
- The email address of the text over the code field in a box of its own, so that it wraps as one piece: the screen lets the whole text wrap anywhere it must.

The mock still calls the screen `eco-store-auth-container`, the name it had before it moved to `@plastik/auth/feature`, and says the column is 420px wide (it is 450px).

## Translation keys

In `apps/eco-admin/public/i18n/{ca,es}.json`:

- `auth.frame.subtitle`, read by `provideEcoAdminAuthScreen()`.
- `auth.login.{title,email,password,submit,recoverAccess}`.
- `auth.login.success.{title,redirectTenant,redirectGlobal}`.
- `auth.login.error.{wrong,member,codeNotSent,codeWrong,codeUnchecked,tooManyAttempts,expired}.{title,body}`.
- `auth.login.code.{title,sent,sending,label,submit,resend,resendWait,resent,backToLogin}` and `auth.login.code.error.length`, the message of a short code
  (one of the auth messages of `@plastik/shared/form/util`, which the route gets with `providePasswordWithVisibilityFormly()`). `sent` takes `{email}` and `resendWait` takes `{seconds}`.
- `common.form.{password,showPassword,hidePassword}` and `common.form.error.{required,email,minLength,maxLength}`, read by the shared field types.
- `common.theme.*`, read by the theme control.

The keys of the first step carry the same names and the same texts as the storefront's. They live in two copies: `yarn i18n:validate` compares the languages
of one app, and nothing compares the texts of the two apps. The storefront has no code step, and of its keys only `auth.login.code.error.length`, which a shared library reads;
its `auth.login.error.secondStep`, which this app no longer has, is what it tells an administrator who signs in there.

## Running unit tests

Run `nx test eco-admin-auth-login` to execute the unit tests.
