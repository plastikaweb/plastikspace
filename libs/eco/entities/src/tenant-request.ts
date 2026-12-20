import { EcoTenantRequestStatus } from './status-families';

/**
 * `tenant_requests.type` (eco-admin REQUIREMENTS §5.6): a signup, an account deletion (RGPD), a
 * voluntary exit from the cooperative, or a message from the public contact form.
 */
export const TENANT_REQUEST_TYPES = [
  'SIGNUP',
  'ACCOUNT_DELETION',
  'MEMBERSHIP_TERMINATION',
  'CONTACT',
] as const;

/** The type of a request to a tenant. */
export type EcoTenantRequestType = (typeof TENANT_REQUEST_TYPES)[number];

/** The language the requester wrote in, which the reply templates follow (AREQ-07). */
export type EcoTenantRequestLanguage = 'ca' | 'es' | 'en';

/**
 * A row of `tenant_requests` as the PocketBase SDK returns it. Dates are UTC strings
 * (`2026-12-05 09:30:00.000Z`) and an unset field is an empty string, as PocketBase sends them.
 */
export interface EcoTenantRequest {
  readonly id: string;
  readonly tenant: string;
  readonly type: EcoTenantRequestType;
  readonly status: EcoTenantRequestStatus;
  readonly name: string;
  readonly email: string;
  readonly message: string;
  readonly language: EcoTenantRequestLanguage | '';
  /**
   * The account of the same tenant with that email, linked by the server on create. Only the
   * tenant's administrators receive it; for anyone else the server hides it.
   */
  readonly user?: string;
  readonly processedBy: string;
  /** Written by the server when the request leaves `PENDING`. */
  readonly processedAt: string;
  readonly reply: string;
  /** Written by the server with the first reply: the date that counts for RGPD art. 12.3. */
  readonly repliedAt: string;
  readonly plannedExecutionAt: string;
  readonly resolutionNote: string;
  readonly created: string;
  readonly updated: string;
  readonly expand?: {
    readonly processedBy?: { readonly id: string; readonly name: string };
  };
}
