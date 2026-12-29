import { ProviderToken, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Routes } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { AUTH_SCREEN_DEFAULTS } from '@plastik/auth/entities';
import { trackerSessionStore } from '@plastik/tracker/auth/data-access';

/**
 * What the specs of this library ask a screen. No code of the application imports this file.
 */
export interface AuthScreenDriver {
  host: HTMLElement;
  find<T extends HTMLElement = HTMLElement>(selector: string): T;
  type(selector: string, text: string): void;
  submit(): Promise<void>;
  settle(): Promise<void>;
  inject<T>(token: ProviderToken<T>): T;
}

/**
 * Opens a URL with the real routes of the screens, so the providers they give are under test too.
 * @param {Routes} routes The routes of the test, with the screens at their public paths.
 * @param {Record<string, unknown>} session What stands in for the session store.
 * @param {string} url The URL to open.
 * @returns {Promise<AuthScreenDriver>} The screen, painted.
 */
export async function openAuthScreen(
  routes: Routes,
  session: Record<string, unknown>,
  url: string
): Promise<AuthScreenDriver> {
  TestBed.configureTestingModule({
    providers: [
      provideRouter(routes),
      provideTranslateService(),
      { provide: trackerSessionStore, useValue: session },
      { provide: AUTH_SCREEN_DEFAULTS, useValue: { title: signal('plastikTracker') } },
    ],
  });

  const harness = await RouterTestingHarness.create(url);
  const host = harness.fixture.nativeElement as HTMLElement;

  const driver: AuthScreenDriver = {
    host,
    find<T extends HTMLElement = HTMLElement>(selector: string): T {
      const element = host.querySelector<T>(selector);

      if (!element) throw new Error(`Nothing matches ${selector}`);

      return element;
    },
    type(selector, text) {
      const field = driver.find<HTMLInputElement>(selector);

      field.value = text;
      field.dispatchEvent(new Event('input'));
      harness.detectChanges();
    },
    async submit() {
      driver.find('form').dispatchEvent(new Event('submit'));
      harness.detectChanges();
      await driver.settle();
    },
    async settle() {
      await new Promise(resolve => setTimeout(resolve));
      harness.detectChanges();
      await harness.fixture.whenStable();
    },
    inject<T>(token: ProviderToken<T>): T {
      const { routeDebugElement } = harness;

      if (!routeDebugElement) throw new Error('No screen is open');

      return routeDebugElement.injector.get(token);
    },
  };

  await driver.settle();

  return driver;
}
