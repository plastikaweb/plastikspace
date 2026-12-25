import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { pocketBaseUserProfileStore } from './pocketbase-user-profile.store';

export const pocketBaseIsNotLoggedGuard: CanActivateFn = () => {
  const profileStore = inject(pocketBaseUserProfileStore);
  const router = inject(Router);

  // The token may have expired since the store last looked at it, and that raises no event.
  profileStore.checkAuth();

  if (profileStore.isAuthenticated()) {
    return router.parseUrl('/');
  }

  return true;
};
