import { registerLocaleData } from '@angular/common';
import localeCa from '@angular/common/locales/ca';
import { ecoMemberAllowlistEntryOf } from '@plastik/eco-admin/members/data-access/testing';

import {
  ECO_ADMIN_ALLOWLIST_FILTER_SLUGS,
  ECO_ADMIN_ALLOWLIST_PAGE_SIZE,
  ECO_ADMIN_ALLOWLIST_PAGE_SIZES,
  ECO_ADMIN_ALLOWLIST_SORT_SLUGS,
  ecoAdminAllowlistFilterOf,
  ecoAdminAllowlistRow,
  ecoAdminAllowlistSortOf,
  ecoAdminAllowlistSortParam,
} from './eco-admin-allowlist-view';

registerLocaleData(localeCa);

describe('the allowlist view', () => {
  const rowOf = (...args: Parameters<typeof ecoMemberAllowlistEntryOf>) =>
    ecoAdminAllowlistRow(ecoMemberAllowlistEntryOf(...args), 'ca');

  it('offers the default page size', () => {
    expect(ECO_ADMIN_ALLOWLIST_PAGE_SIZES).toContain(ECO_ADMIN_ALLOWLIST_PAGE_SIZE);
  });

  it.each(Object.entries(ECO_ADMIN_ALLOWLIST_FILTER_SLUGS))(
    'reads the filter %s from its slug',
    (filter, slug) => {
      expect(ecoAdminAllowlistFilterOf(slug)).toBe(filter);
    }
  );

  it.each([null, '', 'totes', 'PENDING'])('shows every address for the slug %s', slug => {
    expect(ecoAdminAllowlistFilterOf(slug)).toBe('ALL');
  });

  it.each([
    ['adreca', { field: 'email', direction: 'asc' }],
    ['-adreca', { field: 'email', direction: 'desc' }],
    ['afegida', { field: 'created', direction: 'asc' }],
    ['us', { field: 'usedAt', direction: 'asc' }],
    ['-us', { field: 'usedAt', direction: 'desc' }],
  ] as const)('reads the order %s from the address and writes it back', (param, sort) => {
    expect(ecoAdminAllowlistSortOf(param)).toEqual(sort);
    expect(ecoAdminAllowlistSortParam(sort)).toBe(param);
  });

  it.each([null, '', '-', 'email', '-notes', '-afegida'])(
    'puts the newest address on top for the order %s, which the address omits',
    param => {
      const sort = ecoAdminAllowlistSortOf(param);

      expect(sort).toEqual({ field: 'created', direction: 'desc' });
      expect(ecoAdminAllowlistSortParam(sort)).toBeNull();
    }
  );

  // The shared table sorts the rows it holds by the active id: one it cannot read changes nothing.
  it('names no sortable column after a property of the row', () => {
    const row = rowOf('a1');

    Object.values(ECO_ADMIN_ALLOWLIST_SORT_SLUGS).forEach(slug => {
      expect(row).not.toHaveProperty(slug);
    });
  });

  it('writes the address, the day it was added and the note', () => {
    const row = rowOf('a1', { notes: 'Assemblea de novembre' });

    expect(row).toMatchObject({
      id: 'a1',
      name: 'a1@example.test',
      email: 'a1@example.test',
      addedText: '02/08/2026',
      notes: 'Assemblea de novembre',
      notesText: 'Assemblea de novembre',
      usageText: '—',
    });
  });

  it('shows a dash for an empty note', () => {
    expect(rowOf('a1')).toMatchObject({ notes: '', notesText: '—' });
  });

  it('lets a pending invitation be revoked, deleted and annotated', () => {
    expect(rowOf('a1')).toMatchObject({
      status: 'PENDING',
      isLinked: false,
      canEditNote: true,
      canRevoke: true,
      canRestore: false,
      canDelete: true,
    });
  });

  it('lets a revoked invitation be restored, deleted and annotated', () => {
    expect(rowOf('a1', { revoked: true, revokedAt: '2026-08-03 10:00:00.000Z' })).toMatchObject({
      status: 'REVOKED',
      isLinked: false,
      canEditNote: true,
      canRevoke: false,
      canRestore: true,
      canDelete: true,
    });
  });

  it('locks a used invitation while its account exists, and says who used it and when', () => {
    const row = rowOf('a1', {
      usedAt: '2026-08-14 18:05:00.000Z',
      user: 'u1',
      expand: { user: { id: 'u1', name: 'Aina Torrent' } },
    });

    expect(row).toMatchObject({
      status: 'CONSUMED',
      usageText: '14/08 · Aina Torrent',
      isLinked: true,
      canEditNote: false,
      canRevoke: false,
      canRestore: false,
      canDelete: false,
    });
  });

  it('offers only the delete for a used invitation whose account is gone', () => {
    const row = rowOf('a1', { usedAt: '2026-08-14 18:05:00.000Z', user: '' });

    expect(row).toMatchObject({
      status: 'CONSUMED',
      usageText: '14/08',
      isLinked: false,
      canEditNote: false,
      canRevoke: false,
      canRestore: false,
      canDelete: true,
    });
  });

  it('counts a used invitation as used even when it was revoked afterwards', () => {
    const row = rowOf('a1', { usedAt: '2026-08-14 18:05:00.000Z', user: 'u1', revoked: true });

    expect(row).toMatchObject({ status: 'CONSUMED', canRestore: false, isLinked: true });
  });
});
