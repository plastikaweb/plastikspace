import { TestBed } from '@angular/core/testing';
import { getState } from '@ngrx/signals';
import { POCKETBASE_INSTANCE } from '@plastik/core/api-pocketbase';
import {
  PocketBaseUserFiscalProfile,
  UserContactForm,
  UserFiscalProfileForm,
} from '@plastik/core/entities';
import { StoreNotificationService } from '@plastik/shared/notification/data-access';
import { PocketBaseUserAddressService } from '@plastik/shared/pocketbase-user-addresses';
import { PocketBaseUserFiscalProfileService } from '@plastik/shared/pocketbase-user-fiscal-profiles';
import { ClientResponseError } from 'pocketbase';
import { defer, of, Subject, throwError } from 'rxjs';
import { pocketBaseUserProfileStore } from './pocketbase-user-profile.store';

/**
 * Stands in for `authStore.onChange` where a test never changes the session.
 * @returns {() => void} The unsubscribe callback the SDK would hand back.
 */
const onChange = (): (() => void) => () => undefined;

/**
 * The error the SDK throws when PocketBase refuses one field: its own class, which reads the body through a getter.
 * @param {string} field The name of the field.
 * @param {string} code The reason PocketBase gives.
 * @returns {ClientResponseError} The error.
 */
function refusedField(field: string, code: string): ClientResponseError {
  const response = Object.fromEntries([['data', { [field]: { code } }]]);

  return new ClientResponseError({ status: 400, response });
}

describe('pocketBaseUserProfileStore — checkAuth', () => {
  /** What listens to the auth store: call them to report a change, as the SDK does. */
  const listeners: (() => void)[] = [];

  /**
   * Configure the testing module around an auth store the test can change afterwards.
   * @param {object} authStore The mocked PocketBase authStore state.
   * @param {boolean} authStore.isValid Whether the mocked session is valid.
   * @param {unknown} authStore.record The mocked authenticated user record.
   * @returns {object} The injected user profile store instance.
   */
  function setup(authStore: { isValid: boolean; record: unknown }) {
    listeners.length = 0;
    TestBed.configureTestingModule({
      providers: [
        {
          provide: POCKETBASE_INSTANCE,
          useValue: {
            collection: () => ({}),
            authStore: {
              onChange: (listener: () => void) => {
                listeners.push(listener);

                return () => undefined;
              },
              get isValid() {
                return authStore.isValid;
              },
              get record() {
                return authStore.record;
              },
            },
          },
        },
        { provide: StoreNotificationService, useValue: { create: vi.fn() } },
        {
          provide: PocketBaseUserAddressService,
          useValue: { getFullList: () => of([{ id: 'a1', address: 'Carrer Major 1' }]) },
        },
        { provide: PocketBaseUserFiscalProfileService, useValue: {} },
      ],
    });

    return TestBed.inject(pocketBaseUserProfileStore);
  }

  it('sees a session that appeared after the store first looked', () => {
    const authStore: { isValid: boolean; record: unknown } = { isValid: false, record: null };
    const store = setup(authStore);

    expect(store.isAuthenticated()).toBe(false);

    authStore.isValid = true;
    authStore.record = { id: 'u1', role: 'TENANT_ADMIN' };
    store.checkAuth();

    expect(store.isAuthenticated()).toBe(true);
    expect(store.user()?.id).toBe('u1');
  });

  it('sees that a session is gone, with no change event (an expired token)', () => {
    const authStore: { isValid: boolean; record: unknown } = {
      isValid: true,
      record: { id: 'u1', role: 'TENANT_ADMIN' },
    };
    const store = setup(authStore);

    expect(store.isAuthenticated()).toBe(true);

    authStore.isValid = false;
    store.checkAuth();

    expect(store.isAuthenticated()).toBe(false);
    expect(store.user()).toBeNull();
  });

  it('forgets everything about the user when the client drops the session', async () => {
    const authStore: { isValid: boolean; record: unknown } = {
      isValid: true,
      record: { id: 'u1', role: 'PARTNER' },
    };
    const store = setup(authStore);

    await store.getUserAddresses();
    expect(store.addresses()).toHaveLength(1);

    authStore.isValid = false;
    authStore.record = null;
    listeners.forEach(listener => listener());

    expect(store.isAuthenticated()).toBe(false);
    expect(store.user()).toBeNull();
    expect(store.addresses()).toEqual([]);
    expect(store.addressesLoaded()).toBe(false);
  });

  it('ends the session when another tab replaces it, and only checkAuth opens the new one', async () => {
    const authStore: { isValid: boolean; record: unknown } = {
      isValid: true,
      record: { id: 'u1', role: 'PARTNER' },
    };
    const store = setup(authStore);

    await store.getUserAddresses();
    authStore.record = { id: 'u2', role: 'PARTNER' };
    listeners.forEach(listener => listener());

    // The page on screen is still the one of the first user: a form they left open must not save for the second.
    expect(store.isAuthenticated()).toBe(false);
    expect(store.user()).toBeNull();
    expect(store.addresses()).toEqual([]);
    expect(store.addressesLoaded()).toBe(false);

    store.checkAuth();

    expect(store.isAuthenticated()).toBe(true);
    expect(store.user()?.id).toBe('u2');
  });

  it('keeps the session, with what it loaded, when the auth store gets a new token of the same user', async () => {
    const authStore: { isValid: boolean; record: unknown } = {
      isValid: true,
      record: { id: 'u1', role: 'PARTNER' },
    };
    const store = setup(authStore);

    await store.getUserAddresses();
    authStore.record = { id: 'u1', role: 'PARTNER' };
    listeners.forEach(listener => listener());

    expect(store.isAuthenticated()).toBe(true);
    expect(store.addresses()).toHaveLength(1);
  });

  it('does not open a session because the auth store got a token: login checks the role first', () => {
    const authStore: { isValid: boolean; record: unknown } = { isValid: false, record: null };
    const store = setup(authStore);

    authStore.isValid = true;
    authStore.record = { id: 'u1', role: 'PARTNER' };
    listeners.forEach(listener => listener());

    expect(store.isAuthenticated()).toBe(false);
  });
});

