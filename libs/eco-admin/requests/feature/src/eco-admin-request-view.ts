import { EcoTenantRequest, EcoTenantRequestType } from '@plastik/eco/entities';
import { latinize } from '@plastik/shared/latinize';

/**
 * The marker of each type (design rounds 27.2 and 27.3: one icon per domain family, never `delete`,
 * `undo` or `stylus`).
 */
export const ECO_ADMIN_REQUEST_MARKERS: Readonly<Record<EcoTenantRequestType, string>> = {
  ACCOUNT_DELETION: 'person_off',
  SIGNUP: 'how_to_reg',
  MEMBERSHIP_TERMINATION: 'person',
  CONTACT: 'mail',
};

/** The i18n key of the title of a row, with the requester's `name` as its parameter. */
export const ECO_ADMIN_REQUEST_TITLE_KEYS: Readonly<Record<EcoTenantRequestType, string>> = {
  ACCOUNT_DELETION: 'requests.title.accountDeletion',
  SIGNUP: 'requests.title.signup',
  MEMBERSHIP_TERMINATION: 'requests.title.membershipTermination',
  CONTACT: 'requests.title.contact',
};

/** The i18n key of the name of each type, for the detail. */
export const ECO_ADMIN_REQUEST_TYPE_KEYS: Readonly<Record<EcoTenantRequestType, string>> = {
  ACCOUNT_DELETION: 'requests.type.accountDeletion',
  SIGNUP: 'requests.type.signup',
  MEMBERSHIP_TERMINATION: 'requests.type.membershipTermination',
  CONTACT: 'requests.type.contact',
};

/** How many messages Missatges › Pendents shows per batch (AREQ-01). */
export const ECO_ADMIN_MESSAGES_BATCH = 25;

/** The page sizes of the Resolts segments (AREQ-10: `mat-paginator` 10/25/50). */
export const ECO_ADMIN_RESOLVED_PAGE_SIZES = [10, 25, 50];

/**
 * The first words of a message, on one line, for the meta line of its row.
 * @param {string} message The message.
 * @param {number} [length] The most characters to keep.
 * @returns {string} The excerpt, with an ellipsis when it was cut.
 */
export function ecoAdminRequestExcerpt(message: string, length = 80): string {
  const line = message.replace(/\s+/g, ' ').trim();

  return line.length > length ? `${line.slice(0, length - 1).trimEnd()}…` : line;
}

/**
 * Whether a request matches the search.
 * Its name or its email contains every word, ignoring case and accents.
 * @param {Pick<EcoTenantRequest, 'name' | 'email'>} request The request.
 * @param {string} search What the administrator typed.
 * @returns {boolean} True when it matches, or when the search is empty.
 */
export function ecoAdminRequestMatches(
  request: Pick<EcoTenantRequest, 'name' | 'email'>,
  search: string
): boolean {
  const words = latinize(search.toLowerCase()).split(/\s+/).filter(Boolean);

  if (words.length === 0) {
    return true;
  }

  const haystack = latinize(`${request.name} ${request.email}`.toLowerCase());

  return words.every(word => haystack.includes(word));
}
