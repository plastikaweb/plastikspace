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

/**
 * Builds the error PocketBase answers a refusal of the reply hook with.
 * @param {number} status The HTTP status.
 * @param {string} code The code of the hook.
 * @returns {object} The error as the SDK throws it.
 */
function refusal(status: number, code: string) {
  const response: Record<string, unknown> = {};

  response['data'] = { reply: { code } };

  return { status, response };
}

describe('ecoAdminRequestsStore', () => {
  const tenantId = signal<string | null>('t1');
  const getFullList = vi.fn();
  const getList = vi.fn();
  const getOne = vi.fn();
  const update = vi.fn();
  const collection = vi.fn();
  const user = signal<{ id: string } | null>({ id: 'admin-1' });
  const pb = {
    collection,
    // Empty by default, so a write carries no header of its own; the session tests set it.
    authStore: { token: '' },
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
    user.set({ id: 'admin-1' });
    pb.authStore.token = '';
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
        { provide: pocketBaseUserProfileStore, useValue: { user } },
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

  it('keeps a request held in place in its list, marked, until it is released', async () => {
    store();
    await settle();
    store().holdInPlace('rgpd-late');
    store().holdInPlace('rgpd-late');

    expect(store().replyingIds()).toEqual(['rgpd-late']);
    expect(
      store()
        .rgpdRequests()
        .map(request => request.id)
    ).toEqual(['rgpd-late', 'rgpd-replied']);
    expect(store().awaitingReplyCount()).toBe(3);

    store().release('rgpd-late');

    expect(store().replyingIds()).toEqual([]);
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

    it('tells the refusals of the reply hook apart', async () => {
      update.mockRejectedValue(refusal(400, 'not07_refusal_needs_reason'));

      await expect(
        store().dismiss(pending[3], { reason: 'Same as before', shouldSendReply: true })
      ).resolves.toBe('needsReason');

      update.mockRejectedValue(refusal(404, 'not07_changed_after_send'));

      await expect(
        store().dismiss(pending[1], { reason: 'Not a member', shouldSendReply: true })
      ).resolves.toBe('sentNotSaved');
    });

    it('reports a refusal the server answered as an error, without reading again', async () => {
      update.mockRejectedValue({ status: 400 });

      await expect(
        store().dismiss(pending[0], { reason: '', shouldSendReply: false })
      ).resolves.toBe('error');
      expect(getOne).not.toHaveBeenCalled();
    });

    describe('with no answer', () => {
      beforeEach(() => {
        update.mockRejectedValue({ status: 0 });
      });

      it('reads the request again and calls it done when the dismissal is there', async () => {
        getOne.mockResolvedValue(
          requestOf('signup-old', { status: 'DISMISSED', processedBy: 'admin-1' })
        );

        await expect(
          store().dismiss(pending[0], { reason: '', shouldSendReply: false })
        ).resolves.toBe('done');
        expect(getOne).toHaveBeenCalledWith('signup-old', { requestKey: null });
      });

      it('calls it a conflict when someone else resolved it', async () => {
        getOne.mockResolvedValue(
          requestOf('signup-old', { status: 'DISMISSED', processedBy: 'admin-2' })
        );

        await expect(
          store().dismiss(pending[0], { reason: '', shouldSendReply: false })
        ).resolves.toBe('conflict');
      });

      // NOT-07 mails before it saves: an unchanged request may still be on its way.
      it('leaves it unconfirmed when the request is as it was', async () => {
        getOne.mockResolvedValue(pending[0]);

        await expect(
          store().dismiss(pending[0], { reason: '', shouldSendReply: false })
        ).resolves.toBe('unconfirmed');
      });

      it('leaves it unconfirmed when the request cannot be read either', async () => {
        getOne.mockRejectedValue({ status: 0 });

        await expect(
          store().dismiss(pending[0], { reason: '', shouldSendReply: false })
        ).resolves.toBe('unconfirmed');
      });
    });

    it('lets the write outlive the page when asked to', async () => {
      await store().dismiss(pending[0], { reason: '', shouldSendReply: false }, true);

      expect(update).toHaveBeenLastCalledWith(
        'signup-old',
        { status: 'DISMISSED', processedBy: 'admin-1' },
        { requestKey: null, keepalive: true }
      );
    });

    it('goes out as the session that held it, even once that session is closed', async () => {
      pb.authStore.token = 'token-1';
      store().hold('signup-old');
      pb.authStore.token = '';
      user.set(null);
      update.mockRejectedValue({ status: 0 });
      getOne.mockResolvedValue(
        requestOf('signup-old', { status: 'DISMISSED', processedBy: 'admin-1' })
      );

      await expect(
        store().dismiss(pending[0], { reason: '', shouldSendReply: false })
      ).resolves.toBe('done');

      const asAdmin = { requestKey: null, headers: { Authorization: 'token-1' } };

      expect(update).toHaveBeenLastCalledWith(
        'signup-old',
        { status: 'DISMISSED', processedBy: 'admin-1' },
        asAdmin
      );
      expect(getOne).toHaveBeenCalledWith('signup-old', asAdmin);
    });

    it('forgets the session of a request that was released', async () => {
      pb.authStore.token = 'token-1';
      store().hold('signup-old');
      store().release('signup-old');
      pb.authStore.token = 'token-2';
      user.set({ id: 'admin-2' });

      await store().dismiss(pending[0], { reason: '', shouldSendReply: false });

      expect(update).toHaveBeenLastCalledWith(
        'signup-old',
        { status: 'DISMISSED', processedBy: 'admin-2' },
        { requestKey: null, headers: { Authorization: 'token-2' } }
      );
    });

    it('takes the dismissed request out of the queue even when the queue cannot be read again', async () => {
      await settle();
      store().hold('signup-old');
      getFullList.mockRejectedValue({ status: 0 });

      await store().dismiss(pending[0], { reason: '', shouldSendReply: false });

      expect(store().pendingStatus()).toBe('error');
      expect(store().heldIds()).toEqual([]);
      expect(
        store()
          .pending()
          .map(request => request.id)
      ).not.toContain('signup-old');
    });

    it('puts the request back when the dismissal failed and the queue cannot be read again', async () => {
      await settle();
      store().hold('signup-old');
      update.mockRejectedValue(refusal(503, 'not07_mail_failed'));
      getFullList.mockRejectedValue({ status: 0 });

      await store().dismiss(pending[0], { reason: 'Duplicada', shouldSendReply: true });

      expect(
        store()
          .membershipRequests()
          .map(request => request.id)
      ).toContain('signup-old');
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

  describe('reply', () => {
    beforeEach(async () => {
      store();
      await settle();
      update.mockResolvedValue({});
    });

    it('resolves a message with its answer, signed by the administrator', async () => {
      const result = await store().reply(pending[2], {
        text: '  Open on Fridays  ',
        plannedDay: null,
      });

      expect(result).toBe('done');
      expect(update).toHaveBeenCalledWith(
        'message',
        { reply: 'Open on Fridays', status: 'PROCESSED', processedBy: 'admin-1' },
        { requestKey: null }
      );
    });

    it('leaves an account deletion pending and stores the planned day at noon UTC', async () => {
      await store().reply(pending[1], { text: 'Received.', plannedDay: '2027-01-15' });

      expect(update).toHaveBeenLastCalledWith(
        'rgpd-late',
        { reply: 'Received.', plannedExecutionAt: '2027-01-15 12:00:00.000Z' },
        { requestKey: null }
      );
    });

    it('writes no planned date when no day was chosen, nor on a message', async () => {
      await store().reply(pending[1], { text: 'Received.', plannedDay: null });

      expect(update).toHaveBeenLastCalledWith(
        'rgpd-late',
        { reply: 'Received.' },
        {
          requestKey: null,
        }
      );

      await store().reply(pending[2], { text: 'Hello', plannedDay: '2027-01-15' });

      expect(update.mock.lastCall?.[1]).not.toHaveProperty('plannedExecutionAt');
    });

    it('releases the request once the lists are read again, and it is still in its list', async () => {
      store().holdInPlace('rgpd-late');
      getFullList.mockResolvedValue(
        pending.map(request =>
          request.id === 'rgpd-late'
            ? { ...request, reply: 'Received.', repliedAt: '2026-12-05 10:00:00.000Z' }
            : request
        )
      );

      await store().reply(pending[1], { text: 'Received.', plannedDay: null });

      expect(store().replyingIds()).toEqual([]);
      expect(
        store()
          .rgpdRequests()
          .map(request => request.id)
      ).toContain('rgpd-late');
      expect(store().awaitingReplyCount()).toBe(2);
    });

    it('signs a message held by a session with that session, and keeps a replied deletion in the queue', async () => {
      await settle();
      pb.authStore.token = 'token-1';
      store().hold('message');
      store().holdInPlace('rgpd-late');
      pb.authStore.token = '';
      user.set(null);
      getFullList.mockRejectedValue({ status: 0 });

      await store().reply(pending[2], { text: 'Hello', plannedDay: null });

      expect(update).toHaveBeenLastCalledWith(
        'message',
        { reply: 'Hello', status: 'PROCESSED', processedBy: 'admin-1' },
        { requestKey: null, headers: { Authorization: 'token-1' } }
      );
      expect(
        store()
          .pending()
          .map(request => request.id)
      ).not.toContain('message');

      await store().reply(pending[1], { text: 'Received.', plannedDay: null });

      // Its reply leaves it pending: with the queue unread, it stays where it was.
      expect(store().replyingIds()).toEqual([]);
      expect(
        store()
          .pending()
          .map(request => request.id)
      ).toContain('rgpd-late');
    });

    it('says that the mail went out when the hook could not save after it', async () => {
      update.mockRejectedValue(refusal(404, 'not07_changed_after_send'));

      await expect(store().reply(pending[2], { text: 'Hello', plannedDay: null })).resolves.toBe(
        'sentNotSaved'
      );
    });

    it.each([
      [409, 'not07_in_flight', 'inFlight'],
      [429, 'not07_too_many', 'tooMany'],
      [503, 'not07_mail_failed', 'mailDown'],
      [400, 'not07_no_address', 'noAddress'],
    ])('reads %i %s as %s and leaves Resolts alone', async (status, code, expected) => {
      update.mockRejectedValue(refusal(status, code));
      getList.mockClear();

      await expect(store().reply(pending[2], { text: 'Hello', plannedDay: null })).resolves.toBe(
        expected
      );
      expect(getList).not.toHaveBeenCalled();
    });

    describe('with no answer', () => {
      beforeEach(() => {
        update.mockRejectedValue({ status: 0 });
      });

      it('calls it done when the stored request carries the reply and the day', async () => {
        getOne.mockResolvedValue(
          requestOf('rgpd-late', {
            type: 'ACCOUNT_DELETION',
            reply: 'Received.',
            plannedExecutionAt: '2027-01-15 12:00:00.000Z',
          })
        );

        await expect(
          store().reply(pending[1], { text: 'Received.', plannedDay: '2027-01-15' })
        ).resolves.toBe('done');
      });

      it('leaves it unconfirmed when the stored day is still the old one', async () => {
        getOne.mockResolvedValue(
          requestOf('rgpd-replied', {
            type: 'ACCOUNT_DELETION',
            reply: 'Received.',
            plannedExecutionAt: '2026-12-20 12:00:00.000Z',
          })
        );

        await expect(
          store().reply(pending[3], { text: 'Received.', plannedDay: '2027-01-15' })
        ).resolves.toBe('unconfirmed');
      });

      it('calls it a conflict when the message was resolved without this answer', async () => {
        getOne.mockResolvedValue(requestOf('message', { type: 'CONTACT', status: 'DISMISSED' }));

        await expect(store().reply(pending[2], { text: 'Hello', plannedDay: null })).resolves.toBe(
          'conflict'
        );
      });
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
