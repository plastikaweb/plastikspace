import { isPlatformBrowser } from '@angular/common';
import { DestroyRef, DOCUMENT, inject, PLATFORM_ID } from '@angular/core';
import { getTokenPayload } from 'pocketbase';

import { PocketBaseAuthService } from './pocketbase-auth.service';

/**
 * The longest delay `setTimeout` takes, some 24 days. It runs a longer one at once.
 */
const MAX_TIMEOUT_MS = 2 ** 31 - 1;

/**
 * Closes the session when its token expires, with no request or navigation to notice it. An app turns
 * it on from an injection context and listens to `onSessionChange()` first, since a session that is
 * already expired closes at once. It does nothing on the server.
 *
 * A timer waits for the expiry of the token. Timers stop while the device sleeps, so coming back to
 * the page asks again.
 */
export function closeSessionOnExpiry(): void {
  if (!isPlatformBrowser(inject(PLATFORM_ID))) return;

  const auth = inject(PocketBaseAuthService);
  const document = inject(DOCUMENT);
  let timer: ReturnType<typeof setTimeout> | undefined;

  const check = (): void => {
    clearTimeout(timer);
    auth.closeExpiredSession();

    const expiry: unknown = getTokenPayload(auth.token)['exp'];

    if (typeof expiry === 'number') {
      timer = setTimeout(check, Math.min(expiry * 1000 - Date.now(), MAX_TIMEOUT_MS));
    }
  };

  const stopListening = auth.onSessionChange(check);

  document.addEventListener('visibilitychange', check);
  inject(DestroyRef).onDestroy(() => {
    clearTimeout(timer);
    stopListening();
    document.removeEventListener('visibilitychange', check);
  });

  check();
}
