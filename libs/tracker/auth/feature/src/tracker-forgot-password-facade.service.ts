import { inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthFormFacade, AuthFormMessage, RequestPasswordData } from '@plastik/auth/entities';
import { FORM_TOKEN, FormConfig } from '@plastik/core/entities';
import { trackerSessionStore } from '@plastik/tracker/auth/data-access';
import { TRACKER_URLS } from '@plastik/tracker/entities';

const REQUEST_FAILED: AuthFormMessage = {
  type: 'error',
  title: 'auth.forgotPassword.failed.title',
  body: 'auth.forgotPassword.failed.body',
};

/**
 * Asks for the email that sets a new password. The server answers the same for an address with no
 * account, so a failure here never tells which addresses have one.
 */
@Injectable()
export class TrackerForgotPasswordFacadeService implements AuthFormFacade<RequestPasswordData> {
  readonly #session = inject(trackerSessionStore);
  readonly #router = inject(Router);
  readonly #isLoading = signal(false);
  readonly #error = signal<AuthFormMessage | null>(null);

  readonly formConfig = inject<FormConfig<RequestPasswordData>>(FORM_TOKEN);
  readonly isLoading = this.#isLoading.asReadonly();
  readonly error = this.#error.asReadonly();

  async onSubmit(request: RequestPasswordData): Promise<void> {
    if (this.#isLoading()) return;

    this.#isLoading.set(true);
    this.clearError();

    const email = request.email.trim();
    const startUrl = this.#router.url;
    const isSent = await this.#session.requestPasswordReset(email);

    if (!isSent) {
      this.#error.set(REQUEST_FAILED);
    } else if (this.#router.url === startUrl) {
      // Whoever left the screen in the meantime stays where they went.
      await this.#router.navigateByUrl(TRACKER_URLS.forgotPasswordSent, { state: { email } });
    }

    this.#isLoading.set(false);
  }

  clearError(): void {
    this.#error.set(null);
  }
}