describe('pocketBaseUserProfileStore \u2014 email change', () => {
  const requestEmailChange = vi.fn();
  const confirmEmailChange = vi.fn();
  const update = vi.fn();
  const createNotification = vi.fn();
  const usersCollection = { requestEmailChange, confirmEmailChange, update, authRefresh: vi.fn() };

  /**
   * Configure the testing module with mocked dependencies and return the store instance.
   * @param {object} [authStore] The mocked PocketBase authStore state.
   * @param {boolean} authStore.isValid Whether the mocked session is valid.
   * @param {unknown} [authStore.record] The mocked authenticated user record.
   * @returns {object} The injected user profile store instance.
   */
  function setup(authStore: { isValid: boolean; record?: unknown } = { isValid: false }) {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: POCKETBASE_INSTANCE,
          useValue: { collection: () => usersCollection, authStore: { onChange, ...authStore } },
        },
        { provide: StoreNotificationService, useValue: { create: createNotification } },
        { provide: PocketBaseUserAddressService, useValue: {} },
        { provide: PocketBaseUserFiscalProfileService, useValue: {} },
      ],
    });

    return TestBed.inject(pocketBaseUserProfileStore);
  }

  beforeEach(() => {
    createNotification.mockClear();
    update.mockClear();
  });

  it('requestEmailChange delegates to pb and returns true on success', async () => {
    requestEmailChange.mockResolvedValueOnce(true);
    const store = setup({ isValid: true, record: { id: 'u1' } });
    const ok = await store.requestEmailChange('new@mail.com');

    expect(requestEmailChange).toHaveBeenCalledWith('new@mail.com');
    expect(ok).toBe(true);
    expect(createNotification).toHaveBeenCalledWith(
      'profile.accessSecurity.success.requested',
      'success'
    );
  });

  it('requestEmailChange returns false on error and shows the generic toast', async () => {
    requestEmailChange.mockRejectedValueOnce(new Error('boom'));
    const store = setup({ isValid: true, record: { id: 'u1' } });

    expect(await store.requestEmailChange('new@mail.com')).toBe(false);
    expect(createNotification).toHaveBeenCalledWith(
      'profile.accessSecurity.error.requested',
      'error'
    );
  });

  it('requestEmailChange maps the 400 invalid-new-email response to its own toast', async () => {
    requestEmailChange.mockRejectedValueOnce(
      refusedField('newEmail', 'validation_invalid_new_email')
    );
    const store = setup({ isValid: true, record: { id: 'u1' } });

    expect(await store.requestEmailChange('used@mail.com')).toBe(false);
    expect(createNotification).toHaveBeenCalledWith(
      'profile.accessSecurity.error.invalidNewEmail',
      'error'
    );
  });

  it('confirmEmailChange delegates token+password and returns true on success', async () => {
    confirmEmailChange.mockResolvedValueOnce(true);
    const store = setup();
    const ok = await store.confirmEmailChange({ token: 'tok', password: 'pw' });

    expect(confirmEmailChange).toHaveBeenCalledWith('tok', 'pw');
    expect(ok).toBe(true);
  });

  it('confirmEmailChange returns false on error', async () => {
    confirmEmailChange.mockRejectedValueOnce(new Error('bad token'));
    const store = setup();

    expect(await store.confirmEmailChange({ token: 'tok', password: 'pw' })).toBe(false);
  });

  it('updateLanguage PATCHes users.language silently and updates the state', async () => {
    const record = { id: 'u1', email: 'old@mail.com', language: 'ca' };

    update.mockResolvedValueOnce({ ...record, language: 'es' });
    const store = setup({ isValid: true, record });

    expect(await store.updateLanguage('es')).toBe(true);
    expect(update).toHaveBeenCalledWith('u1', { language: 'es' });
    expect(store.user()?.language).toBe('es');
    expect(createNotification).not.toHaveBeenCalled();
  });

  it('updateLanguage no-ops when the language already matches', async () => {
    const record = { id: 'u1', email: 'old@mail.com', language: 'ca' };
    const store = setup({ isValid: true, record });

    expect(await store.updateLanguage('ca')).toBe(false);
    expect(update).not.toHaveBeenCalled();
  });
});

