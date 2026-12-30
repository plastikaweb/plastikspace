import {
  updateState,
  withDevtools,
  withDevToolsStub,
  withImmutableState,
} from '@angular-architects/ngrx-toolkit';
import { computed, DestroyRef, inject, isDevMode } from '@angular/core';
import { signalStore, withComputed, withHooks, withMethods, withProps } from '@ngrx/signals';
import { closeSessionOnExpiry, PocketBaseAuthService } from '@plastik/auth/pocketbase/data-access';
import { ClientResponseError } from 'pocketbase';

/**
 * What the app knows about who is signed in.
 */
export interface TrackerSessionUser {
  id: string;
  email: string;
}

export interface TrackerSessionState {
  user: TrackerSessionUser | null;
}

/**
 * How a sign-in ended. `wrong` is the answer of the server to an address or a password it does not
 * accept; `failed` is any other end, such as no connection.
 */
export type TrackerSignInOutcome = 'signed-in' | 'wrong' | 'failed';

/**
 * How setting a new password with the link of the email ended. `expired` is a link the server does not
 * accept, `rejected` a password it does not accept, and `failed` any other end.
 */
export type TrackerPasswordResetOutcome = 'changed' | 'expired' | 'rejected' | 'failed';

const initialState: TrackerSessionState = { user: null };

/**
 * Tells whether the server read a request and refused what it held.
 * @param {unknown} error What the request rejected with.
 * @returns {boolean} False for anything else: no connection, too many attempts, a broken server.
 */
function isRefused(error: unknown): error is ClientResponseError {
  return error instanceof ClientResponseError && error.status === 400;
}

/**
 * The session of the tracker, over the shared PocketBase auth service and with no profile: the app has
 * a single user, whose record holds nothing a screen reads but the address.
 *
 * It follows the auth store of the SDK, so a sign-out in another tab or a token the server refused empties
 * it too, and it closes the session when its token expires. No method rejects: each one answers how it
 * ended, and the screen says it.
 */
export const trackerSessionStore = signalStore(
  { providedIn: 'root' },
  isDevMode() ? withDevtools('tracker-session') : withDevToolsStub('tracker-session'),
  withImmutableState<TrackerSessionState>(initialState),
  withProps(() => ({
    _auth: inject(PocketBaseAuthService),
  })),
  withComputed(store => ({
    isSignedIn: computed(() => store.user() !== null),
  })),
  withMethods(store => ({
    /**
     * Reads the session again from the SDK, and closes it if its token has expired. A guard calls it
     * before it decides: after the device sleeps, it may ask before the timer of the expiry runs.
     */
    refresh(): void {
      store._auth.closeExpiredSession();

      const record = store._auth.refreshLoggedIn() ? store._auth.authModel : null;

      updateState(store, '[session] refresh', {
        user: record ? { id: record.id, email: String(record['email'] ?? '') } : null,
      });
    },

    async signIn(email: string, password: string): Promise<TrackerSignInOutcome> {
      try {
        await store._auth.login(email, password);

        return 'signed-in';
      } catch (error) {
        return isRefused(error) ? 'wrong' : 'failed';
      }
    },

    signOut(): void {
      store._auth.logout();
    },

    /**
     * Asks for the email with the link to set a new password. The server answers the same for an
     * address with no account.
     * @param {string} email The address of the account.
     * @returns {Promise<boolean>} Whether the server took the request.
     */
    async requestPasswordReset(email: string): Promise<boolean> {
      try {
        await store._auth.requestPassword(email);

        return true;
      } catch {
        return false;
      }
    },

    async resetPassword(token: string, password: string): Promise<TrackerPasswordResetOutcome> {
      try {
        await store._auth.confirmPasswordReset(token, password, password);
      } catch (error) {
        if (!isRefused(error)) return 'failed';

        // The server names the field it refused.
        return 'password' in (error.response['data'] ?? {}) ? 'rejected' : 'expired';
      }

      // The server no longer accepts any token given before the change, the one of this browser included.
      store._auth.logout();

      return 'changed';
    },
  })),
  withHooks({
    onInit(store) {
      inject(DestroyRef).onDestroy(store._auth.onSessionChange(() => store.refresh()));

      store.refresh();
      closeSessionOnExpiry();
    },
  })
);
