import { OVERLAY_DEFAULT_CONFIG } from '@angular/cdk/overlay';
import { registerLocaleData } from '@angular/common';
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
} from '@angular/core';
import {
  TitleStrategy,
  provideRouter,
  withComponentInputBinding,
  withAutoCleanupInjectors,
  withInMemoryScrolling,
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
import { TranslateFormatJsCompiler } from 'ngx-translate-formatjs-compiler';
import { firstValueFrom } from 'rxjs';

import { appRoutes } from './app.routes';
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
      withInMemoryScrolling({ anchorScrolling: 'enabled', scrollPositionRestoration: 'top' })
    ),
    provideHttpClient(),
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
    { provide: TitleStrategy, useExisting: TrackerTitleStrategy },
    // The development server does not build `ngsw-worker.js`.
    provideServiceWorker('ngsw-worker.js', {
      enabled: !isDevMode(),
      registrationStrategy: 'registerImmediately',
    }),
  ],
};
