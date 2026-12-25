import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { pocketBaseIsNotLoggedGuard } from './pocketbase-is-not-logged.guard';
import { pocketBaseUserProfileStore } from './pocketbase-user-profile.store';

/**
 * Runs the guard over a store that still reports an open session.
 * @param {boolean} hasExpired Whether the store finds, when it looks again, that the token has expired.
 * @returns {unknown} The guard decision.
 */
function runGuard(hasExpired: boolean): unknown {
  const isAuthenticated = signal(true);

  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      {
        provide: pocketBaseUserProfileStore,
        useValue: { isAuthenticated, checkAuth: () => isAuthenticated.set(!hasExpired) },
      },
    ],
  });

  return TestBed.runInInjectionContext(() => pocketBaseIsNotLoggedGuard({} as never, {} as never));
}

describe('pocketBaseIsNotLoggedGuard', () => {
  it('sends a signed-in user home', () => {
    expect(String(runGuard(false))).toBe('/');
  });

  it('shows the sign-in screen when the token expired with the tab open', () => {
    expect(runGuard(true)).toBe(true);
  });
});
