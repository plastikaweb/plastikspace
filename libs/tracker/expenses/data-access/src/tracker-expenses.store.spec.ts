import { WritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TrackerSessionUser } from '@plastik/tracker/auth/data-access';

import {
  DECEMBER,
  ExpensesServer,
  NEW,
  NOVEMBER,
  pageOf,
  PLANNED,
  prepareServer,
  REFUND,
  SPENT,
} from './expenses-server-driver';
import { trackerExpensesStore } from './tracker-expenses.store';

describe('trackerExpensesStore', () => {
  let request: ExpensesServer['request'];
  let user: WritableSignal<TrackerSessionUser | null>;
  let hold: ExpensesServer['hold'];

  /** Makes the next request wait until the SDK aborts it, and reject then, as a real `fetch` does. */
  function holdUntilAborted(): void {
    request.mockImplementationOnce(
      (_url, init) =>
        new Promise((_resolve, reject) => {
          const abort = (): void => reject(new DOMException('Aborted', 'AbortError'));

          if (init?.signal?.aborted) {
            abort();
          } else {
            init?.signal?.addEventListener('abort', abort);
          }
        })
    );
  }

  beforeEach(() => {
    ({ request, user, hold } = prepareServer());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('asks for nothing until a query comes', () => {
    const store = TestBed.inject(trackerExpensesStore);

    expect(store.status()).toBe('idle');
    expect(request).not.toHaveBeenCalled();
  });

  it('asks the server for the ranges, the latest first', async () => {
    request.mockResolvedValueOnce(pageOf([SPENT]));
    const store = TestBed.inject(trackerExpensesStore);

    await store.load({ ...DECEMBER, minCents: 3000 });

    const url = new URL(String(request.mock.lastCall?.[0]));

    expect(url.pathname).toBe('/api/collections/expenses/records');
    expect(url.searchParams.get('filter')).toBe(
      `deletedAt = "" && date >= "2026-12-01" && date <= "2026-12-31" && (amountCents >= 3000 || amountCents <= -3000)`
    );
    expect(url.searchParams.get('sort')).toBe('-date,-created,-id');
    expect(store.status()).toBe('loaded');
  });

  describe('the total', () => {
    it('counts once an expense with several tags, and subtracts a refund', async () => {
      request.mockResolvedValueOnce(pageOf([SPENT, REFUND]));
      const store = TestBed.inject(trackerExpensesStore);

      await store.load(DECEMBER);

      expect(store.totalCents()).toBe(3000);
    });

    it('counts once an expense that two pages bring', async () => {
      const filler = Array.from({ length: 999 }, (_, index) => ({
        ...SPENT,
        id: `filler-${index}`,
        amountCents: 0,
      }));

      request.mockResolvedValueOnce(pageOf([...filler, SPENT]));
      request.mockResolvedValueOnce(pageOf([SPENT, REFUND]));
      const store = TestBed.inject(trackerExpensesStore);

      await store.load(DECEMBER);

      expect(request).toHaveBeenCalledTimes(2);
      expect(store.expenses()).toHaveLength(1001);
      expect(store.totalCents()).toBe(3000);
    });

    it('leaves out a planned expense until its day, and counts it then with no request', async () => {
      request.mockResolvedValueOnce(pageOf([PLANNED, SPENT]));
      const store = TestBed.inject(trackerExpensesStore);

      await store.load(DECEMBER);

      expect(store.totalCents()).toBe(4200);
      expect(store.plannedExpenses().map(({ id }) => id)).toEqual(['planned']);
      expect(store.spentExpenses().map(({ id }) => id)).toEqual(['spent']);

      vi.advanceTimersByTime(3 * 60_000);

      expect(store.today()).toBe('2026-12-31');
      expect(store.totalCents()).toBe(64_200);
      expect(store.plannedExpenses()).toEqual([]);
      expect(request).toHaveBeenCalledTimes(1);
    });
  });

  it('says that it is loading, and keeps the expenses of the same query meanwhile', async () => {
    request.mockResolvedValueOnce(pageOf([SPENT]));
    const store = TestBed.inject(trackerExpensesStore);

    await store.load(DECEMBER);

    const answer = hold();
    const load = store.reload();

    expect(store.status()).toBe('loading');
    expect(store.totalCents()).toBe(4200);

    answer(pageOf([SPENT, REFUND]));
    await load;

    expect(store.status()).toBe('loaded');
    expect(store.totalCents()).toBe(3000);
  });

  describe('a load that does not end well', () => {
    it('keeps the expenses of the same query', async () => {
      request.mockResolvedValueOnce(pageOf([SPENT]));
      const store = TestBed.inject(trackerExpensesStore);

      await store.load(DECEMBER);
      request.mockRejectedValueOnce(new TypeError('Failed to fetch'));
      await store.reload();

      expect(store.status()).toBe('error');
      expect(store.isRead()).toBe(true);
      expect(store.totalCents()).toBe(4200);
    });

    it.each<Partial<TrackerExpensesQuery>>([
      { from: '2026-12-02' },
      { to: '2026-12-30' },
      { minCents: 1 },
      { maxCents: 9000 },
      { tags: ['food'] },
      { withoutTags: ['food'] },
    ])('does not show those of a query that differs only in %o', async change => {
      request.mockResolvedValueOnce(pageOf([SPENT]));
      const store = TestBed.inject(trackerExpensesStore);

      await store.load(DECEMBER);
      request.mockRejectedValueOnce(new TypeError('Failed to fetch'));
      await store.load({ ...DECEMBER, ...change });

      expect(store.status()).toBe('error');
      expect(store.query()).toEqual({ ...DECEMBER, ...change });
      expect(store.isRead()).toBe(false);
      expect(store.expenses()).toEqual([]);
    });

    it.each<[Partial<TrackerExpensesQuery>, Partial<TrackerExpensesQuery>]>([
      [{ tags: ['food'] }, { tags: ['clothes'] }],
      [{ withoutTags: ['food'] }, { withoutTags: ['clothes'] }],
    ])('does not show those of %o for those of %o', async (before, after) => {
      request.mockResolvedValueOnce(pageOf([SPENT]));
      const store = TestBed.inject(trackerExpensesStore);

      await store.load({ ...DECEMBER, ...before });
      request.mockRejectedValueOnce(new TypeError('Failed to fetch'));
      await store.load({ ...DECEMBER, ...after });

      expect(store.status()).toBe('error');
      expect(store.isRead()).toBe(false);
      expect(store.expenses()).toEqual([]);
    });

    it('does not show those of any of the tags for those that have them all', async () => {
      const tags = ['clothes', 'food'];

      request.mockResolvedValueOnce(pageOf([SPENT, REFUND]));
      const store = TestBed.inject(trackerExpensesStore);

      await store.load({ ...DECEMBER, tags });
      request.mockRejectedValueOnce(new TypeError('Failed to fetch'));
      await store.load({ ...DECEMBER, tags, tagsMode: 'all' });

      expect(store.expenses()).toEqual([]);
    });

    it('keeps those of the same tags in another order', async () => {
      request.mockResolvedValueOnce(pageOf([SPENT]));
      const store = TestBed.inject(trackerExpensesStore);

      await store.load({ ...DECEMBER, tags: ['food', 'clothes'] });
      request.mockRejectedValueOnce(new TypeError('Failed to fetch'));
      await store.load({ ...DECEMBER, tags: ['clothes', 'food'] });

      expect(store.status()).toBe('error');
      expect(store.totalCents()).toBe(4200);
    });

    it('drops the answer of an older query that arrives last', async () => {
      const answerOlder = hold();
      const store = TestBed.inject(trackerExpensesStore);
      const older = store.load(DECEMBER);

      request.mockResolvedValueOnce(pageOf([REFUND]));
      await store.load(NOVEMBER);
      answerOlder(pageOf([SPENT]));
      await older;

      expect(store.status()).toBe('loaded');
      expect(store.expenses().map(({ id }) => id)).toEqual(['refund']);
    });

    it('does not take the older request that the newer one aborts for a failure', async () => {
      holdUntilAborted();
      const store = TestBed.inject(trackerExpensesStore);
      const older = store.load(DECEMBER);
      const answerNewer = hold();
      const newer = store.load(NOVEMBER);

      await older;

      expect(store.status()).toBe('loading');

      answerNewer(pageOf([REFUND]));
      await newer;

      expect(store.status()).toBe('loaded');
      expect(store.expenses().map(({ id }) => id)).toEqual(['refund']);
    });
  });

  it('empties when asked to, and drops the load in flight', async () => {
    request.mockResolvedValueOnce(pageOf([SPENT]));
    const store = TestBed.inject(trackerExpensesStore);

    await store.load(DECEMBER);

    const answer = hold();
    const load = store.reload();

    store.clear();

    expect(store.expenses()).toEqual([]);
    expect(store.query()).toBeNull();

    answer(pageOf([SPENT]));
    await load;

    expect(store.status()).toBe('idle');
    expect(store.expenses()).toEqual([]);
  });

  describe('who is signed in', () => {
    const OTHER = { id: 'bea', email: 'bea@tracker.test' };

    it('asks for nothing with nobody signed in', async () => {
      user.set(null);
      const store = TestBed.inject(trackerExpensesStore);

      await store.load(DECEMBER);

      expect(request).not.toHaveBeenCalled();
      expect(store.status()).toBe('idle');
    });

    it('empties when the session closes', async () => {
      request.mockResolvedValueOnce(pageOf([SPENT]));
      const store = TestBed.inject(trackerExpensesStore);

      await store.load(DECEMBER);
      user.set(null);
      TestBed.tick();

      expect(store.expenses()).toEqual([]);
      expect(store.query()).toBeNull();
      expect(store.status()).toBe('idle');
    });

    it('drops an answer that arrives after the user changed', async () => {
      const answer = hold();
      const store = TestBed.inject(trackerExpensesStore);
      const load = store.load(DECEMBER);

      user.set(OTHER);
      answer(pageOf([SPENT]));
      await load;

      expect(store.expenses()).toEqual([]);

      TestBed.tick();

      expect(store.status()).toBe('idle');
    });

    it('goes on with a load of the new user that starts before the store empties', async () => {
      request.mockResolvedValueOnce(pageOf([SPENT]));
      const store = TestBed.inject(trackerExpensesStore);

      await store.load(DECEMBER);
      TestBed.tick();

      const answer = hold();

      user.set(OTHER);
      const load = store.load(DECEMBER);

      expect(store.expenses()).toEqual([]);

      TestBed.tick();
      answer(pageOf([REFUND]));
      await load;

      expect(store.expenses().map(({ id }) => id)).toEqual(['refund']);
    });
  });

  describe('what it writes', () => {
    const saved = (id: string): Response =>
      new Response(JSON.stringify({ ...NEW, id }), { status: 200 });
    const sent = (call: number): object =>
      JSON.parse(String(request.mock.calls[call]?.[1]?.body)) as object;
    const methods = (): (string | undefined)[] =>
      request.mock.calls.map(([, options]) => options?.method);

    it('adds an expense for whoever is signed in, and reads the query again', async () => {
      const store = TestBed.inject(trackerExpensesStore);

      request.mockResolvedValueOnce(pageOf([REFUND]));
      await store.load(DECEMBER);
      request.mockResolvedValueOnce(saved('new')).mockResolvedValueOnce(pageOf([SPENT]));

      expect(await store.create(NEW)).toMatchObject({ id: 'new' });
      expect(sent(1)).toEqual({ ...NEW, owner: 'ana' });

      await vi.waitFor(() => expect(store.expenses()).toMatchObject([SPENT]));
    });

    it('reads nothing after a change when no query was asked for', async () => {
      request.mockResolvedValueOnce(saved('new'));

      await TestBed.inject(trackerExpensesStore).create(NEW);
      await vi.advanceTimersByTimeAsync(0);

      expect(request).toHaveBeenCalledOnce();
    });

    it('sends only what changes when it edits, and never the owner', async () => {
      request.mockResolvedValueOnce(saved('spent'));

      await TestBed.inject(trackerExpensesStore).update('spent', { note: 'Regal' });

      expect(methods()).toEqual(['PATCH']);
      expect(sent(0)).toEqual({ note: 'Regal' });
    });

    it('waits for one change before it sends the next', async () => {
      const store = TestBed.inject(trackerExpensesStore);
      const answer = hold();
      const first = store.create(NEW);
      const second = store.create(NEW);

      await vi.advanceTimersByTimeAsync(0);
      expect(request).toHaveBeenCalledOnce();

      request.mockResolvedValueOnce(saved('second'));
      answer(saved('first'));

      expect(await first).toMatchObject({ id: 'first' });
      expect(await second).toMatchObject({ id: 'second' });
    });

    it('says that it saved although a load starts, or the store empties, meanwhile', async () => {
      const store = TestBed.inject(trackerExpensesStore);
      const answer = hold();
      const saving = store.create(NEW);

      await vi.advanceTimersByTimeAsync(0);
      request.mockResolvedValueOnce(pageOf([]));
      await store.load(DECEMBER);
      store.clear();
      answer(saved('new'));

      expect(await saving).toMatchObject({ id: 'new' });
    });

    it('says that it did not save when the server refuses, and goes on with the next', async () => {
      const store = TestBed.inject(trackerExpensesStore);

      request
        .mockResolvedValueOnce(new Response('{}', { status: 400 }))
        .mockResolvedValueOnce(new Response(null, { status: 204 }));

      expect(await store.create(NEW)).toBeNull();
      expect(await store.remove('spent')).toBe(true);
      expect(methods()).toEqual(['POST', 'DELETE']);
    });

    it('sends nothing with nobody signed in', async () => {
      user.set(null);

      expect(await TestBed.inject(trackerExpensesStore).create(NEW)).toBeNull();
      expect(request).not.toHaveBeenCalled();
    });

    it('does not send for the new user what the one before had waiting', async () => {
      const store = TestBed.inject(trackerExpensesStore);
      const answer = hold();
      const first = store.create(NEW);
      const second = store.create(NEW);

      await vi.advanceTimersByTimeAsync(0);
      user.set({ id: 'berta', email: 'berta@tracker.test' });
      answer(saved('first'));

      expect(await first).toBeNull();
      expect(await second).toBeNull();
      expect(request).toHaveBeenCalledOnce();
    });
  });
});
