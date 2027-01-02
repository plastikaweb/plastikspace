import { TestBed } from '@angular/core/testing';
import { ENVIRONMENT } from '@plastik/core/environments';
import PocketBase, { ClientResponseError } from 'pocketbase';

import { pocketBaseFactory } from './pocketbase.factory';

const NOW = new Date('2026-12-25T12:00:00Z');
const HOUR = 3600;

/**
 * Builds a session token like PocketBase's, of which the client only reads the expiry.
 * @param {number} secondsLeft Seconds until it expires; negative when it already has.
 * @param {string} [id] The user it belongs to.
 * @returns {string} The token.
 */
function tokenFor(secondsLeft: number, id = 'u1'): string {
  const payload = { id, type: 'auth', exp: Math.floor(NOW.getTime() / 1000) + secondsLeft };

  return `header.${btoa(JSON.stringify(payload))}.signature`;
}

describe('pocketBaseFactory', () => {
  const fetchMock = vi.fn<typeof fetch>();
  let client: PocketBase;

  /**
   * Answers the next request.
   * @param {number} status The HTTP status.
   * @param {unknown} body The JSON body.
   */
  function answer(status: number, body: unknown): void {
    fetchMock.mockResolvedValueOnce(new Response(JSON.stringify(body), { status }));
  }

  /**
   * The tokens the requests carried, in order.
   * @returns {(string | null)[]} One per request, null for a guest.
   */
  function sentTokens(): (string | null)[] {
    return fetchMock.mock.calls.map(([, init]) => new Headers(init?.headers).get('Authorization'));
  }

  beforeEach(() => {
    vi.useFakeTimers({ now: NOW, toFake: ['Date'] });
    vi.stubGlobal('fetch', fetchMock);
    fetchMock.mockReset();
    fetchMock.mockImplementation(async () => new Response(JSON.stringify({ items: [] })));
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [{ provide: ENVIRONMENT, useValue: { baseApiUrl: 'https://pb.example.test/' } }],
    });
    // The real SDK: what matters is what it puts in the request, and when.
    client = TestBed.runInInjectionContext(() => pocketBaseFactory());
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('sends the token of a valid session and keeps it', async () => {
    const token = tokenFor(HOUR);

    client.authStore.save(token);
    await client.collection('products').getList();

    expect(sentTokens()).toEqual([token]);
    expect(client.authStore.token).toBe(token);
  });

  it('makes the first request as a guest when the stored session has expired', async () => {
    const onChange = vi.fn();

    client.authStore.save(tokenFor(-HOUR));
    client.authStore.onChange(onChange);
    await client.collection('tenants').getList();

    expect(sentTokens()).toEqual([null]);
    expect(client.authStore.token).toBe('');
    expect(onChange).toHaveBeenCalledOnce();
  });

  it('stops sending a token that expires between two requests', async () => {
    const token = tokenFor(HOUR);

    client.authStore.save(token);
    await client.collection('products').getList();
    vi.setSystemTime(NOW.getTime() + 2 * HOUR * 1000);
    await client.collection('products').getList();

    expect(sentTokens()).toEqual([token, null]);
    expect(client.authStore.token).toBe('');
  });

  it('lets the session end when its token expires, with no request to renew it', async () => {
    // The timers too, so the one the SDK renews the session with would run.
    vi.useFakeTimers({ now: NOW, toFake: ['Date', 'setTimeout', 'clearTimeout'] });

    client.authStore.save(tokenFor(HOUR), {
      id: 'u1',
      collectionId: 'users',
      collectionName: 'users',
    });
    await vi.advanceTimersByTimeAsync(HOUR * 1000);

    expect(fetchMock).not.toHaveBeenCalled();
    expect(client.authStore.isValid).toBe(false);

    await client.collection('products').getList();

    expect(sentTokens()).toEqual([null]);
    expect(client.authStore.token).toBe('');
  });

  it('keeps the other headers of a request it takes the token from', async () => {
    client.authStore.save(tokenFor(-HOUR));
    await client.collection('products').getList(1, 1, { headers: { 'X-Custom': 'kept' } });

    expect(new Headers(fetchMock.mock.calls[0][1]?.headers).get('X-Custom')).toBe('kept');
  });

  it('closes the session after a 401 to its token, and the next request goes as a guest', async () => {
    const token = tokenFor(HOUR);

    client.authStore.save(token);
    answer(401, { status: 401, message: 'Missing or invalid authentication.' });

    await expect(client.collection('products').getList()).rejects.toMatchObject({ status: 401 });
    await client.collection('products').getList();

    expect(sentTokens()).toEqual([token, null]);
    expect(client.authStore.token).toBe('');
  });

  it('keeps a newer session when the 401 answers an older token', async () => {
    const newer = tokenFor(HOUR, 'u2');
    let reply: (response: Response) => void = () => undefined;

    fetchMock.mockReturnValueOnce(new Promise<Response>(resolve => (reply = resolve)));
    client.authStore.save(tokenFor(HOUR));
    const request = client.collection('products').getList();

    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledOnce());
    client.authStore.save(newer);
    reply(new Response('{}', { status: 401 }));

    await expect(request).rejects.toMatchObject({ status: 401 });
    expect(client.authStore.token).toBe(newer);
  });

  it.each([403, 404, 500])('keeps the session after a %i', async status => {
    const token = tokenFor(HOUR);

    client.authStore.save(token);
    answer(status, {});

    await expect(client.collection('orders').getOne('o1')).rejects.toMatchObject({ status });
    expect(client.authStore.token).toBe(token);
  });

  it('signs in without the token of the open session, which the server may have revoked', async () => {
    const renewed = tokenFor(HOUR, 'u2');

    client.authStore.save(tokenFor(HOUR));
    answer(200, { token: renewed, record: { id: 'u2' } });
    await client.collection('users').authWithPassword('member@example.test', 'test-password');

    expect(sentTokens()).toEqual([null]);
    expect(client.authStore.token).toBe(renewed);
  });

  it('confirms a new email without the token of the open session: the request has its own', async () => {
    const session = tokenFor(HOUR);

    client.authStore.save(session);
    answer(200, null);
    await client.collection('users').confirmEmailChange(tokenFor(HOUR, 'u1'), 'test-password');

    expect(sentTokens()).toEqual([null]);
  });

  it('renews the session with its token', async () => {
    const token = tokenFor(HOUR);

    client.authStore.save(token);
    answer(200, { token: tokenFor(2 * HOUR), record: { id: 'u1' } });
    await client.collection('users').authRefresh();

    expect(sentTokens()).toEqual([token]);
  });

  it('hands over the 401 that asks for a second factor', async () => {
    answer(401, { mfaId: 'test-mfa-id' });

    const error = await client
      .collection('users')
      .authWithPassword('admin@example.test', 'test-password')
      .catch((reason: unknown) => reason);

    expect(error).toBeInstanceOf(ClientResponseError);
    expect((error as ClientResponseError).response).toEqual({ mfaId: 'test-mfa-id' });
  });

  it('keeps the open session when a sign-in answers that it needs a second factor', async () => {
    const session = tokenFor(HOUR);

    client.authStore.save(session);
    answer(401, { mfaId: 'test-mfa-id' });

    await expect(
      client.collection('users').authWithPassword('admin@example.test', 'test-password')
    ).rejects.toMatchObject({ status: 401 });
    expect(client.authStore.token).toBe(session);
  });
});