describe('pocketBaseUserProfileStore — password change', () => {
  const send = vi.fn();
  const authWithPassword = vi.fn();
  const createNotification = vi.fn();
  const usersCollection = { authWithPassword };
  const record = { id: 'u1', email: 'user@mail.com' };
  const changeData = {
    oldPassword: 'test-current-pw',
    password: 'test-new-pw',
    passwordConfirm: 'test-new-pw',
  };

  /**
   * Configure the testing module with mocked dependencies and return the store instance.
   * @param {object} [authStore] The mocked PocketBase authStore state.
   * @param {boolean} authStore.isValid Whether the mocked session is valid.
   * @param {unknown} [authStore.record] The mocked authenticated user record.
   * @returns {object} The injected user profile store instance.
   */
  function setup(authStore: { isValid: boolean; record?: unknown } = { isValid: true, record }) {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: POCKETBASE_INSTANCE,
          useValue: {
            send,
            collection: () => usersCollection,
            authStore: Object.assign(authStore, { onChange }),
          },
        },
        { provide: StoreNotificationService, useValue: { create: createNotification } },
        { provide: PocketBaseUserAddressService, useValue: {} },
        { provide: PocketBaseUserFiscalProfileService, useValue: {} },
      ],
    });

    return TestBed.inject(pocketBaseUserProfileStore);
  }

  beforeEach(() => {
    send.mockReset();
    authWithPassword.mockReset();
    createNotification.mockClear();
  });

  it('changePassword PATCHes the password fields, re-authenticates and keeps the session', async () => {
    send.mockResolvedValueOnce({ ...record });
    authWithPassword.mockResolvedValueOnce({ record: { ...record }, token: 'fresh-token' });
    const store = setup();

    expect(await store.changePassword(changeData)).toBe(true);
    expect(send).toHaveBeenCalledWith('/api/collections/users/records/u1', {
      method: 'PATCH',
      body: changeData,
    });
    expect(authWithPassword).toHaveBeenCalledWith('user@mail.com', 'test-new-pw');
    expect(store.isAuthenticated()).toBe(true);
    expect(store.user()?.id).toBe('u1');
    expect(createNotification).toHaveBeenCalledWith(
      'profile.accessSecurity.password.success.changed',
      'success'
    );
  });

  it('changePassword says it changed, with no new sign-in, when the session ended meanwhile', async () => {
    const authStore: { isValid: boolean; record?: unknown } = { isValid: true, record };
    const authStoreMock = {
      get isValid() {
        return authStore.isValid;
      },
      get record() {
        return authStore.record;
      },
    };
    const store = setup(authStoreMock);

    send.mockImplementationOnce(async () => {
      authStore.isValid = false;
      authStore.record = null;
      store.checkAuth();

      return { ...record };
    });

    expect(await store.changePassword(changeData)).toBe(true);
    expect(authWithPassword).not.toHaveBeenCalled();
    expect(store.isAuthenticated()).toBe(false);
    expect(store.user()).toBeNull();
    expect(createNotification).toHaveBeenCalledExactlyOnceWith(
      'profile.accessSecurity.password.success.changed',
      'success'
    );
  });

  it('changePassword maps the 400 invalid-old-password response to its own toast', async () => {
    send.mockRejectedValueOnce(refusedField('oldPassword', 'validation_invalid_old_password'));
    const store = setup();

    expect(await store.changePassword(changeData)).toBe(false);
    expect(authWithPassword).not.toHaveBeenCalled();
    expect(createNotification).toHaveBeenCalledWith(
      'profile.accessSecurity.password.error.invalidOldPassword',
      'error'
    );
  });

  it('changePassword returns false on generic error and shows the generic toast', async () => {
    send.mockRejectedValueOnce(new Error('boom'));
    const store = setup();

    expect(await store.changePassword(changeData)).toBe(false);
    expect(createNotification).toHaveBeenCalledWith(
      'profile.accessSecurity.password.error.changed',
      'error'
    );
  });
});

describe('pocketBaseUserProfileStore — fiscal profile', () => {
  const getFirstListItem = vi.fn();
  const create = vi.fn();
  const update = vi.fn();
  const createNotification = vi.fn();
  const fiscalProfileService = { getFirstListItem, create, update };
  const record = { id: 'u1', email: 'user@mail.com' };

  const fiscalProfileFixture: PocketBaseUserFiscalProfile = {
    id: 'fp1',
    collectionId: 'test-collection-id',
    collectionName: 'user_fiscal_profiles',
    created: new Date('2026-01-01'),
    updated: new Date('2026-01-01'),
    fiscalName: 'Test Fiscal SL',
    nif: '12345678Z',
    address: 'Carrer Test 1',
    city: 'Barcelona',
    zip: '08001',
    user: 'u1',
  };

  const formFixture: UserFiscalProfileForm = {
    fiscalName: 'Test Fiscal SL',
    nif: '12345678Z',
    address: 'Carrer Test 1',
    city: 'Barcelona',
    zip: '08001',
  };

  /**
   * Configure the testing module with mocked dependencies and return the store instance.
   * @param {object} [authStore] The mocked PocketBase authStore state.
   * @param {boolean} authStore.isValid Whether the mocked session is valid.
   * @param {unknown} [authStore.record] The mocked authenticated user record.
   * @returns {object} The injected user profile store instance.
   */
  function setup(authStore: { isValid: boolean; record?: unknown } = { isValid: true, record }) {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: POCKETBASE_INSTANCE,
          useValue: { collection: () => ({}), authStore: { onChange, ...authStore } },
        },
        { provide: StoreNotificationService, useValue: { create: createNotification } },
        { provide: PocketBaseUserAddressService, useValue: {} },
        { provide: PocketBaseUserFiscalProfileService, useValue: fiscalProfileService },
      ],
    });

    return TestBed.inject(pocketBaseUserProfileStore);
  }

  beforeEach(() => {
    getFirstListItem.mockReset();
    create.mockReset();
    update.mockReset();
    createNotification.mockClear();
  });

  it('getFiscalProfile stores the record and marks loaded', async () => {
    getFirstListItem.mockReturnValueOnce(of(fiscalProfileFixture));
    const store = setup();

    await store.getFiscalProfile();

    expect(getFirstListItem).toHaveBeenCalledWith('user="u1"');
    expect(store.fiscalProfile()).toEqual(fiscalProfileFixture);
    expect(store.fiscalProfileLoaded()).toBe(true);
  });

  it('getFiscalProfile treats a 404 as empty, not an error', async () => {
    getFirstListItem.mockReturnValueOnce(throwError(() => ({ status: 404 })));
    const store = setup();

    await store.getFiscalProfile();

    expect(store.fiscalProfile()).toBeNull();
    expect(store.fiscalProfileLoaded()).toBe(true);
  });

  it('saveFiscalProfile creates when none exists and normalizes the nif', async () => {
    const created = { ...fiscalProfileFixture };

    create.mockReturnValueOnce(of(created));
    const store = setup();

    const ok = await store.saveFiscalProfile({ ...formFixture, nif: ' 12345678z ' });

    expect(ok).toBe(true);
    expect(create).toHaveBeenCalledWith(expect.objectContaining({ nif: '12345678Z', user: 'u1' }));
    expect(store.fiscalProfile()).toEqual(created);
    expect(createNotification).toHaveBeenCalledWith('profile.fiscalData.success.save', 'success');
  });

  it('saveFiscalProfile updates when a profile exists', async () => {
    getFirstListItem.mockReturnValueOnce(of(fiscalProfileFixture));
    const store = setup();

    await store.getFiscalProfile();

    const updated = { ...fiscalProfileFixture, fiscalName: 'Updated SL' };

    update.mockReturnValueOnce(of(updated));

    const ok = await store.saveFiscalProfile(formFixture);

    expect(ok).toBe(true);
    expect(update).toHaveBeenCalledWith(
      'fp1',
      expect.objectContaining({ nif: '12345678Z', user: 'u1' })
    );
    expect(store.fiscalProfile()).toEqual(updated);
  });
});

