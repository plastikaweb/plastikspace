import { EnvironmentProviders, Provider, Type } from '@angular/core';
import { MAT_FORM_FIELD_DEFAULT_OPTIONS } from '@angular/material/form-field';
import { Route } from '@angular/router';
import {
  loginFormConfig,
  requestPasswordFormConfig,
  resetPasswordFormConfig,
} from '@plastik/auth/config/util';
import { AUTH_FORM_FACADE } from '@plastik/auth/entities';
import { FORM_TOKEN } from '@plastik/core/entities';
import { providePasswordWithVisibilityFormly } from '@plastik/shared/form/password';
import { providePlainInputFormly } from '@plastik/shared/form/util';
import { trackerAnonymousGuard } from '@plastik/tracker/auth/data-access';

import { TrackerForgotPasswordFacadeService } from './tracker-forgot-password-facade.service';
import { TrackerForgotPasswordSentComponent } from './tracker-forgot-password-sent.component';
import { TrackerForgotPasswordComponent } from './tracker-forgot-password.component';
import { TrackerLoginFacadeService } from './tracker-login-facade.service';
import { TrackerLoginComponent } from './tracker-login.component';
import { TrackerResetPasswordFacadeService } from './tracker-reset-password-facade.service';
import { TrackerResetPasswordComponent } from './tracker-reset-password.component';

/**
 * The fields of the tracker carry no icon, and the label already says what the placeholder would. The
 * room under a field grows with its notice, which takes two lines on a narrow screen.
 */
const PLAIN_FIELD = {
  addonLeft: undefined,
  placeholder: undefined,
  subscriptSizing: 'dynamic',
} as const;

/**
 * The longest password the server takes. The shared field stops at 25 unless it is told otherwise, which
 * would cut a pasted one without a word.
 */
const PASSWORD_MAX_LENGTH = 71;

/**
 * Gives a screen its facade and its form. The facade goes by its class and under the token that the
 * shared auth screen reads, and the form comes with the Formly pieces it is built from. The look of the
 * fields is said here because its token brings the form field of Material, some 100 kB that the first bundle
 * of the app does not need.
 * @param {Type<unknown>} facade The class of the facade.
 * @param {() => unknown} formConfig Builds the form.
 * @returns {(Provider | EnvironmentProviders)[]} The providers of the route.
 */
function provideScreen(
  facade: Type<unknown>,
  formConfig: () => unknown
): (Provider | EnvironmentProviders)[] {
  return [
    facade,
    { provide: AUTH_FORM_FACADE, useExisting: facade },
    { provide: MAT_FORM_FIELD_DEFAULT_OPTIONS, useValue: { appearance: 'outline' } },
    { provide: FORM_TOKEN, useFactory: formConfig },
    providePlainInputFormly(),
    providePasswordWithVisibilityFormly(),
  ];
}

export const trackerLoginRoutes: Route[] = [
  {
    path: '',
    title: 'auth.login.title',
    component: TrackerLoginComponent,
    canActivate: [trackerAnonymousGuard],
    providers: provideScreen(TrackerLoginFacadeService, () =>
      loginFormConfig({
        fieldProps: PLAIN_FIELD,
        // Only the server knows which passwords are right, so the form asks for no length.
        passwordProps: { minLength: undefined, maxLength: PASSWORD_MAX_LENGTH },
      })
    ),
  },
];

export const trackerForgotPasswordRoutes: Route[] = [
  {
    path: '',
    title: 'auth.forgotPassword.title',
    component: TrackerForgotPasswordComponent,
    canActivate: [trackerAnonymousGuard],
    providers: provideScreen(TrackerForgotPasswordFacadeService, () =>
      requestPasswordFormConfig({ fieldProps: PLAIN_FIELD })
    ),
  },
];

export const trackerForgotPasswordSentRoutes: Route[] = [
  {
    path: '',
    title: 'auth.forgotPasswordSent.title',
    component: TrackerForgotPasswordSentComponent,
    canActivate: [trackerAnonymousGuard],
  },
];

/**
 * Open to a browser with a session too: the link of the email has to work wherever it is opened.
 */
export const trackerResetPasswordRoutes: Route[] = [
  {
    path: '',
    title: 'auth.resetPassword.title',
    component: TrackerResetPasswordComponent,
    providers: provideScreen(TrackerResetPasswordFacadeService, () =>
      resetPasswordFormConfig({ fieldProps: { ...PLAIN_FIELD, maxLength: PASSWORD_MAX_LENGTH } })
    ),
  },
];
