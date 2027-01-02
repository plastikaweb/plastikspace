import { createEnvironmentInjector, EnvironmentInjector, PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { POCKETBASE_INSTANCE } from '@plastik/core/api-pocketbase';
import PocketBase, { LocalAuthStore } from 'pocketbase';

import { closeSessionOnExpiry } from './close-session-on-expiry';

const STORAGE_KEY = 'pocketbase_auth';
const USER = { id: 'user-1', collectionName: 'users', collectionId: 'users' };
const DAY_SECONDS = 24 * 60 * 60;

/**
 * A token with the shape the SDK reads.
 * @param {number} secondsLeft How long it is valid for.
 * @returns {string} The token.
 */
function tokenFor(secondsLeft: number): string {
  return tokenWith({ exp: Math.floor(Date.now() / 1000) + secondsLeft });
}

/**
 * A token that holds the given claims.
 * @param {object} claims The claims.
 * @returns {string} The token.
 */
function tokenWith(claims: object): string {
  return `header.${btoa(JSON.stringify(claims))}.signature`;
}

describe('closeSessionOnExpiry', () => {
  let pocketBase: PocketBase;
  let injector: EnvironmentInjector | undefined;

  /**
   * Turns the function on in an injector of its own.
   */
  function start(): void {
    injector = createEnvironmentInjector([], TestBed.inject(EnvironmentInjector));
    injector.runInContext(closeSessionOnExpiry);
  }

  /**
   * Turns the function off.
   */
  function stop(): void {
    injector?.destroy();
    injector = undefined;
  }

  /**
   * Prepares the platform and the client.
   * @param {string} platform The id of the platform.
   */
  function setUp(platform = 'browser'): void {
    TestBed.configureTestingModule({
      providers: [
        { provide: POCKETBASE_INSTANCE, useValue: pocketBase },
        { provide: PLATFORM_ID, useValue: platform },
      ],
    });
  }

  beforeEach(() => {
    vi.useFakeTimers({ now: new Date('2026-12-30T10:00:00Z') });
    localStorage.clear();
    // The store of a real browser: what is left in `localStorage` is what the tests ask about.
    pocketBase = new PocketBase('http://app.test', new LocalAuthStore(STORAGE_KEY));
    // As `pocketBaseFactory` does: the only timer is the one of the function.
    pocketBase.autoAuthRefresh(false);
  });

  afterEach(() => {
    stop();
    vi.useRealTimers();
    localStorage.clear();
  });

  it('closes the session at the second its token expires and leaves nothing in the browser', () => {
    setUp();
    pocketBase.authStore.save(tokenFor(60), USER);
    start();

    vi.advanceTimersByTime(59_999);
    expect(localStorage.getItem(STORAGE_KEY)).not.toBeNull();

    vi.advanceTimersByTime(1);
    expect(pocketBase.authStore.token).toBe('');
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it('closes a session that had already expired when the app started', () => {
    setUp();
    pocketBase.authStore.save(tokenFor(-1), USER);
    start();

    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it('waits for the new token when the session is renewed', () => {
    setUp();
    pocketBase.authStore.save(tokenFor(60), USER);
    start();

    vi.advanceTimersByTime(30_000);
    pocketBase.authStore.save(tokenFor(60), USER);
    vi.advanceTimersByTime(59_999);
    expect(pocketBase.authStore.isValid).toBe(true);

    vi.advanceTimersByTime(1);
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it('watches a session opened after the app started', () => {
    setUp();
    start();

    pocketBase.authStore.save(tokenFor(60), USER);
    vi.advanceTimersByTime(60_000);

    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it('asks again on coming back to the page, where a timer of a sleeping device is late', () => {
    setUp();
    pocketBase.authStore.save(tokenFor(60), USER);
    start();

    // Moves the clock without running the timer.
    vi.setSystemTime(Date.now() + 61_000);
    expect(pocketBase.authStore.token).not.toBe('');

    document.dispatchEvent(new Event('visibilitychange'));

    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it('keeps a session longer than the longest timer until its day', () => {
    setUp();
    pocketBase.authStore.save(tokenFor(40 * DAY_SECONDS), USER);
    start();

    vi.advanceTimersByTime(39 * DAY_SECONDS * 1000);
    expect(pocketBase.authStore.isValid).toBe(true);

    vi.advanceTimersByTime(DAY_SECONDS * 1000);
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it('sets no timer for a token with no expiry or with no session', () => {
    setUp();
    start();
    expect(vi.getTimerCount()).toBe(0);

    pocketBase.authStore.save(tokenWith({ id: 'user-1' }), USER);
    expect(vi.getTimerCount()).toBe(0);
    expect(pocketBase.authStore.isValid).toBe(true);
  });

  it('stops with its injector', () => {
    setUp();
    pocketBase.authStore.save(tokenFor(60), USER);
    start();
    stop();
    expect(vi.getTimerCount()).toBe(0);

    pocketBase.authStore.save(tokenFor(60), USER);
    expect(vi.getTimerCount()).toBe(0);

    vi.setSystemTime(Date.now() + 61_000);
    document.dispatchEvent(new Event('visibilitychange'));

    expect(localStorage.getItem(STORAGE_KEY)).not.toBeNull();
  });

  it('does nothing on the server', () => {
    setUp('server');
    pocketBase.authStore.save(tokenFor(-1), USER);
    start();

    expect(vi.getTimerCount()).toBe(0);
    expect(localStorage.getItem(STORAGE_KEY)).not.toBeNull();
  });
});