describe('pocketBaseUserProfileStore — a session that ends with the request in flight', () => {
  const address = { id: 'a1', address: 'Carrer Test 1', default: true };
  const session: { isValid: boolean; record: unknown } = { isValid: true, record: null };
  const listeners: (() => void)[] = [];
  let endsSession: boolean;

  /**
   * A request the server refuses. The client drops the session, if it has to, before the caller
   * hears of the error, as `pocketBaseFactory` does.
   * @returns {object} The failing request.
   */
  const refused = () =>
    defer(() => {
      if (endsSession) {
        session.isValid = false;
        session.record = null;
        listeners.forEach(listener => listener());
      }

      return throwError(() => ({ status: 401 }));
    });

  /**
   * Configure the testing module with an open session and services that refuse every write.
   * @returns {object} The injected user profile store instance.
   */
  function setup() {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: POCKETBASE_INSTANCE,
          useValue: {
            collection: () => ({}),
            authStore: {
              onChange: (listener: () => void) => {
                listeners.push(listener);

                return () => undefined;
              },
              get isValid() {
                return session.isValid;
              },
              get record() {
                return session.record;
              },
            },
          },
        },
        { provide: StoreNotificationService, useValue: { create: vi.fn() } },
        {
          provide: PocketBaseUserAddressService,
          useValue: { getFullList: () => of([address]), create: refused, update: refused },
        },
        { provide: PocketBaseUserFiscalProfileService, useValue: { getFirstListItem: refused } },
      ],
    });

    return TestBed.inject(pocketBaseUserProfileStore);
  }

  beforeEach(() => {
    endsSession = true;
    listeners.length = 0;
    session.isValid = true;
    session.record = { id: 'u1', role: 'PARTNER' };
  });

  const form = { address: 'Carrer Test 2', default: false } as UserContactForm;

  it.each([
    ['createAddress', (store: ReturnType<typeof setup>) => store.createAddress(form)],
    ['updateAddress', (store: ReturnType<typeof setup>) => store.updateAddress('a1', form)],
  ])('%s does not bring the addresses back', async (_name, save) => {
    const store = setup();

    await store.getUserAddresses();

    expect(await save(store)).toBe(false);
    expect(store.isAuthenticated()).toBe(false);
    expect(store.addresses()).toEqual([]);
    expect(store.isLoading()).toBe(false);
  });

  it.each([
    ['createAddress', (store: ReturnType<typeof setup>) => store.createAddress(form)],
    ['updateAddress', (store: ReturnType<typeof setup>) => store.updateAddress('a1', form)],
  ])('%s goes back to the saved addresses when the session stays open', async (_name, save) => {
    endsSession = false;
    const store = setup();

    await store.getUserAddresses();

    expect(await save(store)).toBe(false);
    expect(store.addresses()).toEqual([address]);
    expect(store.isLoading()).toBe(false);
  });

  it('getFiscalProfile leaves the profile to load again after the next sign-in', async () => {
    const store = setup();

    await store.getFiscalProfile();

    expect(store.isAuthenticated()).toBe(false);
    expect(store.fiscalProfileLoaded()).toBe(false);
  });
});

