import { computed, signal } from '@angular/core';
import type { EcoTenantRequest } from '@plastik/eco/entities';

import type {
  EcoAdminRequestsLoadStatus,
  EcoAdminRequestsTray,
  EcoAdminResolvedQuery,
} from './eco-admin-requests.store';

/**
 * A stand-in for `ecoAdminRequestsStore` in component tests.
 * Set `pending` and the sections follow, sorted as the test lists them.
 * @returns {object} The mock store.
 */
export function mockEcoAdminRequestsStore() {
  const pending = signal<EcoTenantRequest[]>([]);
  const pendingRequests = computed(() => pending().filter(request => request.type !== 'CONTACT'));
  const pendingMessages = computed(() => pending().filter(request => request.type === 'CONTACT'));

  return {
    pending,
    pendingStatus: signal<EcoAdminRequestsLoadStatus>('loaded'),
    loadedAt: signal(Date.now()),
    heldIds: signal<string[]>([]),
    replyingIds: signal<string[]>([]),
    inFlightOrders: signal<Partial<Record<string, number>> | null>({}),
    resolvedTotals: signal<Record<EcoAdminRequestsTray, number | null>>({
      requests: 0,
      messages: 0,
    }),
    resolved: signal<EcoTenantRequest[]>([]),
    resolvedTotal: signal(0),
    resolvedQuery: signal<EcoAdminResolvedQuery | null>(null),
    resolvedStatus: signal<EcoAdminRequestsLoadStatus>('loaded'),
    pendingRequests,
    pendingMessages,
    rgpdRequests: computed(() =>
      pendingRequests().filter(request => request.type === 'ACCOUNT_DELETION')
    ),
    membershipRequests: computed(() =>
      pendingRequests().filter(request => request.type !== 'ACCOUNT_DELETION')
    ),
    awaitingReplyCount: computed(
      () => pendingRequests().filter(request => !request.repliedAt).length
    ),
    hasPendingMessages: computed(() => pendingMessages().length > 0),
    refresh: vi.fn().mockResolvedValue(undefined),
    loadResolvedTotals: vi.fn().mockResolvedValue(undefined),
    loadResolved: vi.fn().mockResolvedValue(undefined),
    hold: vi.fn(),
    holdInPlace: vi.fn(),
    release: vi.fn(),
    dismiss: vi.fn().mockResolvedValue('done'),
    reply: vi.fn().mockResolvedValue('done'),
    resolverName: vi.fn().mockResolvedValue(null),
    fetchOne: vi.fn().mockResolvedValue(null),
  };
}
