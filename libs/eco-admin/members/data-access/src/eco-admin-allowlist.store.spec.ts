import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { POCKETBASE_INSTANCE } from '@plastik/core/api-pocketbase';
import { ecoAdminTenantContextStore } from '@plastik/eco-admin/tenant-context';
import PocketBase from 'pocketbase';

import {
  ECO_ADMIN_ALLOWLIST_DEFAULT_SORT,
  ECO_ADMIN_ALLOWLIST_MAX_ATTEMPTS,
  ECO_ADMIN_ALLOWLIST_RETRY_WAIT_MS,
  EcoAdminAllowlistQuery,
  ecoAdminAllowlistStore,
} from './eco-admin-allowlist.store';
import { ecoMemberAllowlistEntryOf } from './eco-admin-allowlist.store.mock';

const QUERY: EcoAdminAllowlistQuery = {
  page: 1,
  perPage: 25,
  search: '',
  state: 'ALL',
  sort: ECO_ADMIN_ALLOWLIST_DEFAULT_SORT,
};

/**
 * Builds the error PocketBase answers a refused write with.
 * @param {number} status The HTTP status.
 * @param {Record<string, string>} [codes] The code of each refused field.
 * @returns {object} The error as the SDK throws it.
 */
function refusal(status: number, codes: Record<string, string> = {}) {
  const response: Record<string, unknown> = {};

  response['data'] = Object.fromEntries(
    Object.entries(codes).map(([field, code]) => [field, { code }])
  );

  return { status, response };
}

