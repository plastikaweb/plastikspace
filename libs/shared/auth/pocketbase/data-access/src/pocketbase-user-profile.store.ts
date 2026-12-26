import {
  updateState,
  withDevtools,
  withDevToolsStub,
  withImmutableState,
} from '@angular-architects/ngrx-toolkit';
import { computed, DestroyRef, inject, isDevMode } from '@angular/core';
import { signalStore, withComputed, withHooks, withMethods, withProps } from '@ngrx/signals';
import {
  ChangePasswordData,
  ConfirmEmailChangeData,
  LoginData,
  RequestPasswordData,
  ResetPasswordData,
} from '@plastik/auth/entities';
import { isAbortedRequest } from '@plastik/core/api-pocketbase';
import {
  PocketBaseUser,
  PocketBaseUserAddress,
  PocketBaseUserFiscalProfile,
  PocketBaseUserRoles,
  UserContact,
  UserContactForm,
  UserFiscalProfileForm,
} from '@plastik/core/entities';
import { StoreNotificationService } from '@plastik/shared/notification/data-access';
import { PocketBaseUserAddressService } from '@plastik/shared/pocketbase-user-addresses';
import { PocketBaseUserFiscalProfileService } from '@plastik/shared/pocketbase-user-fiscal-profiles';
import { differenceInDays, isAfter } from 'date-fns';
import { lastValueFrom } from 'rxjs';
import { PocketBaseAuthService } from './pocketbase-auth.service';
import {
  PocketBaseLoginChallenge,
  PocketBaseLoginCodeOutcome,
  PocketBaseLoginOptions,
  PocketBaseLoginOutcome,
} from './pocketbase-login-outcome.type';

export interface UserProfileState {
  user: PocketBaseUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  addresses: PocketBaseUserAddress[];
  addressesLoaded: boolean;
  /** The last request of the addresses failed, and no other has started since. */
  hasAddressesError: boolean;
  fiscalProfile: PocketBaseUserFiscalProfile | null;
  fiscalProfileLoaded: boolean;
  loginChallenge: PocketBaseLoginChallenge | null;
}

const initialState: UserProfileState = {
  user: null,
  isAuthenticated: false,
  isLoading: false,
  addresses: [],
  addressesLoaded: false,
  hasAddressesError: false,
  fiscalProfile: null,
  fiscalProfileLoaded: false,
  loginChallenge: null,
};

/**
 * Reads the id of the pending login from a rejected password login.
 * PocketBase answers with a 401 whose body carries `mfaId` when the collection demands a second factor.
 * @param {unknown} error The error `authWithPassword` rejected with.
 * @returns {string | null} The `mfaId`, or null when the error is anything else.
 */
function readMfaId(error: unknown): string | null {
  const { status, response } = (error ?? {}) as {
    status?: number;
    response?: { mfaId?: unknown };
  };
  const mfaId = response?.mfaId;

  return status === 401 && typeof mfaId === 'string' && mfaId !== '' ? mfaId : null;
}

/**
 * Maps the error PocketBase rejects a one-time code with to an outcome.
 *
 * A wrong code and an expired pending login are both a 400 with an empty body; only the message tells them
 * apart ("Invalid or expired OTP." against "Invalid or expired MFA session.", PocketBase 0.36). If that text
 * ever changes, an expired pending login degrades to `invalid-code`.
 * @param {unknown} error The error `authWithOTP` rejected with.
 * @returns {PocketBaseLoginCodeOutcome} The outcome to hand to the caller.
 */
function readCodeRejection(error: unknown): PocketBaseLoginCodeOutcome {
  const { status, response } = (error ?? {}) as {
    status?: number;
    response?: { message?: unknown };
  };

  if (status === 429) {
    return 'too-many-attempts';
  }

  if (status !== 400) {
    return 'failed';
  }

  return /\bmfa\b/i.test(String(response?.message ?? '')) ? 'challenge-expired' : 'invalid-code';
}

/**
 * Whether PocketBase refused a request because of one field.
 * @param {unknown} error What the SDK threw.
 * @param {string} field The name of the field.
 * @returns {boolean} True for a 400 that has an entry for the field.
 */
