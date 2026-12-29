import { inject } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  CanActivateFn,
  Router,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';

import { resolveReturnUrl } from './resolve-return-url';
import { TRACKER_LOGIN_URL } from './tracker-auth-urls';
import { trackerSessionStore } from './tracker-session.store';

/**
 * Lets only a signed-in user into the application. A visitor goes to the sign-in screen, which keeps
 * the address they asked for as `returnUrl`.
 * @param {ActivatedRouteSnapshot} _route The route being activated. Not read.
 * @param {RouterStateSnapshot} state The router state the navigation is heading to.
 * @returns {boolean | UrlTree} True with a session, else the sign-in screen.
 */
export const trackerSessionGuard: CanActivateFn = (
  _route: ActivatedRouteSnapshot,
  state: RouterStateSnapshot
): boolean | UrlTree => {
  const session = inject(trackerSessionStore);
  const router = inject(Router);

  session.refresh();

  if (session.isSignedIn()) {
    return true;
  }

  const returnUrl = resolveReturnUrl(state.url, '/');

  return router.createUrlTree([TRACKER_LOGIN_URL], {
    queryParams: returnUrl === '/' ? {} : { returnUrl },
  });
};
