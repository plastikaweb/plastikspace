import { LiveAnnouncer } from '@angular/cdk/a11y';
import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { loginCodeFormConfig } from '@plastik/auth/config/util';
import {
  AUTH_LOGIN_ERRORS,
  AuthFormFacade,
  AuthFormMessage,
  LoginCodeData,
  LoginData,
} from '@plastik/auth/entities';
import { pocketBaseUserProfileStore } from '@plastik/auth/pocketbase/data-access';
import { FORM_TOKEN, FormConfig } from '@plastik/core/entities';
import {
  ECO_ADMIN_ALLOWED_ROLES,
  ecoAdminHomeFor,
  EcoAdminRole,
  isEcoAdminRole,
  resolveReturnUrl,
} from '@plastik/eco-admin/auth/data-access';

/**
 * Where the login is: asking for the address and the password, or for the emailed code that an
 * administrator's account demands after them (AQ-05, design Round 42).
 */
export type EcoAdminLoginStep = 'credentials' | 'code';

/**
 * How many seconds pass before another code can be asked for.
 */
export const ECO_ADMIN_LOGIN_CODE_RESEND_WAIT = 30;

/**
 * The id of the text that says where the code was sent and how long it lasts. The code field is
 * described by it.
 */
export const ECO_ADMIN_LOGIN_CODE_INTRO_ID = 'ecoAdminLoginCodeIntro';

/**
 * Why a login attempt ended without a session, as the screen says it. `wrong` is the one every
 * login screen shares (`AUTH_LOGIN_ERRORS`); the rest are the panel's own. Their keys are written
 * out in full because the i18n validator cannot follow a key built at run time.
 *
 * - `member`: the credentials are right but the account is a storefront member's. A warning, not an error.
 * - `codeNotSent`: PocketBase did not take the request for a code, the first one or a later one.
 * - `codeWrong`: the code is wrong, expired or already used. PocketBase does not tell them apart.
 * - `codeUnchecked`: the check of the code got no answer, or one that says nothing about the code.
 * - `tooManyAttempts`: PocketBase stopped checking codes for a while. A warning: the wait ends by
 *   itself, and by then the code has run out, so the text asks for a new one.
 * - `expired`: the pending login itself ran out. A warning: the user starts again from the password.
 */
export const ECO_ADMIN_LOGIN_ERRORS = {
  wrong: AUTH_LOGIN_ERRORS.wrong,
  member: {
    type: 'warning',
    title: 'auth.login.error.member.title',
    body: 'auth.login.error.member.body',
  },
  codeNotSent: {
    type: 'error',
    title: 'auth.login.error.codeNotSent.title',
    body: 'auth.login.error.codeNotSent.body',
  },
  codeWrong: {
    type: 'error',
    title: 'auth.login.error.codeWrong.title',
    body: 'auth.login.error.codeWrong.body',
  },
  codeUnchecked: {
    type: 'error',
    title: 'auth.login.error.codeUnchecked.title',
    body: 'auth.login.error.codeUnchecked.body',
  },
  tooManyAttempts: {
    type: 'warning',
    title: 'auth.login.error.tooManyAttempts.title',
    body: 'auth.login.error.tooManyAttempts.body',
  },
  expired: {
    type: 'warning',
    title: 'auth.login.error.expired.title',
    body: 'auth.login.error.expired.body',
  },
} as const satisfies Record<string, AuthFormMessage>;

/**
 * Whose session was opened, which decides where the administrator is taken and what the screen says
 * meanwhile: `global` to the list of cooperatives, `tenant` to the dashboard of their own.
 */
export const ECO_ADMIN_LOGIN_SUCCESSES = {
  global: {
    type: 'success',
    title: 'auth.login.success.title',
    body: 'auth.login.success.redirectGlobal',
  },
  tenant: {
    type: 'success',
    title: 'auth.login.success.title',
    body: 'auth.login.success.redirectTenant',
  },
} as const satisfies Record<string, AuthFormMessage>;

/**
 * What the code step says that is neither a failure nor a session.
 *
 * - `codeResent`: another code was asked for and PocketBase took the request.
 */
export const ECO_ADMIN_LOGIN_NOTICES = {
  codeResent: {
    type: 'info',
    title: 'auth.login.code.resent',
  },
} as const satisfies Record<string, AuthFormMessage>;

/**
 * @description Facade service for the Eco Admin Auth Login feature, built like the storefront's:
 * the route provides it under `AUTH_FORM_FACADE` and gives it the form under `FORM_TOKEN`.
 *
 * It opens a session for administrators only, in two steps: the address and the password, then the
 * code PocketBase emails to an administrator. It says on the screen why an attempt failed (never in
 * a toast) and takes the administrator home. The route may keep one instance across visits, which
 * is why the screen calls `reset()` when it goes away.
 */
