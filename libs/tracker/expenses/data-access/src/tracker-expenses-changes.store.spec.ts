import { TestBed } from '@angular/core/testing';

import {
  DECEMBER,
  ExpensesServer,
  NEW,
  NOVEMBER,
  pageOf,
  prepareServer,
  REFUND,
  SPENT,
} from './expenses-server-driver';
import { trackerExpensesStore } from './tracker-expenses.store';

describe('the list of trackerExpensesStore', () => {
  let request: ExpensesServer['request'];
  let hold: ExpensesServer['hold'];

  beforeEach(() => {
    ({ request, hold } = prepareServer());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  describe('with no expense in the query', () => {
    it.each([
      ['none at all', [], true],
      ['some out of it', [SPENT], false],
    ])('tells when the user has %s', async (_, others, hasNoExpenses) => {
      request.mockResolvedValueOnce(pageOf([])).mockResolvedValueOnce(pageOf(others));
      const store = TestBed.inject(trackerExpensesStore);

      await store.load(NOVEMBER);

      const filter = new URL(String(request.mock.lastCall?.[0])).searchParams.get('filter');

      expect(filter).toBe('deletedAt = ""');
      expect(store.hasNoExpenses()).toBe(hasNoExpenses);
      expect(store.isRead()).toBe(true);
    });

    it('is loaded although it cannot know about the others', async () => {
      request
        .mockResolvedValueOnce(pageOf([]))
        .mockRejectedValueOnce(new TypeError('Failed to fetch'));
      const store = TestBed.inject(trackerExpensesStore);

      await store.load(NOVEMBER);

      expect(store.status()).toBe('loaded');
      expect(store.hasNoExpenses()).toBe(false);
    });
  });

  describe('before the query is read again', () => {
    const shown = (store: InstanceType<typeof trackerExpensesStore>): string[] =>
      store.expenses().map(({ id }) => id);
    const answerWith = (expense: object): Response =>
      new Response(JSON.stringify({ ...NEW, ...expense }), { status: 200 });

    it('shows a new expense in its place', async () => {
      const store = TestBed.inject(trackerExpensesStore);

      request.mockResolvedValueOnce(pageOf([SPENT, REFUND]));
      await store.load(DECEMBER);
      request.mockResolvedValueOnce(answerWith({ id: 'new', date: '2026-12-10' }));
      hold();
      await store.create({ ...NEW, date: '2026-12-10' });

      expect(shown(store)).toEqual(['spent', 'new', 'refund']);
    });

    it.each([
      ['goes to the bin', { deletedAt: '2026-12-30' }],
      ['moves to another month', { date: '2026-11-30' }],
    ])('takes out the one that %s, and keeps it out when the load fails', async (_, change) => {
      const store = TestBed.inject(trackerExpensesStore);

      request.mockResolvedValueOnce(pageOf([SPENT, REFUND]));
      await store.load(DECEMBER);
      request
        .mockResolvedValueOnce(answerWith({ ...SPENT, ...change }))
        .mockRejectedValueOnce(new TypeError('Failed to fetch'));
      await store.update('spent', change);

      expect(shown(store)).toEqual(['refund']);

      await vi.waitFor(() => expect(store.status()).toBe('error'));
      expect(shown(store)).toEqual(['refund']);
    });

    it('takes out the one deleted for good', async () => {
      const store = TestBed.inject(trackerExpensesStore);

      request.mockResolvedValueOnce(pageOf([SPENT, REFUND]));
      await store.load(DECEMBER);
      request.mockResolvedValueOnce(new Response(null, { status: 204 }));
      hold();
      await store.remove('spent');

      expect(shown(store)).toEqual(['refund']);
    });

    it('does not show it alone when the query has no answer yet', async () => {
      const store = TestBed.inject(trackerExpensesStore);

      request.mockRejectedValueOnce(new TypeError('Failed to fetch'));
      await store.load(DECEMBER);
      request.mockResolvedValueOnce(answerWith({ id: 'new' }));
      hold();
      await store.create(NEW);

      expect(store.isRead()).toBe(false);
      expect(shown(store)).toEqual([]);
    });
  });
});
