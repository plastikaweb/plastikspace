import { formatDate } from '@angular/common';
import {
  EcoMemberAllowlistEntry,
  EcoMemberAllowlistStatus,
  ecoMemberAllowlistStatus,
} from '@plastik/eco/entities';
import { ecoPbDate } from '@plastik/eco/util';
import {
  ECO_ADMIN_ALLOWLIST_DEFAULT_SORT,
  type EcoAdminAllowlistFilter,
  type EcoAdminAllowlistSort,
  type EcoAdminAllowlistSortField,
} from '@plastik/eco-admin/members/data-access';

/** The page sizes the paginator offers, and the one a first visit gets. */
export const ECO_ADMIN_ALLOWLIST_PAGE_SIZES = [10, 25, 50];
export const ECO_ADMIN_ALLOWLIST_PAGE_SIZE = 25;

/** The `estat` query parameter of each filter; `ALL` has none. */
export const ECO_ADMIN_ALLOWLIST_FILTER_SLUGS: Record<EcoMemberAllowlistStatus, string> = {
  PENDING: 'pendents',
  CONSUMED: 'consumides',
  REVOKED: 'revocades',
};

/**
 * The name of each sortable column in the `ordre` query parameter, which is also its sort id in
 * the table. None is a property of a row, and that is on purpose: the shared table also sorts the
 * rows it holds by the active id, and an id it cannot read leaves the server's order as it came.
 */
export const ECO_ADMIN_ALLOWLIST_SORT_SLUGS: Record<EcoAdminAllowlistSortField, string> = {
  email: 'adreca',
  created: 'afegida',
  usedAt: 'us',
};

/** What an empty cell shows. */
export const ECO_ADMIN_ALLOWLIST_EMPTY_CELL = '—';

/**
 * A row of the allowlist table: the texts of its cells and what its menu offers.
 *
 * A type alias, not an interface: the shared table asks for rows with an index signature, which
 * an alias has implicitly. `name` is the address: the table's base entity requires one.
 */
export type EcoAdminAllowlistRow = {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  /** The day the address was added, `dd/MM/yyyy`. */
  readonly addedText: string;
  readonly notes: string;
  readonly notesText: string;
  readonly status: EcoMemberAllowlistStatus;
  /** When the invitation was used and by whom: `14/08 · Aina Torrent`. */
  readonly usageText: string;
  /** Used, and the account still exists: the row is locked and has no menu. */
  readonly isLinked: boolean;
  readonly canEditNote: boolean;
  readonly canRevoke: boolean;
  readonly canRestore: boolean;
  readonly canDelete: boolean;
};

/**
 * The filter an `estat` query parameter asks for.
 * @param {string | null} slug The parameter, or null without one.
 * @returns {EcoAdminAllowlistFilter} The filter; `ALL` for none or an unknown one.
 */
export function ecoAdminAllowlistFilterOf(slug: string | null): EcoAdminAllowlistFilter {
  const entry = Object.entries(ECO_ADMIN_ALLOWLIST_FILTER_SLUGS).find(
    ([, candidate]) => candidate === slug
  );

  return entry ? (entry[0] as EcoMemberAllowlistStatus) : 'ALL';
}

/**
 * The order an `ordre` query parameter asks for: a column's name, with `-` in front for descending.
 * @param {string | null} param The parameter, or null without one.
 * @returns {EcoAdminAllowlistSort} The order; the default for none or an unknown one.
 */
export function ecoAdminAllowlistSortOf(param: string | null): EcoAdminAllowlistSort {
  const isDescending = param?.startsWith('-') ?? false;
  const slug = isDescending ? param?.slice(1) : param;
  const entry = Object.entries(ECO_ADMIN_ALLOWLIST_SORT_SLUGS).find(
    ([, candidate]) => candidate === slug
  );

  return entry
    ? { field: entry[0] as EcoAdminAllowlistSortField, direction: isDescending ? 'desc' : 'asc' }
    : ECO_ADMIN_ALLOWLIST_DEFAULT_SORT;
}

/**
 * The `ordre` query parameter of an order.
 * @param {EcoAdminAllowlistSort} sort The order.
 * @returns {string | null} The parameter; null for the default order, which the address omits.
 */
export function ecoAdminAllowlistSortParam({
  field,
  direction,
}: EcoAdminAllowlistSort): string | null {
  const isDefault =
    field === ECO_ADMIN_ALLOWLIST_DEFAULT_SORT.field &&
    direction === ECO_ADMIN_ALLOWLIST_DEFAULT_SORT.direction;

  return isDefault
    ? null
    : `${direction === 'desc' ? '-' : ''}${ECO_ADMIN_ALLOWLIST_SORT_SLUGS[field]}`;
}

/**
 * The table row of an allowlist entry.
 *
 * What the menu offers follows the state (eco-admin REQUIREMENTS AMBR-04): a pending invitation
 * can be revoked, a revoked one restored, and both can be deleted or have their note edited. A
 * used invitation is locked while its account exists; once the account is gone, it can only be
 * deleted. That is also what the collection's rules allow.
 * @param {EcoMemberAllowlistEntry} entry The entry as PocketBase returns it.
 * @param {string} locale The locale of the dates.
 * @returns {EcoAdminAllowlistRow} The row.
 */
export function ecoAdminAllowlistRow(
  entry: EcoMemberAllowlistEntry,
  locale: string
): EcoAdminAllowlistRow {
  const status = ecoMemberAllowlistStatus(entry);
  const isUsed = status === 'CONSUMED';
  const usedDay = entry.usedAt ? formatDate(ecoPbDate(entry.usedAt), 'dd/MM', locale) : '';
  const usedBy = entry.expand?.user?.name ?? '';

  return {
    id: entry.id,
    name: entry.email,
    email: entry.email,
    addedText: formatDate(ecoPbDate(entry.created), 'dd/MM/yyyy', locale),
    notes: entry.notes,
    notesText: entry.notes || ECO_ADMIN_ALLOWLIST_EMPTY_CELL,
    status,
    usageText: [usedDay, usedBy].filter(Boolean).join(' · ') || ECO_ADMIN_ALLOWLIST_EMPTY_CELL,
    isLinked: isUsed && entry.user !== '',
    canEditNote: !isUsed,
    canRevoke: status === 'PENDING',
    canRestore: status === 'REVOKED',
    canDelete: entry.user === '',
  };
}