describe('ecoAdminAllowlistStore', () => {
  const tenantId = signal<string | null>('t1');
  const getList = vi.fn();
  const getFullList = vi.fn();
  const getOne = vi.fn();
  const update = vi.fn();
  const create = vi.fn();
  const remove = vi.fn();
  const collection = vi.fn();
  // The real binding of the SDK, which makes no request: the filters are tested as the server
  // would read them.
  const sdk = new PocketBase('http://localhost');
  const pb = {
    collection,
    filter: (expression: string, params?: Record<string, unknown>) =>
      sdk.filter(expression, params),
  };

  const store = () => TestBed.inject(ecoAdminAllowlistStore);
  const rows = [
    ecoMemberAllowlistEntryOf('a1'),
    ecoMemberAllowlistEntryOf('a2', { revoked: true, revokedAt: '2026-09-01 10:00:00.000Z' }),
  ];
  // The `filter` of every list request made so far, in order.
  const filters = () => getList.mock.calls.map(call => (call[2] as { filter: string }).filter);

  beforeEach(() => {
    tenantId.set('t1');
    [getList, getFullList, getOne, update, create, remove, collection].forEach(mock =>
      mock.mockReset()
    );
    collection.mockReturnValue({ getList, getFullList, getOne, update, create, delete: remove });
    // The page asks for 25 rows; a count asks for one.
    getList.mockImplementation((_page: number, perPage: number) =>
      Promise.resolve(perPage === 1 ? { items: [], totalItems: 4 } : { items: rows, totalItems: 9 })
    );

    TestBed.configureTestingModule({
      providers: [
        { provide: POCKETBASE_INSTANCE, useValue: pb },
        { provide: ecoAdminTenantContextStore, useValue: { tenantId } },
      ],
    });
  });

  afterEach(() => vi.useRealTimers());

  describe('reading', () => {
    it('reads a page of the tenant, newest first, with who used each invitation', async () => {
      await store().load(QUERY);

      expect(collection).toHaveBeenCalledWith('member_allowlist');
      expect(getList).toHaveBeenCalledWith(1, 25, {
        filter: 'tenant = "t1"',
        sort: '-created,id',
        expand: 'user',
        fields: '*,expand.user.id,expand.user.name',
        requestKey: null,
      });
      expect(store().rows()).toEqual(rows);
      expect(store().total()).toBe(9);
      expect(store().status()).toBe('loaded');
      expect(store().query()).toEqual(QUERY);
    });

    it('counts the three states apart, and they never overlap', async () => {
      await store().load(QUERY);

      expect(filters()).toEqual([
        'tenant = "t1"',
        'tenant = "t1" && usedAt = "" && revoked = false',
        'tenant = "t1" && usedAt != ""',
        'tenant = "t1" && usedAt = "" && revoked = true',
      ]);
      // The page's own total is the count of its filter.
      expect(store().counts()).toEqual({ ALL: 9, PENDING: 4, CONSUMED: 4, REVOKED: 4 });
    });

    it('takes the count of the filter on screen from its page, and sums the rest', async () => {
      await store().load({ ...QUERY, state: 'REVOKED' });

      expect(filters()).toEqual([
        'tenant = "t1" && usedAt = "" && revoked = true',
        'tenant = "t1" && usedAt = "" && revoked = false',
        'tenant = "t1" && usedAt != ""',
      ]);
      expect(store().total()).toBe(9);
      expect(store().counts()).toEqual({ ALL: 17, PENDING: 4, CONSUMED: 4, REVOKED: 9 });
    });

    it('searches by part of an address, as stored, and counts within the search', async () => {
      await store().load({ ...QUERY, search: '  Anna@ ' });

      expect(filters()).toEqual([
        'tenant = "t1" && email ~ "anna@"',
        'tenant = "t1" && email ~ "anna@" && usedAt = "" && revoked = false',
        'tenant = "t1" && email ~ "anna@" && usedAt != ""',
        'tenant = "t1" && email ~ "anna@" && usedAt = "" && revoked = true',
      ]);
    });

    it('sends what is typed in the search literally', async () => {
      await store().load({ ...QUERY, search: '$\' {:value} o\'hara \\ "x" $&' });

      // Neither a replacement pattern nor a placeholder of the SDK, and what would end the string is escaped.
      expect(filters()[0]).toBe('tenant = "t1" && email ~ "$\' {:value} o\'hara \\\\ \\"x\\" $&"');
    });

    it('shows no figure for a count that failed, nor a sum that needs it', async () => {
      getList.mockImplementation((_page: number, perPage: number, options: { filter: string }) =>
        perPage === 1 && options.filter.includes('usedAt != ""')
          ? Promise.reject(refusal(500))
          : Promise.resolve(
              perPage === 1 ? { items: [], totalItems: 4 } : { items: rows, totalItems: 6 }
            )
      );

      await store().load({ ...QUERY, state: 'PENDING' });

      expect(store().counts()).toEqual({ ALL: null, PENDING: 6, CONSUMED: null, REVOKED: 4 });
      expect(store().status()).toBe('loaded');
    });

    it('keeps what was on screen when the page fails', async () => {
      await store().load(QUERY);
      getList.mockRejectedValue(refusal(500));

      await store().load({ ...QUERY, page: 2 });

      expect(store().status()).toBe('error');
      expect(store().rows()).toEqual(rows);
      expect(store().total()).toBe(9);
      expect(store().counts().ALL).toBe(9);
      expect(store().query()).toEqual({ ...QUERY, page: 2 });
    });

    it('drops the answer of an older load', async () => {
      let answerFirst: (page: object) => void = () => undefined;

      getList.mockImplementationOnce(() => new Promise(resolve => (answerFirst = resolve)));

      const first = store().load({ ...QUERY, search: 'old' });

      await store().load({ ...QUERY, search: 'new' });
      answerFirst({ items: [ecoMemberAllowlistEntryOf('stale')], totalItems: 1 });
      await first;

      expect(store().rows()).toEqual(rows);
      expect(store().query()?.search).toBe('new');
    });

    it('asks nothing and empties without a tenant', async () => {
      await store().load(QUERY);
      getList.mockClear();
      tenantId.set(null);

      await store().load(QUERY);

      expect(getList).not.toHaveBeenCalled();
      expect(store().rows()).toEqual([]);
      expect(store().query()).toBeNull();
      expect(store().status()).toBe('idle');
    });

    it('empties when the session changes tenant, and drops the answer in flight', async () => {
      let answer: (page: object) => void = () => undefined;

      store();
      TestBed.tick();
      await store().load(QUERY);
      getList.mockImplementationOnce(() => new Promise(resolve => (answer = resolve)));

      const inFlight = store().load({ ...QUERY, page: 2 });

      tenantId.set('t2');
      TestBed.tick();

      expect(store().rows()).toEqual([]);
      expect(store().status()).toBe('idle');

      answer({ items: rows, totalItems: 9 });
      await inFlight;

      expect(store().rows()).toEqual([]);
    });

    it('keeps a page asked for before the store first reads the tenant', async () => {
      const loading = store().load(QUERY);

      TestBed.tick();
      await loading;

      expect(store().rows()).toEqual(rows);
    });

    it('says when the page asked for is past the last one', async () => {
      getList.mockImplementation((_page: number, perPage: number) =>
        Promise.resolve({ items: [], totalItems: perPage === 1 ? 0 : 25 })
      );

      await store().load({ ...QUERY, page: 2 });

      expect(store().isPageOutOfRange()).toBe(true);
    });

    it('reads the last page asked for again, and nothing before any', async () => {
      await store().reload();

      expect(getList).not.toHaveBeenCalled();

      await store().load({ ...QUERY, page: 3, state: 'PENDING' });
      getList.mockClear();
      await store().reload();

      expect(getList).toHaveBeenCalledWith(3, 25, expect.objectContaining({ sort: '-created,id' }));
    });

    it.each([
      ['email', 'asc', 'email,id'],
      ['email', 'desc', '-email,id'],
      ['created', 'asc', 'created,id'],
      ['created', 'desc', '-created,id'],
      ['usedAt', 'asc', 'usedAt,-created,id'],
      ['usedAt', 'desc', '-usedAt,-created,id'],
    ] as const)('orders by %s %s on the server, ties broken', async (field, direction, sort) => {
      await store().load({ ...QUERY, sort: { field, direction } });

      expect(getList).toHaveBeenCalledWith(1, 25, expect.objectContaining({ sort }));
      // The counts ask for no order.
      expect(getList).toHaveBeenCalledWith(1, 1, expect.not.objectContaining({ sort }));
    });

    it('forgets the page when cleared', async () => {
      await store().load(QUERY);

      store().clear();

      expect(store().rows()).toEqual([]);
      expect(store().query()).toBeNull();
    });
  });

  describe('writing to a row', () => {
    const revoked = { ...rows[0], revoked: true, revokedAt: '2026-12-08 09:00:00.000Z' };

    beforeEach(async () => {
      await store().load(QUERY);
      getList.mockClear();
    });

    it('revokes with the stored address in the body, which guards a used invitation', async () => {
      update.mockResolvedValue(revoked);

      expect(await store().revoke(rows[0])).toBe('done');
      expect(update).toHaveBeenCalledWith(
        'a1',
        { revoked: true, email: 'a1@example.test' },
        { requestKey: null }
      );
      // The page is read again before the write resolves.
      expect(getList).toHaveBeenCalled();
    });

    it('says when a revocation landed on an invitation used meanwhile', async () => {
      update.mockResolvedValue({ ...revoked, usedAt: '2026-12-08 08:59:00.000Z', user: 'u1' });

      expect(await store().revoke(rows[0])).toBe('usedMeanwhile');
    });

    it('restores, saves a trimmed note and deletes', async () => {
      update.mockResolvedValue(rows[1]);
      remove.mockResolvedValue(true);

      expect(await store().restore('a2')).toBe('done');
      expect(update).toHaveBeenLastCalledWith('a2', { revoked: false }, { requestKey: null });

      expect(await store().saveNotes('a1', '  From the autumn fair  ')).toBe('done');
      expect(update).toHaveBeenLastCalledWith(
        'a1',
        { notes: 'From the autumn fair' },
        { requestKey: null }
      );

      expect(await store().remove('a1')).toBe('done');
      expect(remove).toHaveBeenCalledWith('a1', { requestKey: null });
    });

    it('takes a deleted row off the screen even when the page cannot be read again', async () => {
      remove.mockResolvedValue(true);
      getList.mockRejectedValue(refusal(500));

      expect(await store().remove('a1')).toBe('done');
      expect(
        store()
          .rows()
          .map(row => row.id)
      ).toEqual(['a2']);
    });

    it('shows a saved change even when the page cannot be read again', async () => {
      update.mockResolvedValue({ ...rows[0], notes: 'Kept' });
      getList.mockRejectedValue(refusal(500));

      await store().saveNotes('a1', 'Kept');

      expect(store().rows()[0].notes).toBe('Kept');
    });

    it.each([
      [404, 'conflict'],
      [400, 'error'],
      [403, 'error'],
      [429, 'error'],
    ])('reads a %i as %s, and reads nothing again', async (status, result) => {
      update.mockRejectedValue(refusal(status));

      expect(await store().restore('a2')).toBe(result);
      expect(getOne).not.toHaveBeenCalled();
      expect(getList).not.toHaveBeenCalled();
    });

    it('settles a write with no answer by reading the row', async () => {
      update.mockRejectedValue(refusal(503));
      getOne.mockResolvedValueOnce({ ...rows[1], revoked: false });

      // The row shows the write: it landed.
      expect(await store().restore('a2')).toBe('done');
      expect(getOne).toHaveBeenCalledWith('a2', { requestKey: null });

      // The row reads as it was: nobody knows.
      getOne.mockResolvedValueOnce(rows[1]);
      expect(await store().restore('a2')).toBe('unconfirmed');

      // The row cannot be read either.
      getOne.mockRejectedValueOnce(refusal(500));
      expect(await store().restore('a2')).toBe('unconfirmed');

      // The row is gone: someone deleted it.
      getOne.mockRejectedValueOnce(refusal(404));
      expect(await store().restore('a2')).toBe('conflict');
    });

    it('takes a delete with no answer as done once the row is gone', async () => {
      remove.mockRejectedValue(new Error('offline'));
      getOne.mockRejectedValueOnce(refusal(404));

      expect(await store().remove('a1')).toBe('done');

      getOne.mockResolvedValueOnce(rows[0]);
      expect(await store().remove('a1')).toBe('unconfirmed');
    });
  });

  describe('looking addresses up', () => {
    it('asks in groups of twenty, with only the fields that tell the state', async () => {
      const addresses = Array.from({ length: 45 }, (_, index) => `a${index}@example.test`);
      const match = { id: 'x', email: 'a3@example.test', usedAt: '', revoked: true, user: '' };

      getFullList.mockResolvedValueOnce([match]).mockResolvedValue([]);

      expect(await store().findListed(addresses)).toEqual([match]);
      expect(getFullList).toHaveBeenCalledTimes(3);
      expect(getFullList.mock.calls[2][0]).toEqual({
        filter:
          'tenant = "t1" && (email = "a40@example.test" || email = "a41@example.test" || ' +
          'email = "a42@example.test" || email = "a43@example.test" || email = "a44@example.test")',
        fields: 'id,email,usedAt,revoked,user',
        requestKey: null,
      });
    });

    it('answers nothing, not «none», when a request fails or there is no tenant', async () => {
      getFullList.mockRejectedValue(refusal(500));

      expect(await store().findListed(['a@example.test'])).toBeNull();

      tenantId.set(null);
      getFullList.mockClear();

      expect(await store().findListed(['a@example.test'])).toBeNull();
      expect(getFullList).not.toHaveBeenCalled();
    });

    it('asks nothing for no addresses', async () => {
      expect(await store().findListed([])).toEqual([]);
      expect(getFullList).not.toHaveBeenCalled();
    });
  });

  describe('adding addresses', () => {
    const duplicate = refusal(400, {
      tenant: 'validation_not_unique',
      email: 'validation_not_unique',
    });

    it('creates one after another, as the server stores them, and reads the page once', async () => {
      const progress = vi.fn();

      await store().load(QUERY);
      getList.mockClear();
      create.mockResolvedValue({});

      const report = await store().addAddresses([' Anna@Example.test', 'b@example.test'], progress);

      expect(create.mock.calls).toEqual([
        [{ tenant: 't1', email: 'anna@example.test' }, { requestKey: null }],
        [{ tenant: 't1', email: 'b@example.test' }, { requestKey: null }],
      ]);
      expect(report).toEqual({
        added: ['anna@example.test', 'b@example.test'],
        alreadyListed: [],
        failed: [],
      });
      expect(progress.mock.calls.map(call => call[0])).toEqual([
        { sent: 0, total: 2, isWaiting: false },
        { sent: 1, total: 2, isWaiting: false },
        { sent: 2, total: 2, isWaiting: false },
      ]);
      // One page and its three counts, once.
      expect(getList).toHaveBeenCalledTimes(4);
    });

    it('skips an address already on the list and goes on', async () => {
      create.mockRejectedValueOnce(duplicate).mockResolvedValue({});

      expect(await store().addAddresses(['a@example.test', 'b@example.test'])).toEqual({
        added: ['b@example.test'],
        alreadyListed: ['a@example.test'],
        failed: [],
      });
    });

    it('fails an address the server finds invalid and goes on', async () => {
      create
        .mockRejectedValueOnce(refusal(400, { email: 'validation_is_email' }))
        .mockResolvedValue({});

      expect(await store().addAddresses(['a@example.test', 'b@example.test'])).toEqual({
        added: ['b@example.test'],
        alreadyListed: [],
        failed: [{ address: 'a@example.test', reason: 'invalid' }],
      });
    });

    it('stops at a refusal or at no answer, and the rest is not sent', async () => {
      create.mockResolvedValueOnce({}).mockRejectedValueOnce(new Error('offline'));

      const report = await store().addAddresses([
        'a@example.test',
        'b@example.test',
        'c@example.test',
      ]);

      expect(create).toHaveBeenCalledTimes(2);
      expect(report).toEqual({
        added: ['a@example.test'],
        alreadyListed: [],
        failed: [
          { address: 'b@example.test', reason: 'unanswered' },
          { address: 'c@example.test', reason: 'unsent' },
        ],
      });
    });

    it('waits out the rate limit and sends the same address again', async () => {
      vi.useFakeTimers();
      const progress = vi.fn();

      create.mockRejectedValueOnce(refusal(429)).mockResolvedValue({});

      const adding = store().addAddresses(['a@example.test'], progress);

      await vi.advanceTimersByTimeAsync(ECO_ADMIN_ALLOWLIST_RETRY_WAIT_MS - 1);

      expect(create).toHaveBeenCalledTimes(1);
      expect(progress).toHaveBeenLastCalledWith({ sent: 0, total: 1, isWaiting: true });

      await vi.advanceTimersByTimeAsync(1);

      expect(await adding).toEqual({ added: ['a@example.test'], alreadyListed: [], failed: [] });
      expect(create).toHaveBeenCalledTimes(2);
    });

    it('gives up after the last attempt and stops the run', async () => {
      vi.useFakeTimers();
      create.mockRejectedValue(refusal(429));

      const adding = store().addAddresses(['a@example.test', 'b@example.test']);

      await vi.advanceTimersByTimeAsync(
        ECO_ADMIN_ALLOWLIST_RETRY_WAIT_MS * ECO_ADMIN_ALLOWLIST_MAX_ATTEMPTS
      );

      expect(await adding).toEqual({
        added: [],
        alreadyListed: [],
        failed: [
          { address: 'a@example.test', reason: 'tooMany' },
          { address: 'b@example.test', reason: 'unsent' },
        ],
      });
      expect(create).toHaveBeenCalledTimes(ECO_ADMIN_ALLOWLIST_MAX_ATTEMPTS);
    });

    it('sends a hundred at most; the rest wait for another submit', async () => {
      create.mockResolvedValue({});

      const report = await store().addAddresses(
        Array.from({ length: 103 }, (_, index) => `a${index}@example.test`)
      );

      expect(create).toHaveBeenCalledTimes(100);
      expect(report.added).toHaveLength(100);
      expect(report.failed).toEqual([
        { address: 'a100@example.test', reason: 'unsent' },
        { address: 'a101@example.test', reason: 'unsent' },
        { address: 'a102@example.test', reason: 'unsent' },
      ]);
    });

    it('adds nothing more once the session changes tenant', async () => {
      create.mockImplementationOnce(() => {
        tenantId.set('t2');

        return Promise.resolve({});
      });

      const report = await store().addAddresses(['a@example.test', 'b@example.test']);

      expect(create).toHaveBeenCalledTimes(1);
      expect(report.failed).toEqual([{ address: 'b@example.test', reason: 'unsent' }]);
    });

    it('sends nothing without a tenant, and reads nothing when nothing was added', async () => {
      await store().load(QUERY);
      getList.mockClear();
      create.mockRejectedValue(duplicate);

      await store().addAddresses(['a@example.test']);

      expect(getList).not.toHaveBeenCalled();

      tenantId.set(null);
      create.mockClear();

      expect(await store().addAddresses(['a@example.test'])).toEqual({
        added: [],
        alreadyListed: [],
        failed: [{ address: 'a@example.test', reason: 'unsent' }],
      });
      expect(create).not.toHaveBeenCalled();
    });
  });
});
