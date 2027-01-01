import { AuthFormMessage } from './auth-form-facade.type';

/**
 * How setting a new password ended, as any screen that does it says it. The keys are written out in
 * full because the i18n validator cannot follow a key built at run time, and every app that mounts the
 * screen has to carry them in its language files. It also has to serve the two routes the links point
 * to, or to give the links its own.
 * The reset screens hand them to the `outcome` of the shared auth screen, which draws a heading, a
 * sentence and one filled link, and puts the sentence in a box of the color and icon of `type`
 * (eco design Round 42, 42.3 and 42.4).
 *
 * - `done`: the password was changed, a success. The link takes the user to the login screen.
 * - `expired`: the link of the email was not accepted, or the address came without one. A warning,
 *   not an error: nothing the user did is wrong, and a new link mends it. The backend answers the same
 *   for a link that expired, one that was already used and a request that failed, so there is one text
 *   for all of them. The link takes the user to ask for a new email.
 */
export const AUTH_RESET_PASSWORD_MESSAGES = {
  done: {
    type: 'success',
    title: 'auth.resetPassword.done.title',
    body: 'auth.resetPassword.done.description',
    link: { label: 'auth.resetPassword.done.action', route: '/accedir' },
  },
  expired: {
    type: 'warning',
    title: 'auth.resetPassword.expired.title',
    body: 'auth.resetPassword.expired.description',
    link: { label: 'auth.resetPassword.expired.action', route: '/recuperar-contrasenya' },
  },
} as const satisfies Record<string, AuthFormMessage>;
