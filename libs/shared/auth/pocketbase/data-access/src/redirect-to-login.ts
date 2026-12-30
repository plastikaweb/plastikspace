import { Router, UrlTree } from '@angular/router';

import { resolveReturnUrl } from './resolve-return-url';

/**
 * Sends a visitor to the sign-in screen, with the address they asked for as `returnUrl`.
 *
 * `/` is left out, because the sign-in screen goes there by itself.
 * @param {Router} router The router of the application.
 * @param {string} requestedUrl The address the visitor asked for (`state.url` in a guard).
 * @param {string} [loginUrl] The path of the sign-in screen. Defaults to `/accedir`.
 * @returns {UrlTree} The address to return from the guard.
 */
export function redirectToLogin(
  router: Router,
  requestedUrl: string,
  loginUrl = '/accedir'
): UrlTree {
  const returnUrl = resolveReturnUrl(requestedUrl, '/', loginUrl);

  return router.createUrlTree([loginUrl], {
    queryParams: returnUrl === '/' ? {} : { returnUrl },
  });
}
