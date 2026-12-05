import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { pocketBaseUserProfileStore } from '@plastik/auth/pocketbase/data-access';
import { POCKETBASE_INSTANCE } from '@plastik/core/api-pocketbase';
import type { EcoTenantRequest } from '@plastik/eco/entities';
import { ecoAdminTenantContextStore } from '@plastik/eco-admin/tenant-context';

import { ecoAdminRequestsStore } from './eco-admin-requests.store';

/**
 * Builds a pending request with the fields the store reads.
 * @param {string} id The id.
 * @param {Partial<EcoTenantRequest>} [overrides] Fields to change.
 * @returns {EcoTenantRequest} The request.
 */
function requestOf(id: string, overrides: Partial<EcoTenantRequest> = {}): EcoTenantRequest {
  return {
    id,
    tenant: 't1',
    type: 'SIGNUP',
    status: 'PENDING',
    name: `Person ${id}`,
    email: `${id}@example.com`,
    message: '',
    language: 'ca',
    user: '',
    processedBy: '',
    processedAt: '',
    reply: '',
    repliedAt: '',
    plannedExecutionAt: '',
    resolutionNote: '',
    created: '2026-12-01 10:00:00.000Z',
    updated: '2026-12-01 10:00:00.000Z',
    ...overrides,
  };
}