describe('pocketBaseUserProfileStore — a session of another user', () => {
  const authWithPassword = vi.fn();
  const authWithOTP = vi.fn();
  const getFullList = vi.fn();
  const getFirstListItem = vi.fn();
  const createNotification = vi.fn();
  /** Every write of a member, in the services and in the users collection, waits for this answer. */
  const write = vi.fn();
  const session: { isValid: boolean; record: unknown } = { isValid: false, record: null };
  const credentials = { email: 'soci@mail.com', password: 'test-password' };
  const member = { id: 'u1', role: 'PARTNER' };
  const otherMember = { id: 'u2', role: 'PARTNER' };

  /**
   * The addresses the API answers with: those of the user in the filter, none for a guest.
   * @param {object} options The options of the request.
   * @param {string} options.filter The PocketBase filter.
   * @returns {object[]} The addresses.
   */
  const addressesFor = ({ filter }: { filter: string }) =>
    ['u1', 'u2'].filter(id => filter.includes(`"${id}"`)).map(id => ({ id: `address-${id}` }));

  /**
   * Configure the testing module with services that answer according to the user.
   * @returns {object} The injected user profile store instance.
   */
  function setup() {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: POCKETBASE_INSTANCE,
          useValue: {
            collection: () => ({
              authWithPassword,
              authWithOTP,
              authRefresh: vi.fn(),
              requestEmailChange: write,
              requestOTP: () => Promise.resolve({ otpId: 'test-otp' }),
              update: write,
            }),
            send: write,
            authStore: {
              onChange,
              clear: vi.fn(),
              get isValid() {
                return session.isValid;
              },
              get record() {
                return session.record;
              },
            },
          },
        },
        { provide: StoreNotificationService, useValue: { create: createNotification } },
        {
          provide: PocketBaseUserAddressService,
          useValue: {
            getFullList,
            create: () => defer(write),
            delete: () => defer(write),
            update: () => defer(write),
          },
        },
        {
          provide: PocketBaseUserFiscalProfileService,
          useValue: {
            getFirstListItem,
            create: () => defer(write),
            update: () => defer(write),
          },
        },
      ],
    });

    return TestBed.inject(pocketBaseUserProfileStore);
  }

  /** What the services throw when the SDK cancels a request because a newer one has the same key. */
  const cancelled = { code: 0, originalError: { isAbort: true } };

  /**
   * Put a session in the auth store, as a sign-in in another tab does.
   * @param {unknown} record The user of the session.
   */
  function replaceSession(record: unknown): void {
    session.isValid = true;
    session.record = record;
  }

  beforeEach(() => {
    session.isValid = false;
    session.record = null;
    createNotification.mockClear();
    write.mockReset();
    authWithPassword.mockReset().mockResolvedValue({ record: member });
    authWithOTP.mockReset().mockResolvedValue({ record: member });
    getFullList.mockReset().mockImplementation(options => of(addressesFor(options)));
    getFirstListItem.mockReset().mockReturnValue(of({ id: 'fiscal-u1' }));
  });

  it('login leaves the addresses to load when a guest had loaded an empty list', async () => {
    const store = setup();

    await store.getUserAddresses();
    expect(store.addressesLoaded()).toBe(true);

    await store.login(credentials);

    expect(store.user()?.id).toBe('u1');
    expect(store.addressesLoaded()).toBe(false);
  });

  it('verifyLoginCode leaves the addresses to load when a guest had loaded an empty list', async () => {
    const store = setup();

    await store.getUserAddresses();
    authWithPassword.mockRejectedValueOnce({ status: 401, response: { mfaId: 'test-mfa' } });
    await store.login(credentials);
    await store.requestLoginCode();

    expect(await store.verifyLoginCode('12345678')).toBe('authenticated');
    expect(store.addressesLoaded()).toBe(false);
  });

  it('checkAuth leaves the addresses to load when the guest signed in from another tab', async () => {
    const store = setup();

    await store.getUserAddresses();
    replaceSession(member);
    store.checkAuth();

    expect(store.isAuthenticated()).toBe(true);
    expect(store.addressesLoaded()).toBe(false);
  });

  it('checkAuth forgets the data of a member when another one signed in from another tab', async () => {
    replaceSession(member);
    const store = setup();

    await store.getUserAddresses();
    await store.getFiscalProfile();
    expect(store.addresses()).toEqual([{ id: 'address-u1' }]);
    expect(store.fiscalProfile()).toEqual({ id: 'fiscal-u1' });

    replaceSession(otherMember);
    store.checkAuth();

    expect(store.user()?.id).toBe('u2');
    expect(store.addresses()).toEqual([]);
    expect(store.addressesLoaded()).toBe(false);
    expect(store.fiscalProfile()).toBeNull();
    expect(store.fiscalProfileLoaded()).toBe(false);
  });

  it('checkAuth keeps the loaded data while the member is the same', async () => {
    replaceSession(member);
    const store = setup();

    await store.getUserAddresses();
    await store.getFiscalProfile();
    replaceSession({ ...member, name: 'New name' });
    store.checkAuth();

    expect(store.user()?.name).toBe('New name');
    expect(store.addresses()).toEqual([{ id: 'address-u1' }]);
    expect(store.addressesLoaded()).toBe(true);
    expect(store.fiscalProfileLoaded()).toBe(true);
  });

  it('getUserAddresses asks again when a member signs in before the guest gets the answer', async () => {
    const guestAnswer = new Subject<unknown[]>();
    const store = setup();

    getFullList.mockReturnValueOnce(guestAnswer);
    const loading = store.getUserAddresses();

    await store.login(credentials);
    guestAnswer.next([]);
    guestAnswer.complete();
    await loading;

    expect(getFullList).toHaveBeenCalledTimes(2);
    expect(store.addresses()).toEqual([{ id: 'address-u1' }]);
    expect(store.addressesLoaded()).toBe(true);
    expect(store.isLoading()).toBe(false);
  });

  it('getFiscalProfile drops the answer when it arrives in the session of another member', async () => {
    const answer = new Subject<unknown>();

    replaceSession(member);
    const store = setup();

    getFirstListItem.mockReturnValueOnce(answer);
    const loading = store.getFiscalProfile();

    replaceSession(otherMember);
    store.checkAuth();
    answer.next({ id: 'fiscal-u1' });
    answer.complete();
    await loading;

    expect(store.fiscalProfile()).toBeNull();
    expect(store.fiscalProfileLoaded()).toBe(false);
  });

  it('getUserAddresses says nothing when the next member cancels the request', async () => {
    const answer = new Subject<unknown[]>();

    replaceSession(member);
    const store = setup();

    getFullList.mockReturnValueOnce(answer);
    const loading = store.getUserAddresses();

    replaceSession(otherMember);
    store.checkAuth();
    await store.getUserAddresses();
    answer.error(cancelled);
    await loading;

    expect(store.addresses()).toEqual([{ id: 'address-u2' }]);
    expect(store.addressesLoaded()).toBe(true);
    expect(createNotification).not.toHaveBeenCalled();
  });

  it('getUserAddresses says that the addresses failed, until a new request loads them', async () => {
    replaceSession(member);
    const store = setup();

    getFullList.mockReturnValueOnce(throwError(() => ({ code: 400 })));
    await store.getUserAddresses();

    expect(store.hasAddressesError()).toBe(true);
    expect(store.addressesLoaded()).toBe(false);
    expect(store.isLoading()).toBe(false);
    expect(store.areAddressesSettled()).toBe(true);
    // The page says it, so a notification would say it twice.
    expect(createNotification).not.toHaveBeenCalled();

    const retrying = store.getUserAddresses();

    // Cleared at once: who waits for the answer must not read the failure of the request before.
    expect(store.hasAddressesError()).toBe(false);
    expect(store.areAddressesSettled()).toBe(false);
    await retrying;

    expect(store.hasAddressesError()).toBe(false);
    expect(store.addressesLoaded()).toBe(true);
    expect(store.addresses()).toEqual([{ id: 'address-u1' }]);
  });

  it('getUserAddresses leaves a cancelled request to the one that replaced it', async () => {
    const answers = [new Subject<unknown[]>(), new Subject<unknown[]>()];

    replaceSession(member);
    const store = setup();

    getFullList.mockReturnValueOnce(answers[0]).mockReturnValueOnce(answers[1]);
    const loading = [store.getUserAddresses(), store.getUserAddresses()];

    answers[0].error(cancelled);
    await loading[0];

    expect(store.hasAddressesError()).toBe(false);
    expect(store.isLoading()).toBe(true);
    expect(createNotification).not.toHaveBeenCalled();

    answers[1].next([{ id: 'address-u1' }]);
    answers[1].complete();
    await loading[1];

    expect(store.addressesLoaded()).toBe(true);
  });

  it('getUserAddresses asks again when the request fails after another member signed in', async () => {
    const answer = new Subject<unknown[]>();

    replaceSession(member);
    const store = setup();

    getFullList.mockReturnValueOnce(answer);
    const loading = store.getUserAddresses();

    replaceSession(otherMember);
    store.checkAuth();
    answer.error({ code: 400 });
    await loading;

    expect(store.addresses()).toEqual([{ id: 'address-u2' }]);
    expect(store.addressesLoaded()).toBe(true);
    expect(store.hasAddressesError()).toBe(false);
    expect(createNotification).not.toHaveBeenCalled();
  });

  it('checkAuth forgets that the addresses of the previous member failed', async () => {
    replaceSession(member);
    const store = setup();

    getFullList.mockReturnValueOnce(throwError(() => ({ code: 400 })));
    await store.getUserAddresses();
    replaceSession(otherMember);
    store.checkAuth();

    expect(store.hasAddressesError()).toBe(false);
  });

  describe('with a write in flight', () => {
    type Store = ReturnType<typeof setup>;

    const contact = { name: 'Soci', address: 'Carrer Major 1', default: true } as UserContactForm;
    const passwords = { oldPassword: 'old-pw', password: 'new-pw', passwordConfirm: 'new-pw' };
    const writes: [string, (store: Store) => Promise<boolean>][] = [
      ['requestEmailChange', store => store.requestEmailChange('new@mail.com')],
      ['changePassword', store => store.changePassword(passwords)],
      ['updateAvatar', store => store.updateAvatar(new File([], 'avatar.png'))],
      ['deleteAvatar', store => store.deleteAvatar()],
      ['updateProfile', store => store.updateProfile({ name: 'Soci', phone: '600000000' })],
      ['updateLanguage', store => store.updateLanguage('es')],
      ['convertTrialToActive', store => store.convertTrialToActive()],
      ['createAddress', store => store.createAddress(contact)],
      ['deleteAddress', store => store.deleteAddress('address-u2')],
      ['updateAddress', store => store.updateAddress('address-u2', contact)],
      ['setDefaultAddress', store => store.setDefaultAddress('address-u1')],
      [
        'saveFiscalProfile',
        store =>
          store.saveFiscalProfile({ fiscalName: 'Soci', nif: '1a' } as UserFiscalProfileForm),
      ],
    ];

    /**
     * Starts a write of the first member and puts the second one, with their data loaded, in the session.
     * @param {(store: Store) => Promise<boolean>} call The write.
     * @returns {Promise<object>} The store, the pending write and how to end it.
     */
    async function startAndReplace(call: (store: Store) => Promise<boolean>) {
      let succeed: (record: unknown) => void = () => undefined;
      let fail: (error: unknown) => void = () => undefined;

      write.mockReturnValue(
        new Promise((resolve, reject) => {
          succeed = resolve;
          fail = reject;
        })
      );
      replaceSession({ ...member, email: 'soci@mail.com' });
      const store = setup();
      const pending = call(store);

      replaceSession(otherMember);
      store.checkAuth();
      expect(store.isLoading()).toBe(false);
      await store.getUserAddresses();
      await store.getFiscalProfile();

      return { store, pending, succeed, fail, before: getState(store) };
    }

    it.each(writes)('%s sends nothing when the session has ended before it', async (_, call) => {
      const store = setup();

      // The token of another member may already be in the auth store.
      replaceSession(otherMember);

      expect(await call(store)).toBe(false);
      expect(write).not.toHaveBeenCalled();
    });

    it.each(writes)('%s changes nothing of the new member when it succeeds', async (_, call) => {
      const { store, pending, succeed, before } = await startAndReplace(call);

      succeed({ id: 'u1', name: 'Soci' });

      expect(await pending).toBe(false);
      expect(getState(store)).toEqual(before);
      expect(createNotification).not.toHaveBeenCalled();
      expect(authWithPassword).not.toHaveBeenCalled();
    });

    it.each(writes)('%s changes nothing of the new member when it fails', async (_, call) => {
      const { store, pending, fail, before } = await startAndReplace(call);

      fail({ status: 400 });

      expect(await pending).toBe(false);
      expect(getState(store)).toEqual(before);
      expect(createNotification).not.toHaveBeenCalled();
    });
  });
});