@Injectable()
export class EcoAdminAuthLoginFacadeService implements AuthFormFacade<LoginData> {
  readonly #profileStore = inject(pocketBaseUserProfileStore);
  readonly #router = inject(Router);
  readonly #route = inject(ActivatedRoute);
  readonly #liveAnnouncer = inject(LiveAnnouncer);
  readonly #translate = inject(TranslateService);
  readonly #isLoading = signal(false);
  readonly #error = signal<AuthFormMessage | null>(null);
  readonly #session = signal<AuthFormMessage | null>(null);
  readonly #notice = signal<AuthFormMessage | null>(null);
  readonly #step = signal<EcoAdminLoginStep>('credentials');
  readonly #email = signal('');
  readonly #credentials = signal<LoginData | null>(null);
  readonly #shouldFocusEmail = signal(false);
  readonly #isSendingCode = signal(false);
  readonly #resendWait = signal(0);
  readonly #codeResets = signal(0);
  #resendTimer: ReturnType<typeof setInterval> | null = null;
  #visit = 0;

  readonly formConfig = inject(FORM_TOKEN) as FormConfig<LoginData>;
  /**
   * The form of the code step. Its field is described by the text of `ECO_ADMIN_LOGIN_CODE_INTRO_ID`.
   */
  readonly codeFormConfig: FormConfig<LoginCodeData> = loginCodeFormConfig({
    describedBy: ECO_ADMIN_LOGIN_CODE_INTRO_ID,
  });
  readonly isLoading = this.#isLoading.asReadonly();
  readonly error = this.#error.asReadonly();
  /**
   * The session that was opened or, in the code step, the new code that was sent.
   */
  readonly success = computed(() => this.#session() ?? this.#notice());
  readonly step = this.#step.asReadonly();
  /**
   * The address the code was sent to, as it was typed.
   */
  readonly email = this.#email.asReadonly();
  /**
   * What the first step opens with after the way back from the code step: the address, and no
   * password. Null on a visit that has not left the first step.
   */
  readonly credentials = this.#credentials.asReadonly();
  /**
   * Whether the first step takes the focus to its address field: after «back» it does, and after
   * a pending login that ran out it does not, because the notice has the focus then.
   */
  readonly shouldFocusEmail = this.#shouldFocusEmail.asReadonly();
  /**
   * Whether another code is being asked for. The first code has no state of its own: the card
   * stays as it is while the form is sent.
   */
  readonly isSendingCode = this.#isSendingCode.asReadonly();
  /**
   * The seconds left before another code can be asked for. Zero once they have passed.
   */
  readonly resendWait = this.#resendWait.asReadonly();
  /**
   * How many new codes were sent on this visit. Each one empties the code field: the code it held
   * no longer works from this screen.
   */
  readonly codeResets = this.#codeResets.asReadonly();
  readonly canResendCode = computed(
    () =>
      this.#step() === 'code' && this.#resendWait() === 0 && !this.#isLoading() && !this.#session()
  );

  constructor() {
    inject(DestroyRef).onDestroy(() => this.#stopResendWait());
  }

  /**
   * @description Handles the submission of the login form. Never rejects, and ignores an attempt
   * made while another one runs or after a session was opened. An account that asks for the
   * emailed code is sent one, and the login moves to the code step once PocketBase takes that request.
   * @param {LoginData} credentials The address and the password as typed.
   * @returns {Promise<void>} A promise that resolves when the attempt is over; how it ended is in `error()`, `success()` or `step()`.
   */
  async onSubmit(credentials: LoginData): Promise<void> {
    if (this.#isLoading() || this.#session()) {
      return;
    }

    const role = await this.#openSession(credentials);

    if (role) {
      await this.#enter(role);
    }
  }

  /**
   * @description Handles the submission of the code form. Never rejects, and ignores a code sent
   * outside the code step, while a request runs or after a session was opened.
   * @param {LoginCodeData} codeData The code as the field holds it: digits only.
   * @returns {Promise<void>} A promise that resolves when the check is over; how it ended is in `error()`, `success()` or `step()`.
   */
  async verifyCode(codeData: LoginCodeData): Promise<void> {
    if (this.#step() !== 'code' || this.#isLoading() || this.#session()) {
      return;
    }

    const role = await this.#checkCode(codeData.code);

    if (role) {
      await this.#enter(role);
    }
  }

  /**
   * @description Asks for another code, once the wait after the last one is over. Never rejects.
   * A request PocketBase takes replaces the code the screen can check, even when its email is never
   * delivered: the screen cannot know. A request that fails leaves the last code as it was, and
   * another one can be asked for at once.
   * @returns {Promise<boolean>} Whether a new code was asked for. False while one cannot be, and on a failure, whose reason is in `error()`.
   */
  async resendCode(): Promise<boolean> {
    if (!this.canResendCode()) {
      return false;
    }

    this.#error.set(null);
    this.#notice.set(null);
    this.#isSendingCode.set(true);
    this.#isLoading.set(true);

    try {
      if (!(await this.#profileStore.requestLoginCode())) {
        this.#fail(ECO_ADMIN_LOGIN_ERRORS.codeNotSent);

        return false;
      }

      this.#codeResets.update(count => count + 1);
      this.#notice.set(ECO_ADMIN_LOGIN_NOTICES.codeResent);
      this.#startResendWait();

      return true;
    } catch {
      this.#fail(ECO_ADMIN_LOGIN_ERRORS.codeNotSent);

      return false;
    } finally {
      this.#isSendingCode.set(false);
      this.#isLoading.set(false);
    }
  }

  /**
   * @description Takes the way back from the code step. It drops the pending login and shows the
   * first step again, with the address kept, no password and the focus on the address. It serves
   * to sign in with another account, or to start again without typing the address.
   */
  backToCredentials(): void {
    if (this.#step() !== 'code' || this.#isLoading() || this.#session()) {
      return;
    }

    this.#profileStore.cancelLoginChallenge();
    this.#error.set(null);
    this.#leaveCodeStep(true);
  }

  /**
   * @description Hides what the last attempt left on the screen. That is the reason of a failure,
   * or the notice of a new code. Called as soon as a field is edited.
   *
   * The reason is also taken away when a new attempt starts and comes back with its answer: that
   * is what makes the card shake again (see `eco-shake-on-error` in `libs/eco/styles`).
   */
  clearError(): void {
    if (!this.#isLoading()) {
      this.#error.set(null);
      this.#notice.set(null);
    }
  }

  /**
   * @description Forgets the visit. It drops a pending login, stops the wait for another code and
   * goes back to an empty first step. The screen calls it when it goes away, because this instance
   * may outlive it and the next visit must start from nothing.
   */
  reset(): void {
    this.#visit += 1;

    if (this.#step() === 'code') {
      this.#profileStore.cancelLoginChallenge();
    }

    this.#stopResendWait();
    this.#step.set('credentials');
    this.#email.set('');
    this.#credentials.set(null);
    this.#shouldFocusEmail.set(false);
    this.#notice.set(null);
    this.#error.set(null);
  }

  /**
   * Asks the store for a session of an administrator.
   * @param {LoginData} credentials The address and the password as typed.
   * @returns {Promise<EcoAdminRole | null>} The role of the administrator, or null: with the reason
   * in `error()`, or in the code step when the account asks for the emailed code.
   */
  async #openSession(credentials: LoginData): Promise<EcoAdminRole | null> {
    const email = credentials.email.trim();

    if (!email || !credentials.password) {
      // Nothing to check against the server, and no different text for it either.
      return this.#fail(ECO_ADMIN_LOGIN_ERRORS.wrong);
    }

    this.#error.set(null);
    this.#isLoading.set(true);

    try {
      const outcome = await this.#profileStore.login(
        { email, password: credentials.password },
        { allowedRoles: ECO_ADMIN_ALLOWED_ROLES, notifyOnFailure: false }
      );

      switch (outcome) {
        case 'authenticated':
          return this.#adminRole();
        case 'role-rejected':
          return this.#fail(ECO_ADMIN_LOGIN_ERRORS.member);
        case 'mfa-required':
          return await this.#sendFirstCode(email);
        default:
          return this.#fail(ECO_ADMIN_LOGIN_ERRORS.wrong);
      }
    } catch {
      return this.#fail(ECO_ADMIN_LOGIN_ERRORS.wrong);
    } finally {
      this.#isLoading.set(false);
    }
  }

  /**
   * Asks for the first code of a pending login. The login moves to the code step once PocketBase
   * takes the request: until then there is no code to type, and saying one was sent would be false.
   * @param {string} email The address of the account, as it was typed.
   * @returns {Promise<null>} Null: no session is open yet. A request that fails leaves the reason in `error()`.
   */
  async #sendFirstCode(email: string): Promise<null> {
    const visit = this.#visit;
    const isCodeRequested = await this.#profileStore.requestLoginCode();

    if (visit !== this.#visit) {
      // The screen went away meanwhile: the next visit must not open on a code nobody asked for.
      this.#profileStore.cancelLoginChallenge();

      return null;
    }

    if (!isCodeRequested) {
      // «Sign in» tries again from the password, so the login nobody will finish is dropped.
      this.#profileStore.cancelLoginChallenge();

      return this.#fail(ECO_ADMIN_LOGIN_ERRORS.codeNotSent);
    }

    this.#email.set(email);
    this.#notice.set(null);
    this.#step.set('code');
    this.#startResendWait();

    return null;
  }

