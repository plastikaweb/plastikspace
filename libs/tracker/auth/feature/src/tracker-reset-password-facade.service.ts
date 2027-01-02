import { computed, inject, Injectable, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import {
  AUTH_RESET_PASSWORD_MESSAGES,
  AuthFormFacade,
  AuthFormMessage,
  ResetPasswordData,
} from '@plastik/auth/entities';
import { FORM_TOKEN, FormConfig } from '@plastik/core/entities';
import {
  TrackerPasswordResetOutcome,
  trackerSessionStore,
} from '@plastik/tracker/auth/data-access';
import { TRACKER_URLS } from '@plastik/tracker/entities';
import { map } from 'rxjs';

const { done, expired } = AUTH_RESET_PASSWORD_MESSAGES;

/**
 * The shared messages, with their links to the screens of this app: theirs are the routes of eco.
 */
const OUTCOMES = {
  changed: { ...done, link: { ...done.link, route: TRACKER_URLS.login } },
  expired: { ...expired, link: { ...expired.link, route: TRACKER_URLS.forgotPassword } },
} as const satisfies Record<string, AuthFormMessage>;

/**
 * The failures after which the same link still works, so the form stays on the screen.
 */
const RETRY_ERRORS = {
  rejected: {
    type: 'error',
    title: 'auth.resetPassword.rejected.title',
    body: 'auth.resetPassword.rejected.body',
  },
  failed: {
    type: 'error',
    title: 'auth.resetPassword.failed.title',
    body: 'auth.resetPassword.failed.body',
  },
} as const satisfies Record<string, AuthFormMessage>;

/**
 * Sets a new password with the token of the emailed link.
 */
@Injectable()
export class TrackerResetPasswordFacadeService implements AuthFormFacade<ResetPasswordData> {
  readonly #session = inject(trackerSessionStore);
  readonly #token = toSignal(
    inject(ActivatedRoute).queryParamMap.pipe(map(params => params.get('token') ?? '')),
    { initialValue: '' }
  );
  readonly #isLoading = signal(false);
  readonly #result = signal<TrackerPasswordResetOutcome | null>(null);

  readonly formConfig = inject<FormConfig<ResetPasswordData>>(FORM_TOKEN);
  readonly isLoading = this.#isLoading.asReadonly();
  readonly isChanged = computed(() => this.#result() === 'changed');

  /**
   * How the flow ended, in place of the form. A URL with no token starts here.
   */
  readonly outcome = computed<AuthFormMessage | null>(() => {
    if (this.isChanged()) return OUTCOMES.changed;

    return !this.#token() || this.#result() === 'expired' ? OUTCOMES.expired : null;
  });

  /**
   * Why the last attempt failed when trying again can still work.
   */
  readonly error = computed<AuthFormMessage | null>(() => {
    const result = this.#result();

    return result === 'rejected' || result === 'failed' ? RETRY_ERRORS[result] : null;
  });

  readonly canSubmit = computed(() => this.outcome() === null);

  async onSubmit({ password }: ResetPasswordData): Promise<void> {
    if (this.#isLoading() || !this.canSubmit()) return;

    this.#isLoading.set(true);
    this.clearError();
    this.#result.set(await this.#session.resetPassword(this.#token(), password));
    this.#isLoading.set(false);
  }

  clearError(): void {
    if (this.error()) this.#result.set(null);
  }
}
