import { computed, signal } from '@angular/core';
import type { EcoMemberAllowlistEntry } from '@plastik/eco/entities';

import type { EcoAdminAllowlistAddReport } from './eco-admin-allowlist-outcome';
import type {
  EcoAdminAllowlistFilter,
  EcoAdminAllowlistLoadStatus,
  EcoAdminAllowlistQuery,
} from './eco-admin-allowlist.store';

/**
 * Builds an allowlist entry with every field, pending unless the overrides say otherwise.
 * @param {string} id The id; the address is `<id>@example.test`.
 * @param {Partial<EcoMemberAllowlistEntry>} [overrides] Fields to change.
 * @returns {EcoMemberAllowlistEntry} The entry.
 */
export function ecoMemberAllowlistEntryOf(
  id: string,
  overrides: Partial<EcoMemberAllowlistEntry> = {}
): EcoMemberAllowlistEntry {
  return {
    id,
    tenant: 't1',
    email: `${id}@example.test`,
    name: '',
    notes: '',
    usedAt: '',
    user: '',
    revoked: false,
    revokedAt: '',
    created: '2026-08-02 09:30:00.000Z',
    updated: '2026-08-02 09:30:00.000Z',
    ...overrides,
  };
}

/**
 * A stand-in for `ecoAdminAllowlistStore` in component tests.
 * Set `rows`, `total`, `counts` and `status` to draw a state; every write resolves `done`.
 * @returns {object} The mock store.
 */
export function mockEcoAdminAllowlistStore() {
  const rows = signal<EcoMemberAllowlistEntry[]>([]);
  const total = signal(0);
  const status = signal<EcoAdminAllowlistLoadStatus>('loaded');
  const report: EcoAdminAllowlistAddReport = { added: [], alreadyListed: [], failed: [] };

  return {
    rows,
    total,
    counts: signal<Record<EcoAdminAllowlistFilter, number | null>>({
      ALL: 0,
      PENDING: 0,
      CONSUMED: 0,
      REVOKED: 0,
    }),
    query: signal<EcoAdminAllowlistQuery | null>(null),
    status,
    isPageOutOfRange: computed(() => status() === 'loaded' && rows().length === 0 && total() > 0),
    load: vi.fn().mockResolvedValue(undefined),
    reload: vi.fn().mockResolvedValue(undefined),
    clear: vi.fn(),
    revoke: vi.fn().mockResolvedValue('done'),
    restore: vi.fn().mockResolvedValue('done'),
    saveNotes: vi.fn().mockResolvedValue('done'),
    remove: vi.fn().mockResolvedValue('done'),
    findListed: vi.fn().mockResolvedValue([]),
    addAddresses: vi.fn().mockResolvedValue(report),
  };
}