  /**
   * Asks the store to finish the pending login with the emailed code.
   * @param {string} code The code as the field holds it.
   * @returns {Promise<EcoAdminRole | null>} The role of the administrator, or null with the reason in `error()`.
   */
  async #checkCode(code: string): Promise<EcoAdminRole | null> {
    this.#error.set(null);
    this.#notice.set(null);
    this.#isLoading.set(true);

    try {
      const outcome = await this.#profileStore.verifyLoginCode(code, {
        allowedRoles: ECO_ADMIN_ALLOWED_ROLES,
      });

      switch (outcome) {
        case 'authenticated':
          return this.#adminRole() ?? this.#leaveCodeStep(false);
        case 'role-rejected':
          this.#leaveCodeStep(false);

          return this.#fail(ECO_ADMIN_LOGIN_ERRORS.member);
        case 'challenge-expired':
          this.#leaveCodeStep(false);

          return this.#fail(ECO_ADMIN_LOGIN_ERRORS.expired);
        case 'invalid-code':
          return this.#fail(ECO_ADMIN_LOGIN_ERRORS.codeWrong);
        case 'too-many-attempts':
          return this.#fail(ECO_ADMIN_LOGIN_ERRORS.tooManyAttempts);
        default:
          return this.#fail(ECO_ADMIN_LOGIN_ERRORS.codeUnchecked);
      }
    } catch {
      return this.#fail(ECO_ADMIN_LOGIN_ERRORS.codeUnchecked);
    } finally {
      this.#isLoading.set(false);
    }
  }

  /**
   * Says a session is open and takes the administrator home.
   * @param {EcoAdminRole} role The role of the administrator.
   */
  async #enter(role: EcoAdminRole): Promise<void> {
    const success =
      role === 'GLOBAL_ADMIN' ? ECO_ADMIN_LOGIN_SUCCESSES.global : ECO_ADMIN_LOGIN_SUCCESSES.tenant;

    // No other code will be asked for: the wait stops, and the session keeps the button off.
    this.#stopResendWait();
    this.#notice.set(null);
    this.#session.set(success);
    // The screen is destroyed by the navigation below, so a live region in it would be cut short.
    // The announcer lives in the document and outlasts the route.
    void this.#liveAnnouncer.announce(
      `${this.#translate.instant(success.title)} ${this.#translate.instant(success.body)}`,
      'polite'
    );

    try {
      await this.#router.navigateByUrl(
        resolveReturnUrl(this.#route.snapshot.queryParamMap.get('returnUrl'), ecoAdminHomeFor(role))
      );
    } finally {
      // This instance outlives the screen: the next visit must not find a session announced.
      this.#session.set(null);
    }
  }

  #adminRole(): EcoAdminRole | null {
    const role = this.#profileStore.user()?.role;

    if (!isEcoAdminRole(role)) {
      // `allowedRoles` makes this unreachable; it is here so a session of another role can never stay open.
      this.#profileStore.logout();

      return this.#fail(ECO_ADMIN_LOGIN_ERRORS.member);
    }

    return role;
  }

  /**
   * Shows the first step again with the address kept and no password. The pending login is over
   * by then: dropped by the caller, or by the store.
   * @param {boolean} shouldFocusEmail Whether the address field takes the focus.
   * @returns {null} Null, for a caller that ends its attempt with it.
   */
  #leaveCodeStep(shouldFocusEmail: boolean): null {
    this.#stopResendWait();
    this.#notice.set(null);
    this.#credentials.set({ email: this.#email(), password: '' });
    this.#shouldFocusEmail.set(shouldFocusEmail);
    this.#step.set('credentials');

    return null;
  }

  #startResendWait(): void {
    this.#stopResendWait();
    this.#resendWait.set(ECO_ADMIN_LOGIN_CODE_RESEND_WAIT);
    this.#resendTimer = setInterval(() => {
      this.#resendWait.update(seconds => Math.max(seconds - 1, 0));

      if (this.#resendWait() === 0) {
        this.#stopResendWait();
      }
    }, 1000);
  }

  #stopResendWait(): void {
    if (this.#resendTimer !== null) {
      clearInterval(this.#resendTimer);
      this.#resendTimer = null;
    }

    this.#resendWait.set(0);
  }

  #fail(error: AuthFormMessage): null {
    this.#error.set(error);

    return null;
  }
}