describe('ecoAdminRequestsStore', () => {
  const tenantId = signal<string | null>('t1');
  const getFullList = vi.fn();
  const getList = vi.fn();
  const getOne = vi.fn();
  const update = vi.fn();
  const collection = vi.fn();
  const pb = {
    collection,
    filter: (expression: string, params: Record<string, unknown>) =>
      expression.replace(/\{:(\w+)\}/g, (_, key: string) => JSON.stringify(params[key])),
  };

  const settle = async () => {
    TestBed.tick();
    await vi.waitFor(() => expect(store().pendingStatus()).not.toBe('loading'));
  };
  const store = () => TestBed.inject(ecoAdminRequestsStore);

  const pending = [
    requestOf('signup-old', { created: '2026-11-20 10:00:00.000Z' }),
    requestOf('rgpd-late', {
      type: 'ACCOUNT_DELETION',
      user: 'u1',
      created: '2026-11-10 10:00:00.000Z',
    }),
    requestOf('message', { type: 'CONTACT', created: '2026-11-25 10:00:00.000Z' }),
    requestOf('rgpd-replied', {
      type: 'ACCOUNT_DELETION',
      user: 'u2',
      created: '2026-11-01 10:00:00.000Z',
      repliedAt: '2026-11-02 10:00:00.000Z',
      plannedExecutionAt: '2026-12-20 00:00:00.000Z',
    }),
    requestOf('exit', { type: 'MEMBERSHIP_TERMINATION', created: '2026-11-28 10:00:00.000Z' }),
  ];

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-05T10:00:00Z'));
    tenantId.set('t1');
    getFullList.mockReset();
    getList.mockReset();
    getOne.mockReset();
    update.mockReset();
    collection.mockImplementation((name: string) =>
      name === 'orders'
        ? { getFullList: vi.fn().mockResolvedValue([{ user: 'u1' }, { user: 'u1' }]) }
        : { getFullList, getList, getOne, update }
    );
    getFullList.mockResolvedValue(pending);
    getList.mockResolvedValue({ items: [], totalItems: 3 });

    TestBed.configureTestingModule({
      providers: [
        { provide: POCKETBASE_INSTANCE, useValue: pb },
        { provide: pocketBaseUserProfileStore, useValue: { user: signal({ id: 'admin-1' }) } },
        { provide: ecoAdminTenantContextStore, useValue: { tenantId } },
      ],
    });
  });

  afterEach(() => vi.useRealTimers());

  it('reads the whole pending queue of the tenant when the session has one', async () => {
    store();
    await settle();

    expect(collection).toHaveBeenCalledWith('tenant_requests');
    expect(getFullList).toHaveBeenCalledWith(
      expect.objectContaining({ filter: 'tenant = "t1" && status = "PENDING"', sort: 'created' })
    );
    expect(store().pendingStatus()).toBe('loaded');
  });

  it('splits the queue into the two sections and the messages', async () => {
    store();
    await settle();

    // By the governing date: the unanswered one is due on 10 December (5 days), the replied one
    // is planned for 20 December (15 days).
    expect(
      store()
        .rgpdRequests()
        .map(request => request.id)
    ).toEqual(['rgpd-late', 'rgpd-replied']);
    expect(
      store()
        .membershipRequests()
        .map(request => request.id)
    ).toEqual(['signup-old', 'exit']);
    expect(
      store()
        .pendingMessages()
        .map(request => request.id)
    ).toEqual(['message']);
  });

  it('badges only the requests that still wait for a reply', async () => {
    store();
    await settle();

    expect(store().pendingRequests()).toHaveLength(4);
    expect(store().awaitingReplyCount()).toBe(3);
    expect(store().hasPendingMessages()).toBe(true);
  });

  it('counts the in-progress orders of the linked accounts', async () => {
    store();
    await settle();

    expect(store().inFlightOrders()).toEqual({ u1: 2 });
    const ordersCall = collection.mock.results.find(
      (_, index) => collection.mock.calls[index][0] === 'orders'
    );
    const filter = ordersCall?.value.getFullList.mock.calls[0][0].filter as string;

    expect(filter).toContain(
      'status != "DELIVERED" && status != "CANCELLED" && status != "EXPIRED"'
    );
    expect(filter).toContain('user = "u1" || user = "u2"');
  });

  it('leaves the order counts unknown, not zero, when their lookup fails', async () => {
    collection.mockImplementation((name: string) =>
      name === 'orders'
        ? { getFullList: vi.fn().mockRejectedValue(new Error('offline')) }
        : { getFullList, getList, getOne, update }
    );
    store();
    await settle();

    expect(store().pending()).toHaveLength(5);
    expect(store().inFlightOrders()).toBeNull();
  });

  it('answers two callers with one read when they ask at once', async () => {
    store();
    await settle();
    getFullList.mockClear();

    await Promise.all([store().refresh(), store().refresh()]);

    expect(getFullList).toHaveBeenCalledTimes(1);
  });

  it('never lets a read started before a dismissal answer for the list after it', async () => {
    store();
    await settle();
    update.mockResolvedValue({});
    getFullList.mockClear();

    let answerEarlyRead: (requests: EcoTenantRequest[]) => void = () => undefined;

    getFullList.mockReturnValueOnce(
      new Promise<EcoTenantRequest[]>(resolve => (answerEarlyRead = resolve))
    );
    const earlyRead = store().refresh();

    store().hold('signup-old');
    getFullList.mockResolvedValue(pending.filter(request => request.id !== 'signup-old'));
    const dismissed = store().dismiss(pending[0], { reason: '', shouldSendReply: false });

    answerEarlyRead(pending);
    await Promise.all([earlyRead, dismissed]);

    expect(getFullList).toHaveBeenCalledTimes(2);
    expect(
      store()
        .membershipRequests()
        .map(request => request.id)
    ).toEqual(['exit']);
  });

  it('empties when the session has no tenant', async () => {
    store();
    await settle();
    tenantId.set(null);
    TestBed.tick();

    await vi.waitFor(() => expect(store().pending()).toEqual([]));
    expect(store().pendingStatus()).toBe('idle');
  });

  it('takes a held request out of every list and count, and puts it back on release', async () => {
    store();
    await settle();
    store().hold('rgpd-late');

    expect(
      store()
        .rgpdRequests()
        .map(request => request.id)
    ).toEqual(['rgpd-replied']);
    expect(store().awaitingReplyCount()).toBe(2);

    store().release('rgpd-late');

    expect(store().awaitingReplyCount()).toBe(3);
  });

  describe('dismiss', () => {
    beforeEach(async () => {
      store();
      await settle();
      update.mockResolvedValue({});
    });

    it('sends the reason of an account deletion as its reply', async () => {
      const result = await store().dismiss(pending[1], {
        reason: '  Not a member  ',
        shouldSendReply: false,
      });

      expect(result).toBe('done');
      expect(update).toHaveBeenCalledWith(
        'rgpd-late',
        {
          status: 'DISMISSED',
          processedBy: 'admin-1',
          resolutionNote: 'Not a member',
          reply: 'Not a member',
        },
        { requestKey: null }
      );
    });

    it('keeps the reason of a signup internal unless asked to send it', async () => {
      await store().dismiss(pending[0], { reason: 'Duplicate', shouldSendReply: false });

      expect(update).toHaveBeenLastCalledWith(
        'signup-old',
        { status: 'DISMISSED', processedBy: 'admin-1', resolutionNote: 'Duplicate' },
        { requestKey: null }
      );

      await store().dismiss(pending[4], { reason: 'Handled by phone', shouldSendReply: true });

      expect(update).toHaveBeenLastCalledWith(
        'exit',
        expect.objectContaining({ resolutionNote: 'Handled by phone', reply: 'Handled by phone' }),
        { requestKey: null }
      );
    });

    it('sends no empty note or reply', async () => {
      await store().dismiss(pending[0], { reason: '   ', shouldSendReply: true });

      expect(update).toHaveBeenLastCalledWith(
        'signup-old',
        { status: 'DISMISSED', processedBy: 'admin-1' },
        { requestKey: null }
      );
    });

    it('reads a refused write as someone getting there first', async () => {
      update.mockRejectedValue({ status: 404 });

      await expect(
        store().dismiss(pending[0], { reason: '', shouldSendReply: false })
      ).resolves.toBe('conflict');
    });

    it('reports any other failure as an error', async () => {
      update.mockRejectedValue({ status: 0 });

      await expect(
        store().dismiss(pending[0], { reason: '', shouldSendReply: false })
      ).resolves.toBe('error');
    });

    it('reads the queue again before releasing the held row', async () => {
      store().hold('signup-old');
      getFullList.mockResolvedValue(pending.filter(request => request.id !== 'signup-old'));

      await store().dismiss(pending[0], { reason: '', shouldSendReply: false });

      expect(store().heldIds()).toEqual([]);
      expect(
        store()
          .membershipRequests()
          .map(request => request.id)
      ).toEqual(['exit']);
      expect(store().resolvedTotals()).toEqual({ requests: 3, messages: 3 });
    });
  });

  it('reads a page of resolved requests with the search and who resolved them', async () => {
    store();
    await settle();
    getList.mockResolvedValue({
      items: [requestOf('done', { status: 'PROCESSED' })],
      totalItems: 11,
    });

    await store().loadResolved({ tray: 'requests', page: 2, perPage: 10, search: ' anna ' });

    expect(getList).toHaveBeenLastCalledWith(2, 10, {
      filter:
        'tenant = "t1" && status != "PENDING" && type != "CONTACT" && (name ~ "anna" || email ~ "anna")',
      sort: '-processedAt,-created',
      expand: 'processedBy',
      requestKey: null,
    });
    expect(
      store()
        .resolved()
        .map(request => request.id)
    ).toEqual(['done']);
    expect(store().resolvedTotal()).toBe(11);
  });

  it('names whoever resolved a request', async () => {
    store();
    await settle();
    getOne.mockResolvedValue(
      requestOf('x', { expand: { processedBy: { id: 'a2', name: 'Laia' } } })
    );

    await expect(store().resolverName('x')).resolves.toBe('Laia');

    getOne.mockRejectedValue({ status: 404 });

    await expect(store().resolverName('x')).resolves.toBeNull();
  });
});
