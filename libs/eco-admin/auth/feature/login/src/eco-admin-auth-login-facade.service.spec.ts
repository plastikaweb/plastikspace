import { LiveAnnouncer } from '@angular/cdk/a11y';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { loginFormConfig } from '@plastik/auth/config/util';
import { pocketBaseUserProfileStore } from '@plastik/auth/pocketbase/data-access';
import { mockPocketBaseUserProfileStore } from '@plastik/auth/pocketbase/data-access/testing';
import { FORM_TOKEN, PocketBaseUser, PocketBaseUserRoles } from '@plastik/core/entities';

import {
  ECO_ADMIN_LOGIN_CODE_RESEND_WAIT,
  ECO_ADMIN_LOGIN_ERRORS,
  ECO_ADMIN_LOGIN_NOTICES,
  ECO_ADMIN_LOGIN_SUCCESSES,
  EcoAdminAuthLoginFacadeService,
} from './eco-admin-auth-login-facade.service';

describe('EcoAdminAuthLoginFacadeService', () => {
  const credentials = { email: 'admin@example.test', password: 'test-password' };
  const formConfig = loginFormConfig();
  let facade: EcoAdminAuthLoginFacadeService;
  let navigateByUrl: ReturnType<typeof vi.spyOn>;
  let announce: ReturnType<typeof vi.spyOn>;

  /**
   * Makes the store double answer a login the way the real store does.
   * @param {string} outcome What the store reports.
   * @param {PocketBaseUserRoles | null} role The role of the user the store ends up holding.
   */
  function storeAnswers(outcome: string, role: PocketBaseUserRoles | null = null): void {
    mockPocketBaseUserProfileStore.login.mockImplementation(async () => {
      mockPocketBaseUserProfileStore.user.set(
        role === null ? null : ({ id: 'user-1', role } as PocketBaseUser)
      );

      return outcome;
    });
  }

  /**
   * Makes the store double hold its answer until the test lets it go.
   * @returns {(outcome: string) => void} What lets the answer go.
   */
  function storeWaits(): (outcome: string) => void {
    let finish: (outcome: string) => void = () => undefined;

    mockPocketBaseUserProfileStore.login.mockReturnValue(
      new Promise<string>(resolve => (finish = resolve))
    );

    return outcome => finish(outcome);
  }

  /**
   * Builds the facade the way the route does.
   * @param {string} [returnUrl] The value of the `returnUrl` query parameter the visitor arrives with.
   */
  async function create(returnUrl?: string): Promise<void> {
    const router = TestBed.inject(Router);

    if (returnUrl !== undefined) {
      await router.navigateByUrl(`/?returnUrl=${encodeURIComponent(returnUrl)}`);
    }

    navigateByUrl = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    announce = vi.spyOn(TestBed.inject(LiveAnnouncer), 'announce').mockResolvedValue();
    facade = TestBed.inject(EcoAdminAuthLoginFacadeService);
  }

  /**
   * Takes the facade to the code step. The password is right, the account asks for the emailed
   * code and PocketBase takes the request for it.
   */
  async function reachCodeStep(): Promise<void> {
    storeAnswers('mfa-required');
    mockPocketBaseUserProfileStore.requestLoginCode.mockResolvedValue(true);

    await facade.onSubmit(credentials);
  }

  /**
   * Makes the store double answer the check of a code the way the real store does.
   * @param {string} outcome What the store reports.
   * @param {PocketBaseUserRoles | null} role The role of the user the store ends up holding.
   */
  function codeAnswers(outcome: string, role: PocketBaseUserRoles | null = null): void {
    mockPocketBaseUserProfileStore.verifyLoginCode.mockImplementation(async () => {
      mockPocketBaseUserProfileStore.user.set(
        role === null ? null : ({ id: 'user-1', role } as PocketBaseUser)
      );

      return outcome;
    });
  }

  beforeEach(() => {
    mockPocketBaseUserProfileStore.login.mockReset();
    mockPocketBaseUserProfileStore.logout.mockReset();
    mockPocketBaseUserProfileStore.cancelLoginChallenge.mockReset();
    mockPocketBaseUserProfileStore.requestLoginCode.mockReset();
    mockPocketBaseUserProfileStore.verifyLoginCode.mockReset();
    mockPocketBaseUserProfileStore.user.set(null);

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideTranslateService(),
        EcoAdminAuthLoginFacadeService,
        { provide: FORM_TOKEN, useValue: formConfig },
        { provide: pocketBaseUserProfileStore, useValue: mockPocketBaseUserProfileStore },
      ],
    });
  });

  describe('before an attempt', () => {
    beforeEach(() => create());

    it('starts with nothing to report, on the first step', () => {
      expect(facade.isLoading()).toBe(false);
      expect(facade.error()).toBeNull();
      expect(facade.success()).toBeNull();
      expect(facade.step()).toBe('credentials');
      expect(facade.credentials()).toBeNull();
      expect(facade.shouldFocusEmail()).toBe(false);
      expect(facade.canResendCode()).toBe(false);
    });

    it('takes its form from the route', () => {
      expect(facade.formConfig).toBe(formConfig);
    });
  });

  describe('an attempt', () => {
    beforeEach(() => create());

    it('asks the store for administrators only, and silences its toast', async () => {
      storeAnswers('authenticated', 'TENANT_ADMIN');

      await facade.onSubmit({ email: '  admin@example.test ', password: ' test-password ' });

      expect(mockPocketBaseUserProfileStore.login).toHaveBeenCalledWith(
        { email: 'admin@example.test', password: ' test-password ' },
        { allowedRoles: ['TENANT_ADMIN', 'GLOBAL_ADMIN'], notifyOnFailure: false }
      );
    });

    it('is busy while the store works', async () => {
      const finish = storeWaits();
      const attempt = facade.onSubmit(credentials);

      expect(facade.isLoading()).toBe(true);

      finish('failed');
      await attempt;

      expect(facade.isLoading()).toBe(false);
    });

    it('ignores a second attempt while the first one runs', async () => {
      const finish = storeWaits();
      const first = facade.onSubmit(credentials);

      await facade.onSubmit(credentials);

      finish('failed');
      await first;

      expect(mockPocketBaseUserProfileStore.login).toHaveBeenCalledTimes(1);
    });

    it.each([
      ['failed', 'wrong'],
      ['role-rejected', 'member'],
    ] as const)(
      'turns the outcome %s into the error %s, and goes nowhere',
      async (outcome, error) => {
        storeAnswers(outcome);

        await expect(facade.onSubmit(credentials)).resolves.toBeUndefined();

        expect(facade.error()).toBe(ECO_ADMIN_LOGIN_ERRORS[error]);
        expect(facade.isLoading()).toBe(false);
        expect(facade.success()).toBeNull();
        expect(navigateByUrl).not.toHaveBeenCalled();
        expect(announce).not.toHaveBeenCalled();
      }
    );

    it('says what needs no fix from the user as a warning, and the rest as errors', () => {
      const types = Object.fromEntries(
        Object.entries(ECO_ADMIN_LOGIN_ERRORS).map(([name, error]) => [name, error.type])
      );

      expect(types).toEqual({
        wrong: 'error',
        member: 'warning',
        codeNotSent: 'error',
        codeWrong: 'error',
        codeUnchecked: 'error',
        tooManyAttempts: 'warning',
        expired: 'warning',
      });
    });

    it('reports a store that throws as wrong credentials', async () => {
      mockPocketBaseUserProfileStore.login.mockRejectedValue(new Error('network'));

      await expect(facade.onSubmit(credentials)).resolves.toBeUndefined();

      expect(facade.error()).toBe(ECO_ADMIN_LOGIN_ERRORS.wrong);
      expect(facade.isLoading()).toBe(false);
    });

    it('closes a session whose role is not an administrator', async () => {
      storeAnswers('authenticated', 'PARTNER');

      await facade.onSubmit(credentials);

      expect(mockPocketBaseUserProfileStore.logout).toHaveBeenCalledTimes(1);
      expect(facade.error()).toBe(ECO_ADMIN_LOGIN_ERRORS.member);
      expect(navigateByUrl).not.toHaveBeenCalled();
    });

    it.each([
      ['no address', { email: '', password: 'test-password' }],
      ['a blank address', { email: '   ', password: 'test-password' }],
      ['no password', { email: 'admin@example.test', password: '' }],
    ])('rejects %s without asking the server', async (_label, incomplete) => {
      await facade.onSubmit(incomplete);

      expect(facade.error()).toBe(ECO_ADMIN_LOGIN_ERRORS.wrong);
      expect(mockPocketBaseUserProfileStore.login).not.toHaveBeenCalled();
    });

    it('hides the error when asked', async () => {
      storeAnswers('failed');
      await facade.onSubmit(credentials);

      facade.clearError();

      expect(facade.error()).toBeNull();
    });

    it('clears the previous error as soon as a new attempt starts', async () => {
      storeAnswers('failed');
      await facade.onSubmit(credentials);

      const finish = storeWaits();
      const attempt = facade.onSubmit(credentials);

      expect(facade.error()).toBeNull();

      finish('failed');
      await attempt;
    });
  });

  describe('an account that asks for the emailed code', () => {
    beforeEach(() => create());

    it('asks for the code and moves to the code step once PocketBase takes the request', async () => {
      storeAnswers('mfa-required');

      let take: (isRequested: boolean) => void = () => undefined;

      mockPocketBaseUserProfileStore.requestLoginCode.mockReturnValue(
        new Promise<boolean>(resolve => (take = resolve))
      );

      const attempt = facade.onSubmit({ email: ' admin@example.test ', password: 'test-password' });

      await vi.waitFor(() =>
        expect(mockPocketBaseUserProfileStore.requestLoginCode).toHaveBeenCalledTimes(1)
      );
      // The card stays as it is while the form is sent: there is no code to type yet.
      expect(facade.step()).toBe('credentials');
      expect(facade.isLoading()).toBe(true);
      expect(facade.isSendingCode()).toBe(false);

      take(true);
      await attempt;

      expect(facade.step()).toBe('code');
      expect(facade.email()).toBe('admin@example.test');
      expect(facade.isLoading()).toBe(false);
      expect(facade.error()).toBeNull();
      expect(facade.success()).toBeNull();
      expect(mockPocketBaseUserProfileStore.cancelLoginChallenge).not.toHaveBeenCalled();
      expect(navigateByUrl).not.toHaveBeenCalled();
    });

    it('stays on the first step when the request for the code fails, and drops the pending login', async () => {
      storeAnswers('mfa-required');
      mockPocketBaseUserProfileStore.requestLoginCode.mockResolvedValue(false);

      await facade.onSubmit(credentials);

      expect(facade.step()).toBe('credentials');
      expect(facade.error()).toBe(ECO_ADMIN_LOGIN_ERRORS.codeNotSent);
      expect(facade.isLoading()).toBe(false);
      expect(mockPocketBaseUserProfileStore.cancelLoginChallenge).toHaveBeenCalledTimes(1);
    });

    it('does not open on the code step a visit that left while the code was asked for', async () => {
      storeAnswers('mfa-required');

      let take: (isRequested: boolean) => void = () => undefined;

      mockPocketBaseUserProfileStore.requestLoginCode.mockReturnValue(
        new Promise<boolean>(resolve => (take = resolve))
      );

      const attempt = facade.onSubmit(credentials);

      await vi.waitFor(() =>
        expect(mockPocketBaseUserProfileStore.requestLoginCode).toHaveBeenCalledTimes(1)
      );
      facade.reset();
      take(true);
      await attempt;

      expect(facade.step()).toBe('credentials');
      expect(facade.error()).toBeNull();
      expect(mockPocketBaseUserProfileStore.cancelLoginChallenge).toHaveBeenCalledTimes(1);
    });
  });

  describe('the code step', () => {
    beforeEach(async () => {
      vi.useFakeTimers();
      await create();
      await reachCodeStep();
    });

    afterEach(() => {
      facade.reset();
      vi.useRealTimers();
    });

    it('has a form of its own, whose field is described by the text over it', () => {
      const [field] = facade.codeFormConfig.getConfig();

      expect(field.key).toBe('code');
      expect(field.props?.attributes?.['aria-describedby']).toBe('ecoAdminLoginCodeIntro');
    });

    it('lets another code be asked for once the wait is over, second by second', () => {
      expect(ECO_ADMIN_LOGIN_CODE_RESEND_WAIT).toBe(30);
      expect(facade.resendWait()).toBe(30);
      expect(facade.canResendCode()).toBe(false);

      vi.advanceTimersByTime(1000);
      expect(facade.resendWait()).toBe(29);

      vi.advanceTimersByTime(28_000);
      expect(facade.resendWait()).toBe(1);
      expect(facade.canResendCode()).toBe(false);

      vi.advanceTimersByTime(1000);
      expect(facade.resendWait()).toBe(0);
      expect(facade.canResendCode()).toBe(true);

      // The clock is stopped by then: the count never goes under zero.
      vi.advanceTimersByTime(5000);
      expect(facade.resendWait()).toBe(0);
    });

    it('asks for no other code while the wait runs', async () => {
      await expect(facade.resendCode()).resolves.toBe(false);

      expect(mockPocketBaseUserProfileStore.requestLoginCode).toHaveBeenCalledTimes(1);
    });

    it('sends a new code: it says so, empties the field and waits again', async () => {
      vi.advanceTimersByTime(30_000);

      let take: (isRequested: boolean) => void = () => undefined;

      mockPocketBaseUserProfileStore.requestLoginCode.mockReturnValue(
        new Promise<boolean>(resolve => (take = resolve))
      );

      const request = facade.resendCode();

      expect(facade.isSendingCode()).toBe(true);
      expect(facade.isLoading()).toBe(true);
      expect(facade.canResendCode()).toBe(false);

      take(true);
      await expect(request).resolves.toBe(true);

      expect(facade.isSendingCode()).toBe(false);
      expect(facade.isLoading()).toBe(false);
      expect(facade.success()).toBe(ECO_ADMIN_LOGIN_NOTICES.codeResent);
      expect(ECO_ADMIN_LOGIN_NOTICES.codeResent.type).toBe('info');
      expect(facade.error()).toBeNull();
      expect(facade.codeResets()).toBe(1);
      expect(facade.resendWait()).toBe(30);
    });

    it.each([
      ['fails', () => mockPocketBaseUserProfileStore.requestLoginCode.mockResolvedValue(false)],
      [
        'throws',
        () => mockPocketBaseUserProfileStore.requestLoginCode.mockRejectedValue(new Error('x')),
      ],
    ])(
      'says a request for a new code that %s, and lets it be asked for again at once',
      async (_label, arrange) => {
        vi.advanceTimersByTime(30_000);
        arrange();

        await expect(facade.resendCode()).resolves.toBe(false);

        expect(facade.error()).toBe(ECO_ADMIN_LOGIN_ERRORS.codeNotSent);
        expect(facade.success()).toBeNull();
        expect(facade.step()).toBe('code');
        // The last code still works: the field keeps it.
        expect(facade.codeResets()).toBe(0);
        expect(facade.resendWait()).toBe(0);
        expect(facade.canResendCode()).toBe(true);
      }
    );

    it('hides the notice of a new code as soon as a field is edited', async () => {
      vi.advanceTimersByTime(30_000);
      await facade.resendCode();

      facade.clearError();

      expect(facade.success()).toBeNull();
    });

    it('checks the code for administrators only', async () => {
      codeAnswers('invalid-code');

      await facade.verifyCode({ code: '12345678' });

      expect(mockPocketBaseUserProfileStore.verifyLoginCode).toHaveBeenCalledWith('12345678', {
        allowedRoles: ['TENANT_ADMIN', 'GLOBAL_ADMIN'],
      });
    });

    it('is busy while the code is checked, and no other code can be asked for', async () => {
      vi.advanceTimersByTime(30_000);

      let answer: (outcome: string) => void = () => undefined;

      mockPocketBaseUserProfileStore.verifyLoginCode.mockReturnValue(
        new Promise<string>(resolve => (answer = resolve))
      );

      const check = facade.verifyCode({ code: '12345678' });

      expect(facade.isLoading()).toBe(true);
      expect(facade.isSendingCode()).toBe(false);
      expect(facade.canResendCode()).toBe(false);
      await facade.verifyCode({ code: '12345678' });
      expect(mockPocketBaseUserProfileStore.verifyLoginCode).toHaveBeenCalledTimes(1);

      answer('invalid-code');
      await check;

      expect(facade.isLoading()).toBe(false);
      expect(facade.canResendCode()).toBe(true);
    });

    it.each([
      ['invalid-code', 'codeWrong'],
      ['too-many-attempts', 'tooManyAttempts'],
      ['failed', 'codeUnchecked'],
    ] as const)(
      'turns the outcome %s into the error %s, and stays on the code step',
      async (outcome, error) => {
        codeAnswers(outcome);

        await expect(facade.verifyCode({ code: '12345678' })).resolves.toBeUndefined();

        expect(facade.error()).toBe(ECO_ADMIN_LOGIN_ERRORS[error]);
        expect(facade.step()).toBe('code');
        expect(facade.isLoading()).toBe(false);
        expect(facade.codeResets()).toBe(0);
        expect(navigateByUrl).not.toHaveBeenCalled();
      }
    );

    it('reports a check that throws as one that got no answer', async () => {
      mockPocketBaseUserProfileStore.verifyLoginCode.mockRejectedValue(new Error('network'));

      await expect(facade.verifyCode({ code: '12345678' })).resolves.toBeUndefined();

      expect(facade.error()).toBe(ECO_ADMIN_LOGIN_ERRORS.codeUnchecked);
      expect(facade.isLoading()).toBe(false);
    });

    it.each([
      ['challenge-expired', 'expired'],
      ['role-rejected', 'member'],
    ] as const)(
      'goes back to the first step on %s, with the address, no password and the notice',
      async (outcome, error) => {
        codeAnswers(outcome);

        await facade.verifyCode({ code: '12345678' });

        expect(facade.step()).toBe('credentials');
        expect(facade.error()).toBe(ECO_ADMIN_LOGIN_ERRORS[error]);
        expect(facade.credentials()).toEqual({ email: 'admin@example.test', password: '' });
        // The notice has the focus, not the address field.
        expect(facade.shouldFocusEmail()).toBe(false);
        expect(facade.resendWait()).toBe(0);
        // The store has already dropped the pending login.
        expect(mockPocketBaseUserProfileStore.cancelLoginChallenge).not.toHaveBeenCalled();
      }
    );

    it('closes a session whose role is not an administrator, and goes back to the first step', async () => {
      codeAnswers('authenticated', 'PARTNER');

      await facade.verifyCode({ code: '12345678' });

      expect(mockPocketBaseUserProfileStore.logout).toHaveBeenCalledTimes(1);
      expect(facade.error()).toBe(ECO_ADMIN_LOGIN_ERRORS.member);
      expect(facade.step()).toBe('credentials');
      expect(navigateByUrl).not.toHaveBeenCalled();
    });

    it.each<[PocketBaseUserRoles, 'tenant' | 'global', string]>([
      ['TENANT_ADMIN', 'tenant', '/tauler'],
      ['GLOBAL_ADMIN', 'global', '/cooperatives'],
    ])('takes a %s home once the code is right', async (role, success, home) => {
      codeAnswers('authenticated', role);

      let arrive: (done: boolean) => void = () => undefined;

      navigateByUrl.mockReturnValue(new Promise<boolean>(resolve => (arrive = resolve)));

      const check = facade.verifyCode({ code: '12345678' });

      await vi.waitFor(() => expect(navigateByUrl).toHaveBeenCalledWith(home));
      expect(facade.success()).toBe(ECO_ADMIN_LOGIN_SUCCESSES[success]);
      expect(announce).toHaveBeenCalledTimes(1);
      // While the notice of the session shows, the wait is stopped and no code can be asked for.
      expect(facade.resendWait()).toBe(0);
      expect(facade.canResendCode()).toBe(false);
      await facade.verifyCode({ code: '12345678' });
      expect(mockPocketBaseUserProfileStore.verifyLoginCode).toHaveBeenCalledTimes(1);

      arrive(true);
      await check;

      expect(facade.success()).toBeNull();
    });

    it('takes the way back: the pending login is dropped and the address field takes the focus', () => {
      facade.backToCredentials();

      expect(mockPocketBaseUserProfileStore.cancelLoginChallenge).toHaveBeenCalledTimes(1);
      expect(facade.step()).toBe('credentials');
      expect(facade.credentials()).toEqual({ email: 'admin@example.test', password: '' });
      expect(facade.shouldFocusEmail()).toBe(true);
      expect(facade.error()).toBeNull();
      expect(facade.resendWait()).toBe(0);
    });

    it('takes the reason of a failed check away with the way back', async () => {
      codeAnswers('invalid-code');
      await facade.verifyCode({ code: '12345678' });

      facade.backToCredentials();

      expect(facade.error()).toBeNull();
    });

    it('forgets the visit when the screen goes away', () => {
      facade.reset();

      expect(mockPocketBaseUserProfileStore.cancelLoginChallenge).toHaveBeenCalledTimes(1);
      expect(facade.step()).toBe('credentials');
      expect(facade.email()).toBe('');
      expect(facade.credentials()).toBeNull();
      expect(facade.shouldFocusEmail()).toBe(false);
      expect(facade.resendWait()).toBe(0);
    });
  });

  describe('outside the code step', () => {
    beforeEach(() => create());

    it('checks no code, asks for none and has no way back to take', async () => {
      await facade.verifyCode({ code: '12345678' });
      await expect(facade.resendCode()).resolves.toBe(false);
      facade.backToCredentials();

      expect(mockPocketBaseUserProfileStore.verifyLoginCode).not.toHaveBeenCalled();
      expect(mockPocketBaseUserProfileStore.requestLoginCode).not.toHaveBeenCalled();
      expect(mockPocketBaseUserProfileStore.cancelLoginChallenge).not.toHaveBeenCalled();
    });

    it('drops no pending login when the screen goes away from the first step', () => {
      facade.reset();

      expect(mockPocketBaseUserProfileStore.cancelLoginChallenge).not.toHaveBeenCalled();
    });
  });

  describe('a session', () => {
    it.each<[PocketBaseUserRoles, 'tenant' | 'global', string, string]>([
      ['TENANT_ADMIN', 'tenant', '/tauler', 'auth.login.success.redirectTenant'],
      ['GLOBAL_ADMIN', 'global', '/cooperatives', 'auth.login.success.redirectGlobal'],
    ])('takes a %s home and announces it', async (role, success, home, text) => {
      await create();
      storeAnswers('authenticated', role);

      let arrive: (done: boolean) => void = () => undefined;

      navigateByUrl.mockReturnValue(new Promise<boolean>(resolve => (arrive = resolve)));

      const attempt = facade.onSubmit(credentials);

      await vi.waitFor(() => expect(navigateByUrl).toHaveBeenCalledWith(home));
      expect(facade.success()).toBe(ECO_ADMIN_LOGIN_SUCCESSES[success]);
      expect(facade.error()).toBeNull();
      expect(announce).toHaveBeenCalledWith(`auth.login.success.title ${text}`, 'polite');

      arrive(true);
      await attempt;
    });

    it('ignores an attempt made while the administrator is taken home', async () => {
      await create();
      storeAnswers('authenticated', 'TENANT_ADMIN');

      let arrive: (done: boolean) => void = () => undefined;

      navigateByUrl.mockReturnValue(new Promise<boolean>(resolve => (arrive = resolve)));

      const attempt = facade.onSubmit(credentials);

      await vi.waitFor(() => expect(navigateByUrl).toHaveBeenCalled());
      await facade.onSubmit(credentials);

      expect(mockPocketBaseUserProfileStore.login).toHaveBeenCalledTimes(1);

      arrive(true);
      await attempt;
    });

    it('is ready for the next visit once the administrator is home', async () => {
      await create();
      storeAnswers('authenticated', 'TENANT_ADMIN');

      await facade.onSubmit(credentials);

      // The route keeps this instance: a later visit to the screen must find it as new.
      expect(facade.success()).toBeNull();
      expect(facade.isLoading()).toBe(false);
    });

    it('goes back to the address the visitor asked for', async () => {
      await create('/socis?estat=actiu');
      storeAnswers('authenticated', 'TENANT_ADMIN');

      await facade.onSubmit(credentials);

      expect(navigateByUrl).toHaveBeenCalledWith('/socis?estat=actiu');
    });

    it.each(['//evil.example', 'https://evil.example/', '/accedir'])(
      'never follows the return address %s',
      async returnUrl => {
        await create(returnUrl);
        storeAnswers('authenticated', 'TENANT_ADMIN');

        await facade.onSubmit(credentials);

        expect(navigateByUrl).toHaveBeenCalledWith('/tauler');
      }
    );
  });
});
