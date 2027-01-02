import { inject, Injectable, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {
  AUTH_LOGIN_ERRORS,
  AuthFormFacade,
  AuthFormMessage,
  LoginData,
} from '@plastik/auth/entities';
import { resolveReturnUrl } from '@plastik/auth/pocketbase/data-access';
import { FORM_TOKEN, FormConfig } from '@plastik/core/entities';
import { trackerSessionStore } from '@plastik/tracker/auth/data-access';
import { TRACKER_URLS } from '@plastik/tracker/entities';

/**
 * Why a sign-in ended without a session, as the screen says it. The keys are written out in full
 * because the i18n validator cannot follow a key built at run time.
 */
const LOGIN_ERRORS = {
  wrong: AUTH_LOGIN_ERRORS.wrong,
  failed: {
    type: 'error',
    title: 'auth.login.error.failed.title',
    body: 'auth.login.error.failed.body',
  },
} as const satisfies Record<string, AuthFormMessage>;

/**
 * Signs the user in and takes them to the screen they asked for.
 */
@Injectable()
export class TrackerLoginFacadeService implements AuthFormFacade<LoginData> {
  readonly #session = inject(trackerSessionStore);
  readonly #router = inject(Router);
  readonly #route = inject(ActivatedRoute);
  readonly #isLoading = signal(false);
  readonly #error = signal<AuthFormMessage | null>(null);

  readonly formConfig = inject<FormConfig<LoginData>>(FORM_TOKEN);
  readonly isLoading = this.#isLoading.asReadonly();
  readonly error = this.#error.asReadonly();

  async onSubmit({ email, password }: LoginData): Promise<void> {
    if (this.#isLoading()) return;

    this.#isLoading.set(true);
    this.clearError();

    const outcome = await this.#session.signIn(email.trim(), password);

    if (outcome === 'signed-in') {
      await this.#router.navigateByUrl(
        resolveReturnUrl(
          this.#route.snapshot.queryParamMap.get('returnUrl'),
          '/',
          TRACKER_URLS.login
        )
      );
    } else {
      this.#error.set(LOGIN_ERRORS[outcome]);
    }

    this.#isLoading.set(false);
  }

  clearError(): void {
    this.#error.set(null);
  }
}
