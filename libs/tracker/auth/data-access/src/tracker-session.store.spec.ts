import { TestBed } from '@angular/core/testing';
import { POCKETBASE_INSTANCE } from '@plastik/core/api-pocketbase';
import PocketBase, { BaseAuthStore } from 'pocketbase';

import { trackerSessionStore } from './tracker-session.store';

const EMAIL = 'demo@tracker.test';
const USER = { id: 'user-1', email: EMAIL, collectionName: 'users', collectionId: 'users' };

describe('trackerSessionStore', () => {
  let pocketBase: PocketBase;
  let request: ReturnType<typeof vi.fn<typeof fetch>>;

  /**
   * A token with the shape the SDK reads: only its expiry counts.
   * @param {number} secondsLeft How long it is valid for.
   * @returns {string} The token.
   */
  function tokenFor(secondsLeft: number): string {
    const payload = btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + secondsLeft }));

    return `header.${payload}.signature`;
  }

  /**
   * Makes the server answer the next request.
   * @param {number} status The status of the answer.
   * @param {unknown} body The body of the answer.
   */
  function answer(status: number, body: unknown = {}): void {
    request.mockResolvedValueOnce(
      new Response(status === 204 ? null : JSON.stringify(body), { status })
    );
  }

  /**
   * Makes the server refuse the next request, as PocketBase words it.
   * @param {string} field The field it names, if any.
   */
  function refuse(field?: string): void {
    const fields = field ? `{"${field}":{"code":"validation_invalid"}}` : '{}';

    request.mockResolvedValueOnce(new Response(`{"status":400,"data":${fields}}`, { status: 400 }));
  }

  /**
   * What the last request carried.
   * @returns {{ path: string, body: unknown }} Where it went, and its body.
   */
  function lastSent(): { path: string; body: unknown } {
    const [url, init] = request.mock.lastCall ?? [];

    return { path: new URL(String(url)).pathname, body: JSON.parse(String(init?.body)) };
  }

  beforeEach(() => {
    request = vi.fn<typeof fetch>();
    vi.stubGlobal('fetch', request);

    pocketBase = new PocketBase('http://tracker.test', new BaseAuthStore());
    // As `pocketBaseFactory` does.
    pocketBase.autoAuthRefresh(false);
    TestBed.configureTestingModule({
      providers: [{ provide: POCKETBASE_INSTANCE, useValue: pocketBase }],
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  describe('who is signed in', () => {
    it('is nobody with no stored session', () => {
      const store = TestBed.inject(trackerSessionStore);

      expect(store.isSignedIn()).toBe(false);
      expect(store.user()).toBeNull();
    });

    it('is the user of the stored session', () => {
      pocketBase.authStore.save(tokenFor(3600), USER);

      const store = TestBed.inject(trackerSessionStore);

      expect(store.isSignedIn()).toBe(true);
      expect(store.user()).toEqual({ id: 'user-1', email: EMAIL });
    });

    it('is nobody when the stored session has expired, and drops its token', () => {
      pocketBase.authStore.save(tokenFor(-1), USER);

      expect(TestBed.inject(trackerSessionStore).isSignedIn()).toBe(false);
      expect(pocketBase.authStore.token).toBe('');
    });

    it('follows a session that ends outside the store', () => {
      pocketBase.authStore.save(tokenFor(3600), USER);
      const store = TestBed.inject(trackerSessionStore);

      pocketBase.authStore.clear();

      expect(store.isSignedIn()).toBe(false);
      expect(store.user()).toBeNull();
    });

    it('ends when the token expires, with nobody asking', () => {
      vi.useFakeTimers();
      pocketBase.authStore.save(tokenFor(60), USER);
      const store = TestBed.inject(trackerSessionStore);

      vi.advanceTimersByTime(61_000);

      expect(store.isSignedIn()).toBe(false);
      expect(pocketBase.authStore.token).toBe('');
    });

    it('notices on a refresh that the token expired before the timer ran', () => {
      vi.useFakeTimers();
      pocketBase.authStore.save(tokenFor(60), USER);
      const store = TestBed.inject(trackerSessionStore);

      // Moves the clock without running the timer.
      vi.setSystemTime(Date.now() + 61_000);
      expect(store.isSignedIn()).toBe(true);

      store.refresh();

      expect(store.isSignedIn()).toBe(false);
      expect(pocketBase.authStore.token).toBe('');
    });
  });

  describe('signIn and signOut', () => {
    it('opens the session', async () => {
      const store = TestBed.inject(trackerSessionStore);

      answer(200, { token: tokenFor(3600), record: USER });

      expect(await store.signIn(EMAIL, 'test-password')).toBe('signed-in');
      expect(lastSent()).toEqual({
        path: '/api/collections/users/auth-with-password',
        body: { identity: EMAIL, password: 'test-password' },
      });
      expect(store.user()).toEqual({ id: 'user-1', email: EMAIL });
    });

    it('says that the address or the password is wrong only when the server refuses them', async () => {
      const store = TestBed.inject(trackerSessionStore);

      refuse();

      expect(await store.signIn(EMAIL, 'test-password')).toBe('wrong');
      expect(store.isSignedIn()).toBe(false);
    });

    it.each([429, 500])('says that it failed on a %i', async status => {
      const store = TestBed.inject(trackerSessionStore);

      answer(status);

      expect(await store.signIn(EMAIL, 'test-password')).toBe('failed');
    });

    it('says that it failed with no connection', async () => {
      const store = TestBed.inject(trackerSessionStore);

      request.mockRejectedValueOnce(new TypeError('Failed to fetch'));

      expect(await store.signIn(EMAIL, 'test-password')).toBe('failed');
    });

    it('closes the session', () => {
      pocketBase.authStore.save(tokenFor(3600), USER);
      const store = TestBed.inject(trackerSessionStore);

      store.signOut();

      expect(store.isSignedIn()).toBe(false);
      expect(pocketBase.authStore.token).toBe('');
    });
  });

  describe('password recovery', () => {
    it('says whether the server took the request for the email', async () => {
      const store = TestBed.inject(trackerSessionStore);

      answer(204);
      expect(await store.requestPasswordReset(EMAIL)).toBe(true);
      expect(lastSent()).toEqual({
        path: '/api/collections/users/request-password-reset',
        body: { email: EMAIL },
      });

      request.mockRejectedValueOnce(new TypeError('Failed to fetch'));
      expect(await store.requestPasswordReset(EMAIL)).toBe(false);
    });

    it('closes the session of this browser once the password changes', async () => {
      pocketBase.authStore.save(tokenFor(3600), USER);
      const store = TestBed.inject(trackerSessionStore);

      answer(204);

      expect(await store.resetPassword('test-token', 'test-password')).toBe('changed');
      expect(lastSent()).toEqual({
        path: '/api/collections/users/confirm-password-reset',
        body: {
          token: 'test-token',
          password: 'test-password',
          passwordConfirm: 'test-password',
        },
      });
      expect(store.isSignedIn()).toBe(false);
    });

    it('tells a link the server refuses from a password it refuses', async () => {
      const store = TestBed.inject(trackerSessionStore);

      refuse('token');
      expect(await store.resetPassword('test-token', 'test-password')).toBe('expired');

      refuse('password');
      expect(await store.resetPassword('test-token', 'test-password')).toBe('rejected');
    });

    it('does not blame the link when there is no connection', async () => {
      const store = TestBed.inject(trackerSessionStore);

      request.mockRejectedValueOnce(new TypeError('Failed to fetch'));

      expect(await store.resetPassword('test-token', 'test-password')).toBe('failed');
    });
  });
});
