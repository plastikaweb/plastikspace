import { inject } from '@angular/core';
import { CanActivateFn, Router, UrlTree } from '@angular/router';

import { trackerSessionStore } from './tracker-session.store';

/**
 * Guards the screens that are for visitors without a session, and sends a signed-in user home. The
 * screen that sets a new password does not have it: its link has to work in a browser with a session too.
 * @returns {boolean | UrlTree} True with no session, else the home of the application.
 */
export const trackerAnonymousGuard: CanActivateFn = (): boolean | UrlTree => {
  const session = inject(trackerSessionStore);
  const router = inject(Router);

  session.refresh();

  return session.isSignedIn() ? router.parseUrl('/') : true;
};
