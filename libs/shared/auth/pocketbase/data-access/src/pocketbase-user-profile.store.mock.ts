import { computed, signal } from '@angular/core';
import { PocketBaseUser } from '@plastik/core/entities';

const addressesLoaded = signal(false);
const hasAddressesError = signal(false);

export const mockPocketBaseUserProfileStore = {
  user: signal<PocketBaseUser | null>(null),
  isAuthenticated: signal(false),
  isLoading: signal(false),
  addresses: signal([]),
  addressesLoaded,
  hasAddressesError,
  areAddressesSettled: computed(() => addressesLoaded() || hasAddressesError()),
  userInitials: signal(''),
  userFirstName: signal(''),
  isTrial: signal(false),
  trialEndsAtDate: signal(null),
  loginChallenge: signal(null),
  isTenantAdmin: signal(false),
  isGlobalAdmin: signal(false),
  isTrialExpired: signal(false),
  trialDaysLeft: signal(0),
  roleIcon: signal(''),
  getUserContacts: signal([]),
  login: vi.fn(),
  requestLoginCode: vi.fn(),
  verifyLoginCode: vi.fn(),
  cancelLoginChallenge: vi.fn(),
  requestEmailChange: vi.fn(),
  confirmEmailChange: vi.fn(),
  changePassword: vi.fn(),
  requestPassword: vi.fn(),
  resetPassword: vi.fn(),
  logout: vi.fn(),
  checkAuth: vi.fn(),
  getUserAddresses: vi.fn(),
  convertTrialToActive: vi.fn(),
};
