# @plastik/auth/pocketbase/data-access

![Nx](https://img.shields.io/badge/nx-143055?style=for-the-badge&logo=nx&logoColor=white)
![Angular](https://img.shields.io/badge/angular-%23DD0031.svg?style=for-the-badge&logo=angular&logoColor=white)
![PocketBase](https://img.shields.io/badge/PocketBase-%23b8dbe4.svg?style=for-the-badge&logo=PocketBase&logoColor=black)

- [@plastik/auth/pocketbase/data-access](#plastikauthpocketbasedata-access)
  - [Services](#services)
  - [Store](#store)
    - [**`pocketBaseUserProfileStore`**](#pocketbaseuserprofilestore)
      - [State Signals](#state-signals)
      - [Methods](#methods)
    - [Login outcome and roles](#login-outcome-and-roles)
    - [Second factor (email code)](#second-factor-email-code)
  - [Recovery facades](#recovery-facades)
  - [Guards](#guards)
  - [Return address](#return-address)
  - [Running unit tests](#running-unit-tests)

This library provides the **PocketBase implementation** of the authentication logic. It implements the `AuthFacade` contract defined in [`@plastik/auth/entities`](../../entities/README.md).

**Key Features:**

- **Automatic Session Restoration**: Persists authentication across page reloads using PocketBase's built-in localStorage.
- **Type-Safe**: Full TypeScript support with `PocketBaseUser` entity.
- **DevTools Integration**: State changes tracked in Redux DevTools.

## Services

- **`PocketBaseAuthService`**: Implements `AuthFacade`. Lightweight wrapper around the PocketBase JS SDK for authentication operations.
  - `login`: Authenticates a user with email and password.
  - `requestOtp(email)`: Asks PocketBase to email a one-time code and returns the `otpId`. PocketBase answers with an id even for an unknown address.
  - `loginWithOtp(otpId, code, mfaId)`: Completes a pending login with the emailed code as the second factor.
  - `logout`: Clears the authentication state.
  - `register`: Registers a new user.
  - `requestPassword`: Sends a password reset email.
  - `requestEmailChange` / `confirmEmailChange`: PocketBase's verified email-change flow (PRV-02b).
  - `changePassword`: PATCHes `oldPassword`/`password`/`passwordConfirm` and silently re-authenticates
    with the new password — the change rotates the user's `tokenKey`, so without the re-auth the session would die (PRV-02c).
  - `authModel`: (getter) Gets the currently authenticated user.
  - `loggedIn`: (signal) Whether the SDK holds a valid session. It follows every change of the SDK auth store: login, logout, another tab.
  - `refreshLoggedIn()`: Reads the session again from the SDK, updates `loggedIn` and returns the answer.
    A token that expires by the clock raises no change event, so call it wherever the answer must be current.
  - `onSessionChange(listener)`: Calls the listener on every change of the SDK auth store and returns the function that stops it.
  - `closeExpiredSession()`: Logs out when the stored token has expired by the clock. The SDK keeps an expired token in the browser until the next request.
- **`closeSessionOnExpiry()`**: Closes the session when its token expires, while the app is open or when it opens. An app turns it on from an injection context, and today only the tracker does.
  Listen to `onSessionChange()` before calling it, because a session that is already expired closes at once. The screen has to react to the end of the session: this function does not navigate.

## Store

### **`pocketBaseUserProfileStore`**

An NgRx Signal Store for reactive authentication state management.

#### State Signals

- `user()` - `Signal<PocketBaseUser | null>`: Currently authenticated user.
- `isAuthenticated()` - `Signal<boolean>`: Authentication status.
- `userInitials()` - `Signal<string | undefined>`: Initials of the authenticated user (max 2 characters).
- `userFirstName()` - `Signal<string>`: First name of the authenticated user.
- `isLoading()` - `Signal<boolean>`: Loading state during operations.
- `isTenantAdmin()` - `Signal<boolean>`: The signed-in user has the `TENANT_ADMIN` role.
- `isGlobalAdmin()` - `Signal<boolean>`: The signed-in user has the `GLOBAL_ADMIN` role.
- `loginChallenge()` - `Signal<PocketBaseLoginChallenge | null>`: A login that passed the password check and waits for the emailed code (`{ email, mfaId, otpId }`); `null` otherwise.

#### Methods

- `login(credentials, options?)`: Authenticate with email/password. Resolves to a `PocketBaseLoginOutcome`; see [Login outcome and roles](#login-outcome-and-roles).
- `requestLoginCode()`: Email the one-time code for the pending login (first send and resend).
- `verifyLoginCode(code, options?)`: Complete the pending login with the code. Resolves to a `PocketBaseLoginCodeOutcome`.
- `cancelLoginChallenge()`: Drop the pending login.
- `logout()`: Clear authentication and reset state.
- `checkAuth()`: Check and restore session from localStorage (auto-called on init).
  It reads the SDK session afresh on every call, so a guard may call it on each navigation and see a login, a logout or an expired token.
- `getUserAddresses()`: Fetch all addresses for the current user.
- `createAddress(data)`: Create a new address with optimistic update.
- `updateAddress(id, data)`: Update an existing address with optimistic update.
- `deleteAddress(id)`: Delete an address by ID.
- `setDefaultAddress(id)`: Set an address as the default.
- `updateProfile(data)`: Update the user's name and phone.
- `updateAvatar(file)`: Upload a new profile avatar.
- `deleteAvatar()`: Remove the profile avatar.
- `requestPassword(data)`: Send a password reset email.
- `resetPassword(data)`: Confirm a password reset with token.
- `requestEmailChange(newEmail)`: Request PocketBase's verified email change; maps the 400 invalid-new-email response to its own toast.
- `confirmEmailChange(data)`: Confirm the email change with token + current password.
- `changePassword(data)`: In-session password change (`ChangePasswordData`); keeps the session alive via silent re-auth and maps the 400 wrong-old-password response to its own toast.

### Login outcome and roles

`login()` never throws. It resolves to one of:

| Outcome           | Meaning                                                                   | Store state                            | Toast              |
| ----------------- | ------------------------------------------------------------------------- | -------------------------------------- | ------------------ |
| `'authenticated'` | The session is open.                                                      | `user` set, `isAuthenticated` true     | none               |
| `'mfa-required'`  | The password is right and the collection demands a second factor.         | `loginChallenge` set, no session       | none               |
| `'role-rejected'` | The credentials are valid but the role is outside `options.allowedRoles`. | no session, the saved token is cleared | none               |
| `'failed'`        | Anything else: wrong credentials, network, server.                        | no session                             | `auth.error.login` |

An app that only admits some roles passes them on login, and the store rejects the others before `isAuthenticated` is ever true:

```typescript
const outcome = await profileStore.login(credentials, {
  allowedRoles: ['TENANT_ADMIN', 'GLOBAL_ADMIN'],
});
```

Without `allowedRoles` every role is accepted. The message for `'role-rejected'` belongs to the calling screen; the store shows none.

A screen that renders its own error for `'failed'` turns the toast off with `notifyOnFailure: false` (it defaults to `true`):

```typescript
const outcome = await profileStore.login(credentials, { notifyOnFailure: false });
```

### Second factor (email code)

The flow follows PocketBase's MFA protocol and only runs when the `users` collection has `otp` and `mfa` enabled; with both off, `login()` never resolves `'mfa-required'`.
The eco `users` collection has both on since B-34 (AP-0 0.7 part 3), with `mfa.rule` set to `role != 'PARTNER'`: the two administrator roles get the second step and no storefront member does.

1. `login()` resolves `'mfa-required'` and fills `loginChallenge`. No email is sent yet: an app with no screen to type the code must not trigger one.
2. `requestLoginCode()` emails the code. Call it again to resend. Each request PocketBase accepts replaces the `otpId`, so the previous code no longer works from that screen;
   a request that fails keeps the last `otpId`, and the previous code still works until it expires.
   PocketBase answers before the email goes out and deletes the code if the email then fails, and the caller is not told: `requestLoginCode()` still resolves `true`.
   Mailtrap's sandbox does that to a second email sent within a few seconds of the last one (seen on 2026-11-29: «550 Too many emails per second»).
3. `verifyLoginCode(code, options?)` checks it, with the same `allowedRoles` given to `login()`.
4. `cancelLoginChallenge()` goes back to the password form. `logout()` and a new `login()` also drop the pending login.

`verifyLoginCode()` resolves to one of:

| Outcome               | Meaning                                                                                                                  | Pending login |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------ | ------------- |
| `'authenticated'`     | The session is open.                                                                                                     | dropped       |
| `'role-rejected'`     | Right code, role outside `allowedRoles`. The saved token is cleared.                                                     | dropped       |
| `'invalid-code'`      | Wrong, expired or already used code. A wrong try does not burn the code.                                                 | kept          |
| `'too-many-attempts'` | PocketBase answered 429: five checks per user and per IP address every three minutes, right code included.               | kept          |
| `'challenge-expired'` | The pending login ran out (`mfa.duration`). PocketBase burns the code: start again.                                      | dropped       |
| `'failed'`            | No pending login, no code requested, no answer, or an answer that is neither a 400 nor a 429 (a 403 while `otp` is off). | kept          |

These outcomes were checked against a local PocketBase 0.36 with `otp` and `mfa` enabled (2026-11-11), and again with the rule of B-34 (2026-11-29).
The 429 of `'too-many-attempts'` is the limit of the check itself, which is always on. PocketBase's rate limiter, where an environment turns it on, answers 429 too (its default `*:auth` rule),
and the store reads both the same way.
A wrong code and an expired pending login are both a 400 with an empty body, so `'challenge-expired'` is read from the server message ("Invalid or expired MFA session.").
If that text changes it degrades to `'invalid-code'`.

## Recovery facades

The two steps of «I forgot my password» are the same in every app that signs in against PocketBase, so their facades live here.
Both implement `AuthFormFacade` (`@plastik/auth/entities`), take their form from the route under `FORM_TOKEN`, and are `@Injectable()` without `providedIn`:
a route provides one under `AUTH_FORM_FACADE`, directly or through a subclass of its own (eco-store adds its activity bar that way).

- **`PocketBaseRequestPasswordFacadeService`** (`AuthFormFacade<RequestPasswordData>`): asks for the email with the link.
  `onSubmit()` never rejects, ignores a request made while another one runs, and **always** ends on `POCKETBASE_REQUEST_PASSWORD_SENT_URL`
  (`/recuperar-contrasenya-enviada`), whether the request worked or broke: the screen must not tell whether an address has an account.
  An app that uses this facade serves that path.
- **`PocketBaseResetPasswordFacadeService`** (`AuthFormFacade<ResetPasswordData>`): sets the new password with the `token` query parameter of the address.
  How the attempt ended is said on the screen, never in a toast, and the screen stays where it is: the message carries the link to the next step.
  - `success()`: `AUTH_RESET_PASSWORD_MESSAGES.done` once the password is changed (its link goes to `/accedir`).
  - `error()`: `AUTH_RESET_PASSWORD_MESSAGES.expired` when the store refuses the change or throws, **and from the start when the address has no token**
    (its link goes to `/recuperar-contrasenya`). The store answers with a boolean only, so an expired link and a network failure share this text.
  - `canSubmit()`: false once the flow ended, either way — an address with no token, a refused attempt, a changed password.
    The reset views of both eco apps draw no form while it is false. A token is spent or expired for good, so a refused attempt is not sent again;
    the price is that a network failure, which the store cannot tell apart, also ends the flow until the address is loaded again.
  - `onSubmit()`: never rejects. It ignores an attempt made while another one runs, after the flow ended, or with no token to send.
  - `clearError()`: forgets how the last attempt ended unless one is running. The message for a missing token stays: nothing on the screen can mend it.

## Guards

- **`pocketBaseRoleGuard(roles, options?)`**: Guard factory that allows access only to signed-in users holding one of `roles`.
  A visitor with no session is sent to `options.loginUrl` (default `/accedir`); a signed-in user with another role is sent to `options.redirectTo` (default `/`).
  It never closes the session.

  ```typescript
  canActivate: [
    pocketBaseRoleGuard(['TENANT_ADMIN', 'GLOBAL_ADMIN'], { redirectTo: '/sense-acces' }),
  ];
  ```

- **`pocketBaseIsLoggedGuard`**: Route guard that allows access only to authenticated users. Redirects to login if unauthorized.
- **`pocketBaseIsNotLoggedGuard`**: Route guard that allows access only to **unauthenticated** users (guests). Redirects to home if already logged in.

## Return address

A guard that turns a visitor away keeps the address they asked for in the `returnUrl` query parameter, and the sign-in screen goes back to it.
Each app has a session guard of its own, because each one asks its own store and admits other roles; these two functions are what they share.

- **`redirectToLogin(router, requestedUrl, loginUrl = '/accedir')`** returns the `UrlTree` of the sign-in screen with that `returnUrl`.
  It leaves out `/`, where the sign-in screen goes by itself.

  ```typescript
  export const sessionGuard: CanActivateFn = (_route, state) => {
    const session = inject(sessionStore);
    const router = inject(Router);

    // A token that expires by the clock raises no event, so the guard reads the session again.
    session.refresh();

    return session.isSignedIn() || redirectToLogin(router, state.url);
  };
  ```

- **`resolveReturnUrl(raw, fallback, loginUrl = '/accedir')`** decides whether that value may be followed, since anyone can write it in the address bar.
  It is followed only when it is a path inside the application, and anything else returns `fallback`:
  - one leading `/`, never two (`//evil.example` is another host);
  - no backslash and no control character (a browser turns `/\evil.example` and `/<tab>/evil.example` into another host);
  - not the sign-in screen itself, with or without a query, a fragment or a child path;
  - something the Angular router can parse.

## Running unit tests

Run `nx test auth-pocketbase-data-access` to execute the unit tests.
