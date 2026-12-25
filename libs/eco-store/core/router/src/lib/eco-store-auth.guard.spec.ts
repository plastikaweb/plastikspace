import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { pocketBaseUserProfileStore } from '@plastik/auth/pocketbase/data-access';

import { ecoStoreAuthGuard } from './eco-store-auth.guard';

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

  return TestBed.runInInjectionContext(() =>
    ecoStoreAuthGuard({} as never, { url: '/perfil' } as never)
  );
}

describe('ecoStoreAuthGuard', () => {
  it('lets a signed-in user through', () => {
    expect(runGuard(false)).toBe(true);
  });

  it('asks to sign in, and to come back, when the token expired with the tab open', () => {
    expect(String(runGuard(true))).toBe('/accedir?returnUrl=%2Fperfil');
  });
});