function isFieldRefused(error: unknown, field: string): boolean {
  // Bracket notation on purpose: `data` is the name PocketBase gives to the body and to its fields.
  // It is a getter of the SDK's error class, so a copy of the error would not have it.
  const failure = error as Record<string, unknown>;
  const body = failure['data'] as Record<string, unknown> | undefined;
  const fields = body?.['data'] as Record<string, unknown> | undefined;

  return failure['status'] === 400 && !!fields?.[field];
}

/**
 * Whether a role may open a session under the given login options.
 * @param {PocketBaseUserRoles | undefined} role The role of the record PocketBase just authenticated.
 * @param {PocketBaseLoginOptions} [options] The login options of the calling app.
 * @returns {boolean} True when no role list is given or the role is in it.
 */
function isRoleAllowed(
  role: PocketBaseUserRoles | undefined,
  options?: PocketBaseLoginOptions
): boolean {
  const allowedRoles = options?.allowedRoles;

  return !allowedRoles || (!!role && allowedRoles.includes(role));
}

/**
 * Opens the session of a user. What the store loaded before belongs to whoever was there (a guest loads an
 * empty list of addresses), so it stays only when that is the same user. The requests of the previous user write
 * nothing when they end, so `isLoading` is reset here.
 * @param {PocketBaseUser} user The user PocketBase just authenticated.
 * @returns {(state: UserProfileState) => Partial<UserProfileState>} The state updater.
 */
function openSession(user: PocketBaseUser): (state: UserProfileState) => Partial<UserProfileState> {
  return state => ({
    ...(state.user?.id !== user?.id && {
      addresses: initialState.addresses,
      addressesLoaded: initialState.addressesLoaded,
      hasAddressesError: initialState.hasAddressesError,
      fiscalProfile: initialState.fiscalProfile,
      fiscalProfileLoaded: initialState.fiscalProfileLoaded,
      isLoading: initialState.isLoading,
    }),
    user,
    isAuthenticated: true,
  });
}

