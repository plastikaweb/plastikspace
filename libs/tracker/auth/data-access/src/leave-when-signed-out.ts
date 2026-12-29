import { effect, inject, untracked } from '@angular/core';
import { Router } from '@angular/router';

import { TRACKER_LOGIN_URL } from './tracker-auth-urls';
import { trackerSessionStore } from './tracker-session.store';

/**
 * Goes to the sign-in screen when the session ends. It may end by the button, in another tab or because
 * the server refused the token, and a guard runs only on a navigation. The component that frames the
 * signed-in screens calls it in its constructor.
 */
export function leaveWhenSignedOut(): void {
  const session = inject(trackerSessionStore);
  const router = inject(Router);

  effect(() => {
    if (!session.isSignedIn()) {
      untracked(() => void router.navigateByUrl(TRACKER_LOGIN_URL));
    }
  });
}