describe('pocketBaseUserProfileStore — login and roles', () => {
  const authWithPassword = vi.fn();
  const clear = vi.fn();
  const createNotification = vi.fn();
  const usersCollection = { authWithPassword };
  const credentials = { email: 'admin@mail.com', password: 'test-password' };

  /**
   * Configure the testing module with mocked dependencies and return the store instance.
   * @param {object} [authStore] The mocked PocketBase authStore state.
   * @param {boolean} authStore.isValid Whether the mocked session is valid.
   * @param {unknown} [authStore.record] The mocked authenticated user record.
   * @returns {object} The injected user profile store instance.
   */
  function setup(authStore: { isValid: boolean; record?: unknown } = { isValid: false }) {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: POCKETBASE_INSTANCE,
          useValue: {
            collection: () => usersCollection,
            authStore: { onChange, ...authStore, clear },
          },
        },
        { provide: StoreNotificationService, useValue: { create: createNotification } },
        { provide: PocketBaseUserAddressService, useValue: {} },
        { provide: PocketBaseUserFiscalProfileService, useValue: {} },
      ],
    });

    return TestBed.inject(pocketBaseUserProfileStore);
  }

  beforeEach(() => {
    authWithPassword.mockReset();
    clear.mockClear();
    createNotification.mockClear();
  });

  it('restores the session with its role on init and never clears it', () => {
    const store = setup({ isValid: true, record: { id: 'u1', role: 'TENANT_ADMIN' } });

    expect(store.isAuthenticated()).toBe(true);
    expect(store.isTenantAdmin()).toBe(true);
    expect(store.isGlobalAdmin()).toBe(false);
    expect(clear).not.toHaveBeenCalled();
  });

  it('exposes isGlobalAdmin for a platform administrator', () => {
    const store = setup({ isValid: true, record: { id: 'u1', role: 'GLOBAL_ADMIN' } });

    expect(store.isGlobalAdmin()).toBe(true);
    expect(store.isTenantAdmin()).toBe(false);
  });

  it('reports no admin role for a partner or without a session', () => {
    expect(setup({ isValid: true, record: { id: 'u1', role: 'PARTNER' } }).isTenantAdmin()).toBe(
      false
    );
    TestBed.resetTestingModule();

    const store = setup();

    expect(store.isTenantAdmin()).toBe(false);
    expect(store.isGlobalAdmin()).toBe(false);
  });

  it('login resolves "authenticated" and stores the user', async () => {
    authWithPassword.mockResolvedValueOnce({ record: { id: 'u1', role: 'PARTNER' } });
    const store = setup();

    expect(await store.login(credentials)).toBe('authenticated');
    expect(authWithPassword).toHaveBeenCalledWith(credentials.email, credentials.password);
    expect(store.isAuthenticated()).toBe(true);
    expect(store.user()).toEqual({ id: 'u1', role: 'PARTNER' });
    expect(store.isLoading()).toBe(false);
    expect(createNotification).not.toHaveBeenCalled();
  });

  it('login accepts a role inside allowedRoles', async () => {
    authWithPassword.mockResolvedValueOnce({ record: { id: 'u1', role: 'TENANT_ADMIN' } });
    const store = setup();

    expect(await store.login(credentials, { allowedRoles: ['TENANT_ADMIN', 'GLOBAL_ADMIN'] })).toBe(
      'authenticated'
    );
    expect(store.isTenantAdmin()).toBe(true);
    expect(clear).not.toHaveBeenCalled();
  });

  it('login resolves "role-rejected", drops the token and never opens the session', async () => {
    authWithPassword.mockResolvedValueOnce({ record: { id: 'u1', role: 'PARTNER' } });
    const store = setup();

    expect(await store.login(credentials, { allowedRoles: ['TENANT_ADMIN', 'GLOBAL_ADMIN'] })).toBe(
      'role-rejected'
    );
    expect(clear).toHaveBeenCalledTimes(1);
    expect(store.isAuthenticated()).toBe(false);
    expect(store.user()).toBeNull();
    expect(store.isLoading()).toBe(false);
    expect(createNotification).not.toHaveBeenCalled();
  });

  it('login resolves "failed" and shows the login toast on any other error', async () => {
    authWithPassword.mockRejectedValueOnce({ status: 400 });
    const store = setup();

    expect(await store.login(credentials)).toBe('failed');
    expect(store.isAuthenticated()).toBe(false);
    expect(store.isLoading()).toBe(false);
    expect(createNotification).toHaveBeenCalledWith('auth.error.login', 'error');
  });

  it('login resolves "failed" without a toast when the caller opts out of it', async () => {
    authWithPassword.mockRejectedValueOnce({ status: 400 });
    const store = setup();

    expect(await store.login(credentials, { notifyOnFailure: false })).toBe('failed');
    expect(store.isAuthenticated()).toBe(false);
    expect(store.isLoading()).toBe(false);
    expect(createNotification).not.toHaveBeenCalled();
  });
});

