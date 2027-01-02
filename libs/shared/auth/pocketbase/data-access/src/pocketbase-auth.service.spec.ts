import { TestBed } from '@angular/core/testing';
import { POCKETBASE_INSTANCE } from '@plastik/core/api-pocketbase';
import { mockPocketBase } from '@plastik/core/api-pocketbase/testing';
import { POCKETBASE_ENVIRONMENT } from '@plastik/core/environments';
import PocketBase, { BaseAuthStore } from 'pocketbase';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PocketBaseAuthService } from './pocketbase-auth.service';

describe('PocketBaseAuthService', () => {
  let service: PocketBaseAuthService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        PocketBaseAuthService,
        { provide: POCKETBASE_INSTANCE, useValue: mockPocketBase },
        { provide: POCKETBASE_ENVIRONMENT, useValue: { production: false, environment: 'test' } },
      ],
    });
    service = TestBed.inject(PocketBaseAuthService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should call authWithPassword on login', async () => {
    const result = await service.login('test@test.com', 'password');

    expect(mockPocketBase.collection).toHaveBeenCalledWith('users');
    expect(result.record).toEqual({ id: '123', email: 'test@test.com' });
  });

  it('should request a one-time code and return its id', async () => {
    const otpId = await service.requestOtp('test@test.com');

    expect(mockPocketBase.collection('users').requestOTP).toHaveBeenCalledWith('test@test.com');
    expect(otpId).toBe('test-otp-id');
  });

  it('should authenticate with the one-time code and the pending login id', async () => {
    const result = await service.loginWithOtp('test-otp-id', '12345678', 'test-mfa-id');

    expect(mockPocketBase.collection('users').authWithOTP).toHaveBeenCalledWith(
      'test-otp-id',
      '12345678',
      { mfaId: 'test-mfa-id' }
    );
    expect(result.record).toEqual({ id: '123', email: 'test@test.com' });
  });

  it('should call clear on logout', () => {
    service.logout();
    expect(mockPocketBase.authStore.clear).toHaveBeenCalled();
  });

  it('should call update and authRefresh on convertTrialToActive', async () => {
    mockPocketBase
      .collection('users')
      .update.mockResolvedValueOnce({ id: '123', email: 'test@test.com' });

    const result = await service.convertTrialToActive('123');

    expect(mockPocketBase.collection).toHaveBeenCalledWith('users');
    expect(mockPocketBase.collection('users').update).toHaveBeenCalledWith('123', {
      membershipStatus: 'ACTIVE',
      trialEndsAt: null,
    });
    expect(mockPocketBase.collection('users').authRefresh).toHaveBeenCalled();
    expect(result).toEqual({ id: '123', email: 'test@test.com' });
  });

  it('should update password fields and re-authenticate on changePassword', async () => {
    const usersCollection = mockPocketBase.collection('users');

    const result = await service.changePassword('123', 'test@test.com', {
      oldPassword: 'test-current-pw',
      password: 'test-new-pw',
      passwordConfirm: 'test-new-pw',
    });

    expect(mockPocketBase.send).toHaveBeenCalledWith('/api/collections/users/records/123', {
      method: 'PATCH',
      body: {
        oldPassword: 'test-current-pw',
        password: 'test-new-pw',
        passwordConfirm: 'test-new-pw',
      },
    });
    expect(usersCollection.authWithPassword).toHaveBeenCalledWith('test@test.com', 'test-new-pw');
    expect(result.record).toEqual({ id: '123', email: 'test@test.com' });
  });

  it('should not re-authenticate on changePassword when the session is of another user', async () => {
    const usersCollection = mockPocketBase.collection('users');

    usersCollection.authWithPassword.mockClear();

    expect(
      await service.changePassword('456', 'other@test.com', {
        oldPassword: 'test-current-pw',
        password: 'test-new-pw',
        passwordConfirm: 'test-new-pw',
      })
    ).toBeNull();
    expect(usersCollection.authWithPassword).not.toHaveBeenCalled();
  });

  it('should return authModel', () => {
    expect(service.authModel).toEqual({ id: '123', email: 'test@test.com' });
    mockPocketBase.authStore.record = null as unknown as Record<string, unknown>;
    expect(service.authModel).toBeNull();
  });
});

