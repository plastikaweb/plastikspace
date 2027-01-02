import { effect, inject, untracked } from '@angular/core';
import { Router } from '@angular/router';
import { TRACKER_URLS } from '@plastik/tracker/entities';

import { trackerSessionStore } from './tracker-session.store';

/**
 * Goes to the sign-in screen when the session ends. It may end by the button, in another tab or because
 * the server refused the token, and a guard runs only on a navigation. The component that frames the
 * signed-in screens calls it in its constructor.
 *
 * It waits for a navigation under way to end: when the guard is the one that finds the session closed, the
 * guard decides where to go, and its address keeps the screen that was asked for.
 */
export function leaveWhenSignedOut(): void {
  const session = inject(trackerSessionStore);
  const router = inject(Router);

  effect(() => {
    if (!session.isSignedIn() && router.currentNavigation() === null) {
      untracked(() => void router.navigateByUrl(TRACKER_URLS.login));
    }
  });
}