describe('pocketBaseUserProfileStore — second factor', () => {
  const authWithPassword = vi.fn();
  const requestOTP = vi.fn();
  const authWithOTP = vi.fn();
  const clear = vi.fn();
  const createNotification = vi.fn();
  const usersCollection = { authWithPassword, requestOTP, authWithOTP };
  const credentials = { email: 'admin@mail.com', password: 'test-password' };
  const adminRoles = { allowedRoles: ['TENANT_ADMIN', 'GLOBAL_ADMIN'] as const };

  /**
   * Configure the testing module with mocked dependencies and return the store instance.
   * @returns {object} The injected user profile store instance.
   */
  function setup() {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: POCKETBASE_INSTANCE,
          useValue: {
            collection: () => usersCollection,
            authStore: { onChange, isValid: false, clear },
          },
        },
        { provide: StoreNotificationService, useValue: { create: createNotification } },
        { provide: PocketBaseUserAddressService, useValue: {} },
        { provide: PocketBaseUserFiscalProfileService, useValue: {} },
      ],
    });

    return TestBed.inject(pocketBaseUserProfileStore);
  }

  /**
   * Take a fresh store up to the point where the password was accepted and a code is due.
   * @returns {Promise<object>} The store, holding a pending login with no code requested yet.
   */
  async function setupWithChallenge() {
    authWithPassword.mockRejectedValueOnce({ status: 401, response: { mfaId: 'test-mfa-id' } });
    const store = setup();

    await store.login(credentials, adminRoles);

    return store;
  }

  beforeEach(() => {
    authWithPassword.mockReset();
    requestOTP.mockReset();
    authWithOTP.mockReset();
    clear.mockClear();
    createNotification.mockClear();
  });

  it('login resolves "mfa-required" on a 401 carrying mfaId, with no toast and no code request', async () => {
    authWithPassword.mockRejectedValueOnce({ status: 401, response: { mfaId: 'test-mfa-id' } });
    const store = setup();

    expect(await store.login(credentials)).toBe('mfa-required');
    expect(store.loginChallenge()).toEqual({
      email: credentials.email,
      mfaId: 'test-mfa-id',
      otpId: null,
    });
    expect(store.isAuthenticated()).toBe(false);
    expect(store.isLoading()).toBe(false);
    expect(requestOTP).not.toHaveBeenCalled();
    expect(createNotification).not.toHaveBeenCalled();
  });

  it('login treats a 401 without mfaId as a plain failure', async () => {
    authWithPassword.mockRejectedValueOnce({ status: 401, response: {} });
    const store = setup();

    expect(await store.login(credentials)).toBe('failed');
    expect(store.loginChallenge()).toBeNull();
    expect(createNotification).toHaveBeenCalledWith('auth.error.login', 'error');
  });

  it('a new login attempt drops the previous pending login', async () => {
    const store = await setupWithChallenge();

    authWithPassword.mockRejectedValueOnce({ status: 400 });

    expect(await store.login(credentials)).toBe('failed');
    expect(store.loginChallenge()).toBeNull();
  });

  it('requestLoginCode does nothing without a pending login', async () => {
    const store = setup();

    expect(await store.requestLoginCode()).toBe(false);
    expect(requestOTP).not.toHaveBeenCalled();
  });

  it('requestLoginCode requests the code and keeps its id, on first send and on resend', async () => {
    const store = await setupWithChallenge();

    requestOTP.mockResolvedValueOnce({ otpId: 'test-otp-1' });

    expect(await store.requestLoginCode()).toBe(true);
    expect(requestOTP).toHaveBeenCalledWith(credentials.email);
    expect(store.loginChallenge()?.otpId).toBe('test-otp-1');

    requestOTP.mockResolvedValueOnce({ otpId: 'test-otp-2' });

    expect(await store.requestLoginCode()).toBe(true);
    expect(store.loginChallenge()).toEqual({
      email: credentials.email,
      mfaId: 'test-mfa-id',
      otpId: 'test-otp-2',
    });
  });

  it('requestLoginCode returns false on error and keeps the pending login', async () => {
    const store = await setupWithChallenge();

    requestOTP.mockRejectedValueOnce({ status: 429 });

    expect(await store.requestLoginCode()).toBe(false);
    expect(store.loginChallenge()?.mfaId).toBe('test-mfa-id');
    expect(store.isLoading()).toBe(false);
  });

  it('verifyLoginCode resolves "failed" when no code was requested', async () => {
    const store = await setupWithChallenge();

    expect(await store.verifyLoginCode('12345678')).toBe('failed');
    expect(authWithOTP).not.toHaveBeenCalled();
  });

  it('verifyLoginCode opens the session and clears the pending login', async () => {
    const store = await setupWithChallenge();

    requestOTP.mockResolvedValueOnce({ otpId: 'test-otp-1' });
    await store.requestLoginCode();
    authWithOTP.mockResolvedValueOnce({ record: { id: 'u1', role: 'TENANT_ADMIN' } });

    expect(await store.verifyLoginCode('12345678', adminRoles)).toBe('authenticated');
    expect(authWithOTP).toHaveBeenCalledWith('test-otp-1', '12345678', { mfaId: 'test-mfa-id' });
    expect(store.isAuthenticated()).toBe(true);
    expect(store.isTenantAdmin()).toBe(true);
    expect(store.loginChallenge()).toBeNull();
    expect(clear).not.toHaveBeenCalled();
  });

  it('verifyLoginCode resolves "invalid-code" and keeps the pending login for another try', async () => {
    const store = await setupWithChallenge();

    requestOTP.mockResolvedValueOnce({ otpId: 'test-otp-1' });
    await store.requestLoginCode();
    authWithOTP.mockRejectedValueOnce({
      status: 400,
      response: { message: 'Invalid or expired OTP.', status: 400 },
    });

    expect(await store.verifyLoginCode('00000000', adminRoles)).toBe('invalid-code');
    expect(store.isAuthenticated()).toBe(false);
    expect(store.isLoading()).toBe(false);
    expect(store.loginChallenge()?.otpId).toBe('test-otp-1');
    expect(createNotification).not.toHaveBeenCalled();
  });

  it('verifyLoginCode resolves "too-many-attempts" on a 429 and keeps the pending login', async () => {
    const store = await setupWithChallenge();

    requestOTP.mockResolvedValueOnce({ otpId: 'test-otp-1' });
    await store.requestLoginCode();
    authWithOTP.mockRejectedValueOnce({
      status: 429,
      response: {
        message: 'Too many attempts, please try again later with a new OTP.',
        status: 429,
      },
    });

    expect(await store.verifyLoginCode('12345678', adminRoles)).toBe('too-many-attempts');
    expect(store.loginChallenge()?.otpId).toBe('test-otp-1');
    expect(store.isLoading()).toBe(false);
  });

  it('verifyLoginCode resolves "challenge-expired" and drops the pending login', async () => {
    const store = await setupWithChallenge();

    requestOTP.mockResolvedValueOnce({ otpId: 'test-otp-1' });
    await store.requestLoginCode();
    authWithOTP.mockRejectedValueOnce({
      status: 400,
      response: { message: 'Invalid or expired MFA session.', status: 400 },
    });

    expect(await store.verifyLoginCode('12345678', adminRoles)).toBe('challenge-expired');
    expect(store.loginChallenge()).toBeNull();
    expect(store.isAuthenticated()).toBe(false);
  });

  it('verifyLoginCode resolves "failed" and keeps the pending login when the request gets no answer', async () => {
    const store = await setupWithChallenge();

    requestOTP.mockResolvedValueOnce({ otpId: 'test-otp-1' });
    await store.requestLoginCode();
    authWithOTP.mockRejectedValueOnce({ status: 0 });

    expect(await store.verifyLoginCode('12345678', adminRoles)).toBe('failed');
    expect(store.loginChallenge()?.otpId).toBe('test-otp-1');
  });

  it('verifyLoginCode rejects a role outside allowedRoles after a valid code', async () => {
    const store = await setupWithChallenge();

    requestOTP.mockResolvedValueOnce({ otpId: 'test-otp-1' });
    await store.requestLoginCode();
    authWithOTP.mockResolvedValueOnce({ record: { id: 'u1', role: 'PARTNER' } });

    expect(await store.verifyLoginCode('12345678', adminRoles)).toBe('role-rejected');
    expect(clear).toHaveBeenCalledTimes(1);
    expect(store.isAuthenticated()).toBe(false);
    expect(store.user()).toBeNull();
    expect(store.loginChallenge()).toBeNull();
  });

  it('cancelLoginChallenge drops the pending login', async () => {
    const store = await setupWithChallenge();

    store.cancelLoginChallenge();

    expect(store.loginChallenge()).toBeNull();
  });

  it('logout drops the pending login', async () => {
    const store = await setupWithChallenge();

    store.logout();

    expect(store.loginChallenge()).toBeNull();
  });
});
