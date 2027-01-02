import { inject } from '@angular/core';
import PocketBase, { type SendOptions } from 'pocketbase';
import { ENVIRONMENT, EnvironmentPocketBaseWithTranslations } from '@plastik/core/environments';

/**
 * The requests that open or recover a session, or confirm a change with a token of their own. They
 * prove who the user is by themselves, so they never carry the token of an earlier session.
 */
const SIGN_IN_ENDPOINT =
  /\/api\/collections\/[^/]+\/(?:auth-with-password|auth-with-otp|request-otp|request-password-reset|confirm-password-reset|confirm-email-change)$/;

/**
 * Whether a request carries the given session token.
 * @param {SendOptions} options The options of the request.
 * @param {string} token The token of the session.
 * @returns {boolean} True when the token is not empty and the request sends it.
 */
function hasToken(options: SendOptions, token: string): boolean {
  return !!token && options.headers?.['Authorization'] === token;
}

/**
 * Keeps a dead session from blocking the client.
 *
 * PocketOne, which PocketHost runs, answers 401 to any request whose token it does not accept, public
 * reads and sign-ins included (PocketBase 0.36 treats it as a guest). The SDK attaches whatever token it has
 * stored, so a returning visitor could neither see the shop nor sign in again. The session is closed
 * instead, and `authStore.onChange` tells the app:
 * - Before a request, when the token has expired by the clock: the request goes out as a guest.
 * - After a 401 to the current token, which the server has revoked (a password changed on another
 *   device): that request fails, and the next ones go out as a guest.
 * @param {PocketBase} client The client to protect.
 */
function dropDeadSessions(client: PocketBase): void {
  // The SDK would close the session on every 401, whatever token the request sent: a late answer to an
  // old token, or the 401 that asks for a second factor, would sign out the session in use.
  client.autoClearAuthStore(false);

  client.beforeSend = (url, options) => {
    const { token, isValid } = client.authStore;
    const isExpired = !!token && !isValid;

    // The SDK has already copied the token to the headers: clearing the store alone would still send it.
    if (hasToken(options, token) && (isExpired || SIGN_IN_ENDPOINT.test(url))) {
      const headers = { ...options.headers };

      delete headers['Authorization'];
      options.headers = headers;
    }

    if (isExpired) client.authStore.clear();

    return { url, options };
  };

  client.afterSend = (response: Response, body: unknown, options?: SendOptions) => {
    // Only the token in use: a late answer to an old one must not close a newer session.
    if (response.status === 401 && options && hasToken(options, client.authStore.token)) {
      client.authStore.clear();
    }

    return body;
  };
}

/**
 * @description Factory function to create a PocketBase instance with the configured base API URL.
 * It never sends an expired token, and closes a session that the server no longer accepts.
 * A session ends when its token expires: nothing renews it on its own.
 * @returns {PocketBase} A configured PocketBase client instance.
 */
export function pocketBaseFactory(): PocketBase {
  const environment = inject(ENVIRONMENT);
  const client = new PocketBase((environment as EnvironmentPocketBaseWithTranslations).baseApiUrl);

  // The SDK would renew the token 6 seconds before it expires, so a session would last for as long as
  // its tab stays open.
  client.autoAuthRefresh(false);
  dropDeadSessions(client);

  return client;
}
