import { inject, provideAppInitializer, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { pocketBaseUserProfileStore } from '@plastik/auth/pocketbase/data-access';
import { FORM_TOKEN } from '@plastik/core/entities';
import { activityStore } from '@plastik/shared/activity/data-access';
import { StoreNotificationService } from '@plastik/shared/notification/data-access';
import { confirmEmailChangeFormConfig } from './confirm-email-change-form.config';
import { EcoStoreAuthConfirmEmailFacadeService } from './eco-store-auth-confirm-email-change-facade.service';

describe('EcoStoreAuthConfirmEmailFacadeService', () => {
  const confirmEmailChange = vi.fn();
  const logout = vi.fn();
  const navigate = vi.fn();
  const create = vi.fn();
  const isLoading = signal(false);

  beforeEach(() => {
    vi.clearAllMocks();
    isLoading.set(false);
  });

  /**
   * @description Configures TestBed and returns the facade under test.
   * @param {string} token The email-change token to place in the URL query string.
   * @returns {EcoStoreAuthConfirmEmailFacadeService} The injected facade instance.
   */
  function setup(token: string) {
    history.replaceState(
      null,
      '',
      token ? `/confirmar-correu?token=${token}` : '/confirmar-correu'
    );
    TestBed.configureTestingModule({
      providers: [
        // As the application does while it starts.
        provideAppInitializer(() => inject(activityStore).setActivity(true)),
        { provide: FORM_TOKEN, useFactory: confirmEmailChangeFormConfig },
        { provide: Router, useValue: { navigate } },
        { provide: StoreNotificationService, useValue: { create } },
        {
          provide: pocketBaseUserProfileStore,
          useValue: { isLoading, confirmEmailChange, logout },
        },
      ],
    });

    return TestBed.inject(EcoStoreAuthConfirmEmailFacadeService);
  }

  it('on success: confirms with token+password, toasts success, navigates to /accedir', async () => {
    confirmEmailChange.mockResolvedValueOnce(true);
    const facade = setup('abc');

    await facade.onSubmit({ password: 'pw' });
    expect(confirmEmailChange).toHaveBeenCalledWith({ token: 'abc', password: 'pw' });
    expect(logout).toHaveBeenCalled();
    expect(create).toHaveBeenCalledWith('auth.confirmEmailChange.success', 'success');
    expect(navigate).toHaveBeenCalledWith(['/accedir']);
  });

  it('on failure: toasts error and does not navigate to /accedir', async () => {
    confirmEmailChange.mockResolvedValueOnce(false);
    const facade = setup('abc');

    await facade.onSubmit({ password: 'pw' });
    expect(logout).not.toHaveBeenCalled();
    expect(create).toHaveBeenCalledWith('auth.confirmEmailChange.error', 'error');
    expect(navigate).not.toHaveBeenCalledWith(['/accedir']);
  });

  it('with no token: toasts error, no confirm call', async () => {
    const facade = setup('');

    await facade.onSubmit({ password: 'pw' });
    expect(confirmEmailChange).not.toHaveBeenCalled();
    expect(create).toHaveBeenCalledWith('auth.confirmEmailChange.error', 'error');
  });

  it('takes away the loading notice the application start left on', () => {
    setup('abc');
    TestBed.tick();

    expect(TestBed.inject(activityStore).isActive()).toBe(false);
  });

  it.each([{ isConfirmed: true }, { isConfirmed: false }])(
    'shows its loading notice only while the request is out (confirmed: $isConfirmed)',
    async ({ isConfirmed }) => {
      const answer = Promise.withResolvers<boolean>();

      // As the store does: loading from the call until the answer, whatever it is.
      confirmEmailChange.mockImplementationOnce(async () => {
        isLoading.set(true);
        const hasConfirmed = await answer.promise;

        isLoading.set(false);

        return hasConfirmed;
      });

      const facade = setup('abc');
      const activity = TestBed.inject(activityStore);
      const submission = facade.onSubmit({ password: 'pw' });

      TestBed.tick();
      expect(activity.isActive()).toBe(true);
      expect(activity.message()).toBe('auth.confirmEmailChange.loading');

      answer.resolve(isConfirmed);
      await submission;
      TestBed.tick();
      expect(activity.isActive()).toBe(false);
    }
  );
});
