import { WritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TrackerSessionUser } from '@plastik/tracker/auth/data-access';

import {
  DECEMBER,
  ExpensesServer,
  pageOf,
  PLANNED,
  prepareServer,
  REFUND,
  SPENT,
} from './expenses-server-driver';
import { trackerExpensesStore } from './tracker-expenses.store';

const UPDATED = '2026-12-30 10:00:00.000Z';
const TODAY_BINNED = { ...SPENT, deletedAt: '2026-12-30', updated: UPDATED };
const LAST_DAY = { ...REFUND, deletedAt: '2026-11-30', updated: UPDATED };
const EXPIRED = { ...PLANNED, deletedAt: '2026-11-29', updated: UPDATED };
const BIN_FILTER = 'deletedAt != ""';
const EXPIRED_FILTER = 'deletedAt != "" && deletedAt < "2026-11-30"';

describe('the bin of trackerExpensesStore', () => {
  let request: ExpensesServer['request'];
  let user: WritableSignal<TrackerSessionUser | null>;
  let hold: ExpensesServer['hold'];

  const shown = (store: InstanceType<typeof trackerExpensesStore>): string[] =>
    store.binnedExpenses().map(({ id }) => id);
  const gone = (): Response => new Response(null, { status: 204 });
  const refused = (status: number): Response => new Response('{}', { status });
  const deletedIds = (): string[] =>
    request.mock.calls
      .filter(([, init]) => init?.method === 'DELETE')
      .map(([url]) => String(url).split('/').at(-1) ?? '');
  const lastFilter = (): string | null =>
    new URL(String(request.mock.lastCall?.[0])).searchParams.get('filter');

  /**
   * Opens the store with its bin read.
   * @param {object[]} records What is in the bin.
   * @returns {Promise<InstanceType<typeof trackerExpensesStore>>} The store.
   */
  async function readBin(...records: object[]): Promise<InstanceType<typeof trackerExpensesStore>> {
    request.mockResolvedValueOnce(pageOf(records));
    const store = TestBed.inject(trackerExpensesStore);

    await store.loadBin();

    return store;
  }

  beforeEach(() => {
    ({ request, user, hold } = prepareServer());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  describe('when it is read', () => {
    it('asks for what was deleted, the last one first, and hides what is over', async () => {
      const store = await readBin(TODAY_BINNED, LAST_DAY, EXPIRED);

      expect(lastFilter()).toBe(BIN_FILTER);
      expect(new URL(String(request.mock.lastCall?.[0])).searchParams.get('sort')).toBe(
        '-deletedAt,-updated,-id'
      );
      expect(shown(store)).toEqual(['spent', 'refund']);
      expect(store.binStatus()).toBe('loaded');
      expect(store.isBinRead()).toBe(true);
    });

    it('hides at midnight the one that was on its last day', async () => {
      const store = await readBin(TODAY_BINNED, LAST_DAY);

      vi.advanceTimersByTime(3 * 60_000);

      expect(shown(store)).toEqual(['spent']);
    });

    it('keeps what it had when a later read fails', async () => {
      const store = await readBin(TODAY_BINNED);

      request.mockRejectedValueOnce(new TypeError('Failed to fetch'));
      await store.loadBin();

      expect(store.binStatus()).toBe('error');
      expect(shown(store)).toEqual(['spent']);
    });

    it('does not lose it, nor the list, when the other one is read', async () => {
      const store = await readBin(TODAY_BINNED);

      request.mockResolvedValueOnce(pageOf([PLANNED]));
      await store.load(DECEMBER);

      expect(shown(store)).toEqual(['spent']);
      expect(store.isBinRead()).toBe(true);

      request.mockResolvedValueOnce(pageOf([TODAY_BINNED]));
      await store.loadBin();

      expect(shown(store)).toEqual(['spent']);
      expect(store.expenses().map(({ id }) => id)).toEqual(['planned']);
    });
  });

  describe('when the user changes', () => {
    it.each([
      ['the list', (store: InstanceType<typeof trackerExpensesStore>) => store.load(DECEMBER)],
      ['the bin', (store: InstanceType<typeof trackerExpensesStore>) => store.loadBin()],
    ])('never shows the bin of the other one while %s is read', async (_, read) => {
      const store = await readBin(TODAY_BINNED);

      hold();
      user.set({ id: 'biel', email: 'biel@tracker.test' });
      void read(store);

      expect(shown(store)).toEqual([]);
      expect(store.isBinRead()).toBe(false);

      TestBed.tick();

      expect(shown(store)).toEqual([]);
    });

    it('drops the answer that was on its way', async () => {
      const store = TestBed.inject(trackerExpensesStore);
      const answer = hold();
      const loading = store.loadBin();

      user.set({ id: 'biel', email: 'biel@tracker.test' });
      answer(pageOf([TODAY_BINNED]));
      await loading;
      TestBed.tick();

      expect(shown(store)).toEqual([]);
    });

    it('asks for nothing with nobody signed in', async () => {
      user.set(null);
      const store = TestBed.inject(trackerExpensesStore);

      await store.loadBin();
      await store.purgeExpired();

      expect(await store.emptyBin(['spent'])).toEqual({ deleted: 0, failed: 1 });
      expect(request).not.toHaveBeenCalled();
    });
  });

  describe('when an expense changes', () => {
    it('takes out the one recovered, with no list read', async () => {
      const store = await readBin(TODAY_BINNED, LAST_DAY);

      request.mockResolvedValueOnce(Response.json({ ...TODAY_BINNED, deletedAt: '' }));
      await store.update('spent', { deletedAt: '' });

      expect(shown(store)).toEqual(['refund']);
    });

    it('puts the one deleted first', async () => {
      const store = await readBin(LAST_DAY);

      request.mockResolvedValueOnce(Response.json(TODAY_BINNED));
      await store.update('spent', { deletedAt: '2026-12-30' });

      expect(shown(store)).toEqual(['spent', 'refund']);
    });

    it('does not bring back the one recovered with a read from before', async () => {
      const store = await readBin(TODAY_BINNED, LAST_DAY);
      const answerLate = hold();
      const late = store.loadBin();

      request.mockResolvedValueOnce(Response.json({ ...TODAY_BINNED, deletedAt: '' }));
      request.mockResolvedValueOnce(pageOf([LAST_DAY]));
      await store.update('spent', { deletedAt: '' });
      answerLate(pageOf([TODAY_BINNED, LAST_DAY]));
      await late;
      await vi.waitFor(() => expect(store.binStatus()).toBe('loaded'));

      expect(shown(store)).toEqual(['refund']);
    });
  });

  describe('when it is emptied', () => {
    it('deletes what was agreed and leaves what came later', async () => {
      const store = await readBin(LAST_DAY);

      request.mockResolvedValueOnce(pageOf([TODAY_BINNED, LAST_DAY])).mockResolvedValueOnce(gone());

      expect(await store.emptyBin(['refund'])).toEqual({ deleted: 1, failed: 0 });
      expect(deletedIds()).toEqual(['refund']);
      expect(shown(store)).toEqual(['spent']);
    });

    it('does not delete the one that another device recovered', async () => {
      const store = await readBin(TODAY_BINNED, LAST_DAY);

      request.mockResolvedValueOnce(pageOf([LAST_DAY])).mockResolvedValueOnce(gone());

      expect(await store.emptyBin(['spent', 'refund'])).toEqual({ deleted: 1, failed: 0 });
      expect(deletedIds()).toEqual(['refund']);
      expect(shown(store)).toEqual([]);
    });

    it('goes on when one is already gone and another one fails', async () => {
      const store = await readBin(TODAY_BINNED, { ...LAST_DAY, id: 'middle' }, LAST_DAY);

      request
        .mockResolvedValueOnce(pageOf([TODAY_BINNED, { ...LAST_DAY, id: 'middle' }, LAST_DAY]))
        .mockResolvedValueOnce(refused(404))
        .mockResolvedValueOnce(refused(500))
        .mockResolvedValueOnce(gone());

      expect(await store.emptyBin(['spent', 'middle', 'refund'])).toEqual({
        deleted: 2,
        failed: 1,
      });
      expect(shown(store)).toEqual(['middle']);
    });

    it('deletes nothing when it cannot read the bin before', async () => {
      const store = await readBin(TODAY_BINNED);

      request.mockRejectedValueOnce(new TypeError('Failed to fetch'));

      expect(await store.emptyBin(['spent'])).toEqual({ deleted: 0, failed: 1 });
      expect(deletedIds()).toEqual([]);
      expect(shown(store)).toEqual(['spent']);
    });

    it('waits for the one on its way out of the bin, and does not delete it', async () => {
      const store = await readBin(TODAY_BINNED, LAST_DAY);
      const answer = hold();
      const restoring = store.update('spent', { deletedAt: '' });
      const emptying = store.emptyBin(['refund']);

      await vi.waitFor(() => expect(request).toHaveBeenCalledTimes(2));
      // What would go out next, if it did not wait.
      await Promise.resolve();
      expect(request).toHaveBeenCalledTimes(2);

      request.mockResolvedValueOnce(pageOf([LAST_DAY])).mockResolvedValueOnce(gone());
      answer(Response.json({ ...TODAY_BINNED, deletedAt: '' }));
      await restoring;

      expect(await emptying).toEqual({ deleted: 1, failed: 0 });
      expect(deletedIds()).toEqual(['refund']);
      expect(shown(store)).toEqual([]);
    });

    it('is no longer old once it could be read before', async () => {
      const store = await readBin(TODAY_BINNED, LAST_DAY);

      request.mockRejectedValueOnce(new TypeError('Failed to fetch'));
      await store.loadBin();
      request.mockResolvedValueOnce(pageOf([TODAY_BINNED, LAST_DAY])).mockResolvedValueOnce(gone());
      await store.emptyBin(['refund']);

      expect(store.binStatus()).toBe('loaded');
      expect(shown(store)).toEqual(['spent']);
    });

    it('does not bring back what it deleted with a load from before', async () => {
      const store = await readBin(TODAY_BINNED, LAST_DAY);
      const answerLate = hold();
      const late = store.loadBin();

      request.mockResolvedValueOnce(pageOf([TODAY_BINNED, LAST_DAY])).mockResolvedValueOnce(gone());
      await store.emptyBin(['refund']);
      answerLate(pageOf([TODAY_BINNED, LAST_DAY]));
      await late;

      expect(shown(store)).toEqual(['spent']);
      expect(store.binStatus()).toBe('loaded');
    });

    it('never puts its read in the bin of the next user', async () => {
      const store = await readBin(TODAY_BINNED);
      const answer = hold();
      const emptying = store.emptyBin(['spent']);

      await vi.waitFor(() => expect(request).toHaveBeenCalledTimes(2));
      user.set({ id: 'biel', email: 'biel@tracker.test' });
      request.mockResolvedValueOnce(pageOf([LAST_DAY]));
      await store.loadBin();
      answer(pageOf([TODAY_BINNED]));

      expect(await emptying).toEqual({ deleted: 0, failed: 1 });
      expect(shown(store)).toEqual(['refund']);
      expect(deletedIds()).toEqual([]);
    });

    it('stops when the user changes halfway', async () => {
      const store = await readBin(TODAY_BINNED, LAST_DAY);

      request.mockResolvedValueOnce(pageOf([TODAY_BINNED, LAST_DAY]));
      const answer = hold();
      const emptying = store.emptyBin(['spent', 'refund']);

      await vi.waitFor(() => expect(deletedIds()).toEqual(['spent']));
      user.set({ id: 'biel', email: 'biel@tracker.test' });
      answer(gone());
      await emptying;

      expect(deletedIds()).toEqual(['spent']);
    });
  });

  describe('when what is over is deleted', () => {
    it('deletes only that, once for each user', async () => {
      const store = TestBed.inject(trackerExpensesStore);

      // The server should not answer with the other two: what it says is checked again.
      request
        .mockResolvedValueOnce(pageOf([LAST_DAY, { ...SPENT, deletedAt: '' }, EXPIRED]))
        .mockResolvedValueOnce(gone());
      await store.purgeExpired();

      expect(new URL(String(request.mock.calls[0]?.[0])).searchParams.get('filter')).toBe(
        EXPIRED_FILTER
      );
      expect(deletedIds()).toEqual(['planned']);

      await store.purgeExpired();

      expect(request).toHaveBeenCalledTimes(2);

      request.mockResolvedValueOnce(pageOf([]));
      user.set({ id: 'biel', email: 'biel@tracker.test' });
      await store.purgeExpired();

      expect(request).toHaveBeenCalledTimes(3);
    });

    it('goes on after one that fails, and tries again the next time', async () => {
      const store = TestBed.inject(trackerExpensesStore);
      const other = { ...EXPIRED, id: 'other' };

      request
        .mockResolvedValueOnce(pageOf([EXPIRED, other]))
        .mockResolvedValueOnce(refused(500))
        .mockResolvedValueOnce(gone());
      await store.purgeExpired();

      expect(deletedIds()).toEqual(['planned', 'other']);

      request.mockResolvedValueOnce(pageOf([EXPIRED])).mockResolvedValueOnce(gone());
      await store.purgeExpired();

      expect(deletedIds()).toEqual(['planned', 'other', 'planned']);
    });

    it('stops when the user changes halfway', async () => {
      const store = TestBed.inject(trackerExpensesStore);

      request.mockResolvedValueOnce(pageOf([EXPIRED, { ...EXPIRED, id: 'other' }]));
      const answer = hold();
      const purging = store.purgeExpired();

      await vi.waitFor(() => expect(deletedIds()).toEqual(['planned']));
      user.set({ id: 'biel', email: 'biel@tracker.test' });
      answer(gone());
      await purging;

      expect(deletedIds()).toEqual(['planned']);
    });
  });
});
