import { inject } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  CanActivateFn,
  Router,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { pocketBaseUserProfileStore, redirectToLogin } from '@plastik/auth/pocketbase/data-access';

import { ECO_ADMIN_LOGIN_URL, isEcoAdminRole } from './eco-admin-roles';

/**
 * Lets only a signed-in administrator into the application.
 *
 * A visitor without a session goes to the login screen, with the address they asked for as `returnUrl`.
 * A session with another role is closed first: the login screen sends a signed-in user away, so the
 * browser would bounce between the two routes for ever. The login screen refuses such a role, so that
 * session comes from a token stored by hand or by a test.
 * @param {ActivatedRouteSnapshot} _route The route being activated. Not read.
 * @param {RouterStateSnapshot} state The router state the navigation is heading to.
 * @returns {boolean | UrlTree} True for an administrator, else the login screen.
 */
export const ecoAdminSessionGuard: CanActivateFn = (
  _route: ActivatedRouteSnapshot,
  state: RouterStateSnapshot
): boolean | UrlTree => {
  const profileStore = inject(pocketBaseUserProfileStore);
  const router = inject(Router);

  // The token may have changed since the store last looked at it (another tab, an expired session).
  profileStore.checkAuth();

  if (!profileStore.isAuthenticated()) {
    return redirectToLogin(router, state.url, ECO_ADMIN_LOGIN_URL);
  }

  if (!isEcoAdminRole(profileStore.user()?.role)) {
    profileStore.logout();

    return router.parseUrl(ECO_ADMIN_LOGIN_URL);
  }

  return true;
};