describe('PocketBaseAuthService — password change with the real SDK', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('keeps the user signed in when the server says that the change ends their tokens', async () => {
    const tokenOf = (id: string): string =>
      `header.${btoa(JSON.stringify({ id, exp: Math.floor(Date.now() / 1000) + 3600 }))}.signature`;
    const record = { id: 'u1', collectionId: 'users', collectionName: 'users' };
    const renewed = tokenOf('renewed');
    const answers = [
      { ...record, tokenKeyChanged: true },
      { token: renewed, record },
    ];

    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(JSON.stringify(answers.shift())))
    );
    const pocketBase = new PocketBase('http://app.test', new BaseAuthStore());

    pocketBase.autoAuthRefresh(false);
    pocketBase.authStore.save(tokenOf('first'), record);
    TestBed.configureTestingModule({
      providers: [{ provide: POCKETBASE_INSTANCE, useValue: pocketBase }],
    });
    const service = TestBed.inject(PocketBaseAuthService);
    const tokens: string[] = [];

    service.onSessionChange(() => tokens.push(service.token));
    const session = await service.changePassword('u1', 'member@example.test', {
      oldPassword: 'test-current-pw',
      password: 'test-new-pw',
      passwordConfirm: 'test-new-pw',
    });

    expect(session?.token).toBe(renewed);
    // One change, to the new session: an empty one in between would send the app to the login.
    expect(tokens).toEqual([renewed]);
  });
});

describe('PocketBaseAuthService — loggedIn', () => {
  /**
   * Build the service around an auth store that can change and say so, as the SDK one does.
   * @param {boolean} isValid Whether the session is valid when the service is created.
   * @returns {object} The service, the mutable session state and the registered change listeners.
   */
  function setup(isValid: boolean) {
    const session = { isValid };
    const listeners: (() => void)[] = [];
    const unsubscribe = vi.fn();

    TestBed.configureTestingModule({
      providers: [
        PocketBaseAuthService,
        {
          provide: POCKETBASE_INSTANCE,
          useValue: {
            authStore: {
              get isValid() {
                return session.isValid;
              },
              onChange: (listener: () => void) => {
                listeners.push(listener);

                return unsubscribe;
              },
            },
          },
        },
      ],
    });

    return { service: TestBed.inject(PocketBaseAuthService), session, listeners, unsubscribe };
  }

  it('starts from the session the SDK holds', () => {
    expect(setup(true).service.loggedIn()).toBe(true);
  });

  it('follows the auth store when it reports a change', () => {
    const { service, session, listeners } = setup(false);

    expect(service.loggedIn()).toBe(false);

    session.isValid = true;
    listeners.forEach(listener => listener());

    expect(service.loggedIn()).toBe(true);

    session.isValid = false;
    listeners.forEach(listener => listener());

    expect(service.loggedIn()).toBe(false);
  });

  it('onSessionChange calls back on every change of the auth store until it is stopped', () => {
    const { service, session, listeners, unsubscribe } = setup(true);
    const onChange = vi.fn();
    const stop = service.onSessionChange(onChange);

    listeners.forEach(listener => listener());
    expect(onChange).toHaveBeenCalledTimes(1);

    session.isValid = false;
    listeners.forEach(listener => listener());
    expect(onChange).toHaveBeenCalledTimes(2);

    stop();
    expect(unsubscribe).toHaveBeenCalledOnce();
  });

  it('refreshLoggedIn reads the session again when nothing reported a change', () => {
    const { service, session } = setup(true);

    expect(service.loggedIn()).toBe(true);

    session.isValid = false;

    expect(service.loggedIn()).toBe(true);
    expect(service.refreshLoggedIn()).toBe(false);
    expect(service.loggedIn()).toBe(false);
  });

  it('stops listening when it is destroyed', () => {
    const { unsubscribe } = setup(false);

    TestBed.resetTestingModule();

    expect(unsubscribe).toHaveBeenCalledTimes(1);
  });
});
