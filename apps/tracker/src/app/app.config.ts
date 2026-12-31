import { OVERLAY_DEFAULT_CONFIG } from '@angular/cdk/overlay';
import { PlatformLocation, registerLocaleData } from '@angular/common';
import { provideHttpClient } from '@angular/common/http';
import localeCa from '@angular/common/locales/ca';
import {
  ApplicationConfig,
  LOCALE_ID,
  inject,
  isDevMode,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
  provideZonelessChangeDetection,
  signal,
} from '@angular/core';
import { MAT_ICON_DEFAULT_OPTIONS } from '@angular/material/icon';
import {
  TitleStrategy,
  provideRouter,
  withComponentInputBinding,
  withAutoCleanupInjectors,
  withInMemoryScrolling,
  withNavigationErrorHandler,
  withRouterConfig,
  withViewTransitions,
} from '@angular/router';
import { provideServiceWorker } from '@angular/service-worker';
import {
  TranslateService,
  provideTranslateCompiler,
  provideTranslateService,
} from '@ngx-translate/core';
import { provideTranslateHttpLoader } from '@ngx-translate/http-loader';
import { AUTH_SCREEN_DEFAULTS, AuthScreenDefaults } from '@plastik/auth/entities';
import { POCKETBASE_INSTANCE, pocketBaseFactory } from '@plastik/core/api-pocketbase';
import { providePocketBaseEnv } from '@plastik/core/environments';
import { TrackerPlatformLocation } from '@plastik/tracker/util/platform-location';
import { TranslateFormatJsCompiler } from 'ngx-translate-formatjs-compiler';
import { firstValueFrom } from 'rxjs';

import { environment } from '../environments/environment';
import { TRACKER_APP_NAME } from './app-name';
import { appRoutes } from './app.routes';
import { openLoadError } from './load-error/load-error';
import { TrackerTitleStrategy } from './tracker-title.strategy';

registerLocaleData(localeCa);

/**
 * The only language of the app. `index.html` and `manifest.webmanifest` declare the same one.
 */
const LANGUAGE = 'ca';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZonelessChangeDetection(),
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      appRoutes,
      withViewTransitions({ skipInitialTransition: true }),
      withComponentInputBinding(),
      withAutoCleanupInjectors(),
      withRouterConfig({ onSameUrlNavigation: 'reload' }),
      withInMemoryScrolling({ anchorScrolling: 'enabled', scrollPositionRestoration: 'top' }),
      withNavigationErrorHandler(openLoadError)
    ),
    // So that the back button closes an open sheet, and the router does not load the screen again.
    { provide: PlatformLocation, useExisting: TrackerPlatformLocation },
    provideHttpClient(),
    providePocketBaseEnv(environment),
    { provide: POCKETBASE_INSTANCE, useFactory: pocketBaseFactory },
    provideTranslateService({
      loader: provideTranslateHttpLoader({ prefix: '/i18n/', suffix: '.json', failOnError: true }),
      compiler: provideTranslateCompiler(TranslateFormatJsCompiler),
      fallbackLang: LANGUAGE,
      lang: LANGUAGE,
    }),
    provideAppInitializer(async () => {
      const translate = inject(TranslateService);

      try {
        // The first screen waits for its texts, so no translation key is ever painted.
        await firstValueFrom(translate.use(LANGUAGE));
      } catch {
        // The app starts anyway, with the keys in place of the texts, and ngx-translate logs it.
      }
    }),
    { provide: LOCALE_ID, useValue: LANGUAGE },
    // The focus ring of `core_a11y` is drawn on the page, and a popover opens above the page: with it, a
    // dialog or a menu shows no focus.
    { provide: OVERLAY_DEFAULT_CONFIG, useValue: { usePopover: false } },
    { provide: MAT_ICON_DEFAULT_OPTIONS, useValue: { fontSet: 'material-symbols-outlined' } },
    {
      provide: AUTH_SCREEN_DEFAULTS,
      useFactory: (): AuthScreenDefaults => ({ title: signal(TRACKER_APP_NAME).asReadonly() }),
    },
    { provide: TitleStrategy, useExisting: TrackerTitleStrategy },
    // The development server does not build `ngsw-worker.js`.
    provideServiceWorker('ngsw-worker.js', {
      enabled: !isDevMode(),
      registrationStrategy: 'registerImmediately',
    }),
  ],
};
