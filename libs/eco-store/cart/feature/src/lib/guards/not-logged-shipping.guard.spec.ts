import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CanActivateFn, provideRouter, UrlTree } from '@angular/router';
import { pocketBaseUserProfileStore } from '@plastik/auth/pocketbase/data-access';
import { SharedConfirmDialogService } from '@plastik/shared/confirm';
import { firstValueFrom, Observable, of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { ecoStoreNotLoggedShippingGuard } from './not-logged-shipping.guard';

/**
 * Runs the guard over a store that still reports an open session.
 * @param {boolean} hasExpired Whether the store finds, when it looks again, that the token has expired.
 * @param {boolean} hasAccepted The answer to the dialog that offers to sign in.
 * @returns {Promise<{ decision: string, confirm: ReturnType<typeof vi.fn> }>} The guard decision as text, and the dialog spy.
 */
async function runGuard(
  hasExpired: boolean,
  hasAccepted = true
): Promise<{ decision: string; confirm: ReturnType<typeof vi.fn> }> {
  const isAuthenticated = signal(true);
  const confirm = vi.fn(() => of(hasAccepted));

  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      { provide: SharedConfirmDialogService, useValue: { confirm } },
      {
        provide: pocketBaseUserProfileStore,
        useValue: { isAuthenticated, checkAuth: () => isAuthenticated.set(!hasExpired) },
      },
    ],
  });

  const result = TestBed.runInInjectionContext(() =>
    (ecoStoreNotLoggedShippingGuard as CanActivateFn)(
      {} as never,
      { url: '/cistella/enviament' } as never
    )
  ) as Observable<boolean | UrlTree>;

  return { decision: String(await firstValueFrom(result)), confirm };
}

describe('ecoStoreNotLoggedShippingGuard', () => {
  it('lets a signed-in user through without asking', async () => {
    const { decision, confirm } = await runGuard(false);

    expect(decision).toBe('true');
    expect(confirm).not.toHaveBeenCalled();
  });

  it('offers to sign in, and to come back, when the token expired with the tab open', async () => {
    const { decision } = await runGuard(true);

    expect(decision).toBe('/accedir?returnUrl=%2Fcistella%2Fenviament');
  });

  it('goes back to the cart summary when the user does not want to sign in', async () => {
    const { decision } = await runGuard(true, false);

    expect(decision).toBe('/cistella/resum');
  });
});
