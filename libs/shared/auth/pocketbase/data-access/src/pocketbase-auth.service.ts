import { DestroyRef, inject, Injectable, signal } from '@angular/core';
import { AuthFacade, ChangePasswordData } from '@plastik/auth/entities';
import { POCKETBASE_INSTANCE } from '@plastik/core/api-pocketbase';
import { type AuthRecord, type RecordAuthResponse } from 'pocketbase';

@Injectable({
  providedIn: 'root',
})
export class PocketBaseAuthService implements AuthFacade {
  readonly #pb = inject(POCKETBASE_INSTANCE);
  readonly #isLoggedIn = signal(this.#pb.authStore.isValid);

  /**
   * Whether the SDK holds a valid session. It follows every change of the auth store (login, logout,
   * another tab). A token that expires by the clock raises no change: call `refreshLoggedIn()` where
   * the answer must be current.
   */
  readonly loggedIn = this.#isLoggedIn.asReadonly();

  constructor() {
    // `authStore.isValid` is a plain getter, not a signal: a `computed` over it would keep its first
    // answer for ever. The auth store says when it changes, so listen to it instead.
    const unsubscribe = this.#pb.authStore.onChange(() => this.refreshLoggedIn());

    inject(DestroyRef).onDestroy(unsubscribe);
  }

  /**
   * Reads the session again from the SDK and brings `loggedIn` up to date.
   * @returns {boolean} Whether the session is valid right now.
   */
  refreshLoggedIn(): boolean {
    const isValid = this.#pb.authStore.isValid;

    this.#isLoggedIn.set(isValid);

    return isValid;
  }

  /**
   * Closes a session whose token has expired by the clock. The SDK keeps that token in the browser until
   * the next request. A valid session, or none, stays as it is.
   */
  closeExpiredSession(): void {
    if (this.token && !this.#pb.authStore.isValid) {
      this.logout();
    }
  }

  /**
   * Tells when the session changes. That is a sign-in or a logout, here or in another tab, a fresh token for
   * the same user, or a token the client dropped because it had expired or the server refused it.
   * @param {() => void} listener Called each time the auth store changes.
   * @returns {() => void} Stops listening.
   */
  onSessionChange(listener: () => void): () => void {
    return this.#pb.authStore.onChange(() => listener());
  }

  async login(email: string, password: string): Promise<RecordAuthResponse<AuthRecord>> {
    return await this.#pb.collection('users').authWithPassword(email, password);
  }

  /**
   * Asks PocketBase to email a one-time code to the given address.
   * PocketBase answers with an id even when no user holds that address, so this never reveals whether one exists.
   * @param {string} email The address of the user signing in.
   * @returns {Promise<string>} The id of the code request, needed to verify the code.
   */
  async requestOtp(email: string): Promise<string> {
    const { otpId } = await this.#pb.collection('users').requestOTP(email);

    return otpId;
  }

  /**
   * Completes a login with the emailed one-time code as the second factor.
   * @param {string} otpId The id returned by `requestOtp`.
   * @param {string} code The code the user received by email.
   * @param {string} mfaId The id of the pending login, taken from the 401 that `login` rejected with.
   * @returns {Promise<RecordAuthResponse<AuthRecord>>} The auth response; the token is already in the auth store.
   */
  async loginWithOtp(
    otpId: string,
    code: string,
    mfaId: string
  ): Promise<RecordAuthResponse<AuthRecord>> {
    return await this.#pb.collection('users').authWithOTP(otpId, code, { mfaId });
  }

  async register(
    email: string,
    password: string,
    name: string
  ): Promise<RecordAuthResponse<AuthRecord>> {
    return await this.#pb.collection('users').create({
      email,
      password,
      name,
    });
  }

  async requestPassword(email: string): Promise<boolean> {
    return await this.#pb.collection('users').requestPasswordReset(email);
  }

  async confirmPasswordReset(
    token: string,
    password: string,
    passwordConfirm: string
  ): Promise<boolean> {
    return await this.#pb
      .collection('users')
      .confirmPasswordReset(token, password, passwordConfirm);
  }

  async requestEmailChange(newEmail: string): Promise<boolean> {
    return await this.#pb.collection('users').requestEmailChange(newEmail);
  }

  async confirmEmailChange(token: string, password: string): Promise<boolean> {
    return await this.#pb.collection('users').confirmEmailChange(token, password);
  }

  /**
   * Changes the password of a user and signs them in again with the new one.
   * @param {string} id The id of the user.
   * @param {string} email The email of the user.
   * @param {ChangePasswordData} passwords The current password and the new one, twice.
   * @returns {Promise<RecordAuthResponse<AuthRecord> | null>} The new session, or null when the password changed
   * but the session of the user had ended meanwhile, so nobody was signed in.
   */
  async changePassword(
    id: string,
    email: string,
    passwords: ChangePasswordData
  ): Promise<RecordAuthResponse<AuthRecord> | null> {
    // Not `collection('users').update()`: when the server says that the change ends the tokens of the user,
    // it empties the auth store, and that would look like a session closed in another tab.
    await this.#pb.send(`/api/collections/users/records/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: {
        oldPassword: passwords.oldPassword,
        password: passwords.password,
        passwordConfirm: passwords.passwordConfirm,
      },
    });

    // The session is shared between tabs: the login below would replace the one of another user, or open
    // again one the user has closed.
    if (this.#pb.authStore.record?.id !== id) return null;

    // Changing the password rotates the user's tokenKey, invalidating the current
    // JWT — re-authenticate with the new password to keep the session alive.
    return await this.#pb.collection('users').authWithPassword(email, passwords.password);
  }

  async updateProfile(id: string, profile: { name: string; phone: string }): Promise<AuthRecord> {
    return await this.#pb.collection('users').update(id, profile);
  }

  async updateLanguage(id: string, language: string): Promise<AuthRecord> {
    return await this.#pb.collection('users').update(id, { language });
  }

  async updateAvatar(id: string, file: File): Promise<AuthRecord> {
    const formData = new FormData();

    formData.append('avatar', file, file.name);

    return await this.#pb.collection('users').update(id, formData);
  }

  async deleteAvatar(id: string): Promise<AuthRecord> {
    return await this.#pb.collection('users').update(id, { avatar: null });
  }

  async convertTrialToActive(id: string): Promise<AuthRecord> {
    const updated = await this.#pb.collection('users').update(id, {
      membershipStatus: 'ACTIVE',
      trialEndsAt: null,
    });

    await this.#pb.collection('users').authRefresh();

    return updated;
  }

  logout(): void {
    this.#pb.authStore.clear();
  }

  get token(): string {
    return this.#pb.authStore.token;
  }

  get authModel(): AuthRecord | null {
    return this.#pb.authStore.record;
  }
}