export const pocketBaseUserProfileStore = signalStore(
  { providedIn: 'root' },
  isDevMode() ? withDevtools('user-profile') : withDevToolsStub('user-profile'),
  withImmutableState<UserProfileState>(initialState),
  withProps(() => ({
    _userAddressService: inject(PocketBaseUserAddressService),
    _userFiscalProfileService: inject(PocketBaseUserFiscalProfileService),
    _authService: inject(PocketBaseAuthService),
    _notificationService: inject(StoreNotificationService),
  })),
  withComputed(store => ({
    userInitials: () =>
      store
        .user()
        ?.name?.split(' ')
        .map(name => name.charAt(0))
        .join(''),
    userFirstName: () => store.user()?.name?.split(' ')[0] || '',
    isTrial: () => store.user()?.membershipStatus === 'TRIAL',
    trialEndsAtDate: () => store.user()?.trialEndsAt,
    isTenantAdmin: () => store.user()?.role === 'TENANT_ADMIN',
    isGlobalAdmin: () => store.user()?.role === 'GLOBAL_ADMIN',
    /** Whether the request of the addresses has ended, loaded or failed. */
    areAddressesSettled: computed(() => store.addressesLoaded() || store.hasAddressesError()),
  })),
  withComputed(store => ({
    isTrialExpired: () => {
      const endsAt = store.trialEndsAtDate();

      return store.isTrial() && !!endsAt && isAfter(new Date(), endsAt);
    },
    trialDaysLeft: () => {
      const endsAt = store.trialEndsAtDate();

      if (!store.isTrial() || !endsAt) return 0;
      const days = differenceInDays(endsAt, new Date());

      return days > 0 ? days : 0;
    },
    roleIcon: () => {
      if (store.isTrial()) return 'history_toggle_off';
      const role = store.user()?.role;

      switch (role) {
        case 'PARTNER':
          return 'verified';
        case 'GLOBAL_ADMIN':
          return 'admin_panel_settings';
        case 'TENANT_ADMIN':
          return 'manage_accounts';
        default:
          return '';
      }
    },
  })),
  withComputed(store => ({
    getUserContacts: () =>
      store
        .addresses()
        .map(address => ({
          id: address.id,
          name: address.name,
          address: address.address,
          zip: address.zip,
          city: address.city,
          phone: address.phone,
          default: address.default,
        }))
        .sort(
          (address1, address2) => (address2.default ? 1 : 0) - (address1.default ? 1 : 0)
        ) as UserContact[],
  })),
  withMethods(store => ({
    /**
     * Whether the user who made a request is still the one in the session. Another one may sign in, here or in
     * another tab, before the answer arrives, and it must change nothing of theirs.
     * @param {string | undefined} userId The id of the user who made the request.
     * @returns {boolean} True when it is the same user.
     */
    _isCurrentUser(userId: string | undefined): boolean {
      return store.user()?.id === userId;
    },

    /**
     * Reports a failed request to the user who made it, never to another one.
     * They also hear about it when their session has ended with the request.
     * @param {string | undefined} userId The id of the user who made the request.
     * @param {string} message The message key.
     */
    _notifyFailure(userId: string | undefined, message: string): void {
      const currentId = store.user()?.id;

      if (!currentId || currentId === userId) {
        store._notificationService.create(message, 'error');
      }
    },
  })),
  withMethods(store => ({
    async login(
      credentials: LoginData,
      options?: PocketBaseLoginOptions
    ): Promise<PocketBaseLoginOutcome> {
      updateState(store, `[profile] login in process`, { isLoading: true, loginChallenge: null });

      try {
        const authData = await store._authService.login(credentials.email, credentials.password);
        const user = authData.record as PocketBaseUser;

        if (!isRoleAllowed(user?.role, options)) {
          // The credentials are valid, so PocketBase has already stored a token:
          // drop it before the state ever reports an open session.
          store._authService.logout();
          updateState(store, `[profile] login rejected by role`, { isLoading: false });

          return 'role-rejected';
        }

        updateState(store, `[profile] login success`, openSession(user), { isLoading: false });

        return 'authenticated';
      } catch (error) {
        const mfaId = readMfaId(error);

        if (mfaId) {
          // The password was right and a second factor is due. The code is not requested here:
          // only a caller with a screen to type it in should trigger the email.
          updateState(store, `[profile] login needs a second factor`, {
            isLoading: false,
            loginChallenge: { email: credentials.email, mfaId, otpId: null },
          });

          return 'mfa-required';
        }

        updateState(store, `[profile] login failed ${error}`, { isLoading: false });

        if (options?.notifyOnFailure !== false) {
          store._notificationService.create('auth.error.login', 'error');
        }

        return 'failed';
      }
    },

    /**
     * Emails a one-time code for the pending login. Serves both the first send and a resend.
     * @returns {Promise<boolean>} True when the code was requested; false with no pending login or on error.
     */
    async requestLoginCode(): Promise<boolean> {
      const challenge = store.loginChallenge();

      if (!challenge) {
        return false;
      }

      updateState(store, `[profile] login code request in process`, { isLoading: true });

      try {
        const otpId = await store._authService.requestOtp(challenge.email);

        updateState(store, `[profile] login code requested`, {
          isLoading: false,
          loginChallenge: { ...challenge, otpId },
        });

        return true;
      } catch (error) {
        updateState(store, `[profile] login code request failed ${error}`, { isLoading: false });

        return false;
      }
    },

    /**
     * Completes the pending login with the emailed code.
     * @param {string} code The code the user typed.
     * @param {PocketBaseLoginOptions} [options] The same options given to `login`.
     * @returns {Promise<PocketBaseLoginCodeOutcome>} How the check ended; only `challenge-expired`,
     * `authenticated` and `role-rejected` end the pending login.
     */
    async verifyLoginCode(
      code: string,
      options?: PocketBaseLoginOptions
    ): Promise<PocketBaseLoginCodeOutcome> {
      const challenge = store.loginChallenge();

      if (!challenge?.otpId) {
        return 'failed';
      }

      updateState(store, `[profile] login code check in process`, { isLoading: true });

      try {
        const authData = await store._authService.loginWithOtp(
          challenge.otpId,
          code,
          challenge.mfaId
        );
        const user = authData.record as PocketBaseUser;

        if (!isRoleAllowed(user?.role, options)) {
          store._authService.logout();
          updateState(store, `[profile] login rejected by role`, {
            isLoading: false,
            loginChallenge: null,
          });

          return 'role-rejected';
        }

        updateState(store, `[profile] login success`, openSession(user), {
          isLoading: false,
          loginChallenge: null,
        });

        return 'authenticated';
      } catch (error) {
        const outcome = readCodeRejection(error);

        updateState(store, `[profile] login code rejected (${outcome}) ${error}`, {
          isLoading: false,
          // PocketBase has burnt the code together with the expired pending login: nothing left to retry.
          loginChallenge: outcome === 'challenge-expired' ? null : challenge,
        });

        return outcome;
      }
    },

    /**
     * Drops the pending login, for the way back from the code screen to the password form.
     */
    cancelLoginChallenge(): void {
      updateState(store, `[profile] login challenge cancelled`, { loginChallenge: null });
    },

    async requestPassword(requestData: RequestPasswordData): Promise<void> {
      updateState(store, `[profile] reset password in process`, { isLoading: true });

      try {
        await store._authService.requestPassword(requestData.email);
        updateState(store, `[profile] reset password success`, { isLoading: false });
      } catch (error) {
        updateState(store, `[profile] reset password failed ${error}`, { isLoading: false });
      }
    },

    async resetPassword({ token, password, confirmPassword }: ResetPasswordData): Promise<boolean> {
      updateState(store, `[profile] confirm password reset in process`, { isLoading: true });

      try {
        await store._authService.confirmPasswordReset(token, password, confirmPassword);
        updateState(store, `[profile] confirm password reset success`, { isLoading: false });

        return true;
      } catch (error) {
        updateState(store, `[profile] confirm password reset failed ${error}`, {
          isLoading: false,
        });

        return false;
      }
    },

    async requestEmailChange(newEmail: string): Promise<boolean> {
      const userId = store.user()?.id;

      updateState(store, `[profile] request email change in process`, { isLoading: true });

      try {
        if (!userId) throw new Error('User not found');

        await store._authService.requestEmailChange(newEmail);

        if (!store._isCurrentUser(userId)) return false;

        updateState(store, `[profile] request email change success`, { isLoading: false });
        store._notificationService.create('profile.accessSecurity.success.requested', 'success');

        return true;
      } catch (error) {
        if (store._isCurrentUser(userId)) {
          updateState(store, `[profile] request email change failed ${error}`, {
            isLoading: false,
          });
        }

        // PocketBase answers 400 validation_invalid_new_email both for malformed and
        // already-registered addresses (it deliberately doesn't reveal which).
        const isInvalidNewEmail = isFieldRefused(error, 'newEmail');

        store._notifyFailure(
          userId,
          isInvalidNewEmail
            ? 'profile.accessSecurity.error.invalidNewEmail'
            : 'profile.accessSecurity.error.requested'
        );

        return false;
      }
    },

    async confirmEmailChange({ token, password }: ConfirmEmailChangeData): Promise<boolean> {
      updateState(store, `[profile] confirm email change in process`, { isLoading: true });

      try {
        await store._authService.confirmEmailChange(token, password);
        updateState(store, `[profile] confirm email change success`, { isLoading: false });

        return true;
      } catch (error) {
        updateState(store, `[profile] confirm email change failed ${error}`, { isLoading: false });

        return false;
      }
    },

    async changePassword(changeData: ChangePasswordData): Promise<boolean> {
      const userId = store.user()?.id;

      updateState(store, `[profile] change password in process`, { isLoading: true });

      try {
        const user = store.user();

        if (!user?.id || !user?.email) throw new Error('User not found');

        const authData = await store._authService.changePassword(user.id, user.email, changeData);

        // Another user is in the session. With nobody in it, the author still hears that it changed.
        if (store.user() && !store._isCurrentUser(userId)) return false;

        if (authData && store._isCurrentUser(userId)) {
          updateState(store, `[profile] change password success`, {
            user: authData.record as PocketBaseUser,
            isAuthenticated: true,
            isLoading: false,
          });
        }

        store._notificationService.create(
          'profile.accessSecurity.password.success.changed',
          'success'
        );

        return true;
      } catch (error) {
        if (store._isCurrentUser(userId)) {
          updateState(store, `[profile] change password failed ${error}`, { isLoading: false });
        }

        // PocketBase answers 400 with a data.oldPassword entry when the current
        // password doesn't match; anything else gets the generic toast.
        const isInvalidOldPassword = isFieldRefused(error, 'oldPassword');

        store._notifyFailure(
          userId,
          isInvalidOldPassword
            ? 'profile.accessSecurity.password.error.invalidOldPassword'
            : 'profile.accessSecurity.password.error.changed'
        );

        return false;
      }
    },

    async updateAvatar(file: File): Promise<boolean> {
      const userId = store.user()?.id;

      updateState(store, `[profile] update avatar in process`, { isLoading: true });

      try {
        if (!userId) throw new Error('User not found');

        const updatedUser = await store._authService.updateAvatar(userId, file);

        if (!store._isCurrentUser(userId)) return false;

        updateState(store, `[profile] update avatar success`, {
          user: updatedUser as PocketBaseUser,
          isLoading: false,
        });

        store._notificationService.create('profile.success.update', 'success');

        return true;
      } catch (error) {
        if (store._isCurrentUser(userId)) {
          updateState(store, `[profile] update avatar failed ${error}`, { isLoading: false });
        }

        store._notifyFailure(userId, 'profile.error.update');

        return false;
      }
    },

    async deleteAvatar(): Promise<boolean> {
      const userId = store.user()?.id;

      updateState(store, `[profile] delete avatar in process`, { isLoading: true });

      try {
        if (!userId) throw new Error('User not found');

        const updatedUser = await store._authService.deleteAvatar(userId);

        if (!store._isCurrentUser(userId)) return false;

        updateState(store, `[profile] delete avatar success`, {
          user: updatedUser as PocketBaseUser,
          isLoading: false,
        });

        store._notificationService.create('profile.success.update', 'success');

        return true;
      } catch (error) {
        if (store._isCurrentUser(userId)) {
          updateState(store, `[profile] delete avatar failed ${error}`, { isLoading: false });
        }

        store._notifyFailure(userId, 'profile.error.update');

        return false;
      }
    },

    async updateProfile(profileData: { name: string; phone: string }): Promise<boolean> {
      const userId = store.user()?.id;

      updateState(store, `[profile] update profile in process`, { isLoading: true });

      try {
        if (!userId) throw new Error('User not found');

        const updatedUser = await store._authService.updateProfile(userId, profileData);

        if (!store._isCurrentUser(userId)) return false;

        updateState(store, `[profile] update profile success`, {
          user: updatedUser as PocketBaseUser,
          isLoading: false,
        });

        store._notificationService.create('profile.success.update', 'success');

        return true;
      } catch (error) {
        if (store._isCurrentUser(userId)) {
          updateState(store, `[profile] update profile failed ${error}`, {
            isLoading: false,
          });
        }

        store._notifyFailure(userId, 'profile.error.update');

        return false;
      }
    },

    async updateLanguage(language: string): Promise<boolean> {
      const user = store.user();

      if (!user?.id || user.language === language) return false;

      try {
        const updatedUser = await store._authService.updateLanguage(user.id, language);

        if (!store._isCurrentUser(user.id)) return false;

        // Silent sync: no toast and no isLoading — a language switch must not flash the UI.
        updateState(store, `[profile] update language success`, {
          user: updatedUser as PocketBaseUser,
        });

        return true;
      } catch (error) {
        updateState(store, `[profile] update language failed ${error}`, {});

        return false;
      }
    },

    async convertTrialToActive(): Promise<boolean> {
      const userId = store.user()?.id;

      updateState(store, `[profile] convert trial to active in process`, { isLoading: true });

      try {
        if (!userId) throw new Error('User not found');

        const updatedUser = await store._authService.convertTrialToActive(userId);

        if (!store._isCurrentUser(userId)) return false;

        updateState(store, `[profile] convert trial to active success`, {
          user: updatedUser as PocketBaseUser,
          isLoading: false,
        });

        store._notificationService.create('store.trial.snackbar.success', 'success');

        return true;
      } catch (error) {
        if (store._isCurrentUser(userId)) {
          updateState(store, `[profile] convert trial to active failed ${error}`, {
            isLoading: false,
          });
        }

        store._notifyFailure(userId, 'store.trial.snackbar.error');

        return false;
      }
    },

    logout(): void {
      store._authService.logout();
      updateState(store, `[profile] logout`, initialState);
    },

    checkAuth(): void {
      // A fresh read, not the `loggedIn` signal: a token expires by the clock, without any event.
      if (store._authService.refreshLoggedIn()) {
        updateState(
          store,
          `[profile] user is logged in`,
          openSession(store._authService.authModel as PocketBaseUser)
        );
      } else if (store.isAuthenticated()) {
        // Everything, not only the user: the addresses and the fiscal profile are personal too. With no
        // session open there is nothing to reset, and a pending second factor must survive.
        updateState(store, `[profile] session ended`, initialState);
      }
    },

    async getUserAddresses(): Promise<void> {
      const userId = store.user()?.id;

      updateState(store, `[profile] loading user addresses`, {
        isLoading: true,
        hasAddressesError: false,
      });

      try {
        const addresses = await lastValueFrom(
          store._userAddressService.getFullList({ filter: `user ="${userId}"` })
        );

        // Someone else signed in with the request in flight: ask again, for them. The resolvers wait
        // for the addresses or for their failure, so dropping the answer would leave the page closed.
        if (!store._isCurrentUser(userId)) return this.getUserAddresses();

        updateState(store, `[profile] user addresses loaded`, {
          addresses: addresses || [],
          addressesLoaded: true,
          isLoading: false,
        });
      } catch (error) {
        // A newer request took the place of this one, and it says how the addresses ended.
        if (isAbortedRequest(error)) return;

        if (!store._isCurrentUser(userId)) return this.getUserAddresses();

        // No notification: every page that asks for them says that they failed, with a button to retry.
        updateState(store, `[profile] user addresses load failed ${error}`, {
          addressesLoaded: false,
          hasAddressesError: true,
          isLoading: false,
        });
      }
    },

    async createAddress(contactData: UserContactForm): Promise<boolean> {
      const userId = store.user()?.id;

      if (!userId) {
        store._notificationService.create('profile.addresses.error.create', 'error');

        return false;
      }

      const previousAddresses = store.addresses();
      const optimisticAddress = { ...contactData, user: userId } as PocketBaseUserAddress;
      const updatedAddresses = contactData.default
        ? previousAddresses.map(address => ({ ...address, default: false }))
        : previousAddresses;

      updateState(store, `[profile] create address optimistic`, {
        addresses: [...updatedAddresses, optimisticAddress],
        isLoading: true,
      });

      try {
        const created = await lastValueFrom(
          store._userAddressService.create(optimisticAddress as Partial<PocketBaseUserAddress>)
        );

        if (!store._isCurrentUser(userId)) return false;

        const currentAddresses = store.addresses();

        updateState(store, `[profile] create address success`, {
          addresses: [...currentAddresses.slice(0, currentAddresses.length - 1), created],
          isLoading: false,
        });

        store._notificationService.create('profile.addresses.success.create', 'success');

        return true;
      } catch (error) {
        // The session may have ended with this request: its addresses must not come back.
        if (store._isCurrentUser(userId)) {
          updateState(store, `[profile] create address failed ${error}`, {
            addresses: previousAddresses,
            isLoading: false,
          });
        }

        store._notifyFailure(userId, 'profile.addresses.error.create');

        return false;
      }
    },

    async deleteAddress(id: string): Promise<boolean> {
      const userId = store.user()?.id;

      updateState(store, `[profile] delete address in process`, { isLoading: true });

      try {
        if (!userId) throw new Error('User not found');

        await lastValueFrom(store._userAddressService.delete(id));

        if (!store._isCurrentUser(userId)) return false;

        updateState(store, `[profile] delete address success`, {
          addresses: store.addresses().filter(address => address.id !== id),
          isLoading: false,
        });

        store._notificationService.create('profile.addresses.success.delete', 'success');

        return true;
      } catch (error) {
        if (store._isCurrentUser(userId)) {
          updateState(store, `[profile] delete address failed ${error}`, { isLoading: false });
        }

        store._notifyFailure(userId, 'profile.addresses.error.delete');

        return false;
      }
    },

    async updateAddress(id: string, contactData: UserContactForm): Promise<boolean> {
      const userId = store.user()?.id;
      const previousAddresses = store.addresses();

      const updatedAddresses = contactData.default
        ? previousAddresses.map(address => ({
            ...address,
            default: address.id === id,
            ...(address.id === id ? contactData : {}),
          }))
        : previousAddresses.map(address =>
            address.id === id ? { ...address, ...contactData } : address
          );

      updateState(store, `[profile] update address optimistic`, {
        addresses: updatedAddresses as PocketBaseUserAddress[],
        isLoading: true,
      });

      try {
        if (!userId) throw new Error('User not found');

        const updated = await lastValueFrom(
          store._userAddressService.update(id, contactData as Partial<PocketBaseUserAddress>)
        );

        if (!store._isCurrentUser(userId)) return false;

        updateState(store, `[profile] update address success`, {
          addresses: store.addresses().map(address => (address.id === id ? updated : address)),
          isLoading: false,
        });

        store._notificationService.create('profile.addresses.success.update', 'success');

        return true;
      } catch (error) {
        // The session may have ended with this request: its addresses must not come back.
        if (store._isCurrentUser(userId)) {
          updateState(store, `[profile] update address failed ${error}`, {
            addresses: previousAddresses,
            isLoading: false,
          });
        }

        store._notifyFailure(userId, 'profile.addresses.error.update');

        return false;
      }
    },

    async setDefaultAddress(id: string): Promise<boolean> {
      const userId = store.user()?.id;

      updateState(store, `[profile] set default address in process`, { isLoading: true });

      try {
        if (!userId) throw new Error('User not found');

        await lastValueFrom(
          store._userAddressService.update(id, { default: true } as Partial<PocketBaseUserAddress>)
        );

        if (!store._isCurrentUser(userId)) return false;

        updateState(store, `[profile] set default address success`, {
          addresses: store.addresses().map(address => ({
            ...address,
            default: address.id === id ? true : false,
          })),
          isLoading: false,
        });

        store._notificationService.create('profile.addresses.success.setDefault', 'success');

        return true;
      } catch (error) {
        if (store._isCurrentUser(userId)) {
          updateState(store, `[profile] set default address failed ${error}`, { isLoading: false });
        }

        store._notifyFailure(userId, 'profile.addresses.error.setDefault');

        return false;
      }
    },

    async getFiscalProfile(): Promise<void> {
      const user = store.user();

      if (!user || store.fiscalProfileLoaded()) return;

      try {
        const fiscalProfile = await lastValueFrom(
          store._userFiscalProfileService.getFirstListItem(`user="${user.id}"`)
        );

        if (!store._isCurrentUser(user.id)) return;

        updateState(store, `[profile] load fiscal profile success`, {
          fiscalProfile,
          fiscalProfileLoaded: true,
        });
      } catch {
        // The session ended with this request: nothing is known about the profile, which is not empty.
        if (!store._isCurrentUser(user.id)) return;

        // A missing fiscal profile (404) is a valid empty state, not an error to surface.
        updateState(store, `[profile] load fiscal profile empty`, {
          fiscalProfile: null,
          fiscalProfileLoaded: true,
        });
      }
    },

    async saveFiscalProfile({
      fiscalName,
      address,
      city,
      zip,
      nif,
    }: UserFiscalProfileForm): Promise<boolean> {
      const user = store.user();

      if (!user) return false;

      // Built explicitly (not spread from `data`) because UserFiscalProfileForm
      // carries an optional `id`, which must never be forwarded in a create/update
      // payload — PocketBase treats the record id as immutable.
      const payload: Partial<PocketBaseUserFiscalProfile> = {
        fiscalName,
        address,
        city,
        zip,
        nif: nif.trim().toUpperCase(),
        user: user.id,
      };
      const current = store.fiscalProfile();

      try {
        const saved = current
          ? await lastValueFrom(store._userFiscalProfileService.update(current.id, payload))
          : await lastValueFrom(store._userFiscalProfileService.create(payload));

        if (!store._isCurrentUser(user.id)) return false;

        updateState(store, `[profile] save fiscal profile success`, { fiscalProfile: saved });
        store._notificationService.create('profile.fiscalData.success.save', 'success');

        return true;
      } catch (error) {
        updateState(store, `[profile] save fiscal profile failed ${error}`, {});
        store._notifyFailure(user.id, 'profile.fiscalData.error.save');

        return false;
      }
    },
  })),
  withHooks({
    /**
     * On store initialization, automatically check for an existing valid session.
     * This enables automatic login restoration when the user refreshes the page.
     * From then on the state follows the session when it ends without a logout (an expired token).
     * @param {typeof pocketBaseUserProfileStore} store - The store instance
     * @returns {void}
     */
    onInit(store) {
      const destroyRef = inject(DestroyRef);

      store.checkAuth();
      // The session has ended, or another tab has replaced it. The new one is not opened here: the page on screen
      // is still the one of the previous user, and a form they left open would save for the next one. A guard
      // opens it with the next page, and `login` its own, after checking the role.
      destroyRef.onDestroy(
        store._authService.onSessionChange(() => {
          const isSameSession =
            store._authService.refreshLoggedIn() &&
            store._isCurrentUser(store._authService.authModel?.id);

          if (store.isAuthenticated() && !isSameSession) {
            updateState(store, `[profile] session ended`, initialState);
          }
        })
      );
    },
  })
);
