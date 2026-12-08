import { EcoMemberAllowlistStatus } from './status-families';

/**
 * A row of `member_allowlist` as the PocketBase SDK returns it (eco-admin REQUIREMENTS §5.7): an
 * address a tenant lets create an account in its store. Dates are UTC strings
 * (`2026-12-05 09:30:00.000Z`) and an unset field is an empty string, as PocketBase sends them.
 * Only the tenant's administrators can read the collection.
 */
export interface EcoMemberAllowlistEntry {
  readonly id: string;
  readonly tenant: string;
  /** Stored trimmed and lower-cased by the server; unique within the tenant. */
  readonly email: string;
  readonly name: string;
  readonly notes: string;
  /** Written by the server when an account is created with the address; empty until then. */
  readonly usedAt: string;
  /** The account created with the address; empty until then, and again once it is deleted. */
  readonly user: string;
  readonly revoked: boolean;
  /** Written by the server at each revocation, and kept when the invitation is restored. */
  readonly revokedAt: string;
  readonly created: string;
  readonly updated: string;
  readonly expand?: {
    readonly user?: { readonly id: string; readonly name: string };
  };
}

/**
 * The state of an invitation, derived from its fields and never stored. A used invitation is
 * `CONSUMED` whatever else it says; one that is only revoked is `REVOKED`; any other is `PENDING`.
 * @param {Pick<EcoMemberAllowlistEntry, 'usedAt' | 'revoked'>} entry The row, or the two fields.
 * @returns {EcoMemberAllowlistStatus} The state.
 */
export function ecoMemberAllowlistStatus(
  entry: Pick<EcoMemberAllowlistEntry, 'usedAt' | 'revoked'>
): EcoMemberAllowlistStatus {
  if (entry.usedAt) {
    return 'CONSUMED';
  }

  return entry.revoked ? 'REVOKED' : 'PENDING';
}
