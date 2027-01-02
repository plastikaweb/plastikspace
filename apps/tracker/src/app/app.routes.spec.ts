import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { Router, TitleStrategy, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { TranslateService, provideTranslateService } from '@ngx-translate/core';
import { POCKETBASE_INSTANCE } from '@plastik/core/api-pocketbase';
import { provideEnvironmentMock } from '@plastik/core/environments/testing';
import { trackerSessionStore } from '@plastik/tracker/auth/data-access';
import { trackerExpensesStore } from '@plastik/tracker/expenses/data-access';
import { trackerTagsStore } from '@plastik/tracker/tags/data-access';
import { TRACKER_URLS } from '@plastik/tracker/entities';
import PocketBase, { LocalAuthStore } from 'pocketbase';
import { firstValueFrom } from 'rxjs';

import ca from '../../public/i18n/ca.json';
import { appRoutes } from './app.routes';
import { createAppExpensesStore, createAppTagsStore } from './testing/store-stand-ins';
import { TRACKER_NAV } from './shell/tracker-nav';
import { TrackerShellComponent } from './shell/tracker-shell.component';
import { TrackerTitleStrategy } from './tracker-title.strategy';

const path = () => TestBed.inject(Router).url.split('?')[0];

describe('appRoutes', () => {
  const isSignedIn = signal(true);

  beforeEach(() => {
    isSignedIn.set(true);

    TestBed.configureTestingModule({
      providers: [
        provideRouter(appRoutes),
        provideEnvironmentMock(),
        provideTranslateService(),
        { provide: TitleStrategy, useExisting: TrackerTitleStrategy },
        {
          provide: trackerSessionStore,
          useValue: {
            isSignedIn,
            user: signal({ id: 'user1', email: 'demo@tracker.test' }),
            refresh: vi.fn(),
          },
        },
        {
          provide: trackerTagsStore,
          useValue: {
            tags: signal([]),
            activeTags: signal([]),
            archivedTags: signal([]),
            status: signal('loading'),
            isRead: signal(false),
            load: vi.fn(),
          },
        },
        { provide: trackerExpensesStore, useValue: createAppExpensesStore([]) },
      ],
    });
  });

  it.each(['/', '/unknown', '/unknown/deeper?from=link'])(
    'opens the expenses at %s to who is signed in',
    async url => {
      const harness = await RouterTestingHarness.create();

      await harness.navigateByUrl(url, TrackerShellComponent);

      expect(path()).toBe(TRACKER_URLS.expenses);
    }
  );

  it.each(['/', '/unknown', TRACKER_URLS.settings])(
    'asks to sign in at %s without a session',
    async url => {
      isSignedIn.set(false);

      await RouterTestingHarness.create(url);

      expect(path()).toBe(TRACKER_URLS.login);
    }
  );

  it.each([
    TRACKER_URLS.login,
    TRACKER_URLS.forgotPassword,
    TRACKER_URLS.forgotPasswordSent,
    TRACKER_URLS.resetPassword,
  ])('opens %s without a session', async url => {
    isSignedIn.set(false);

    const harness = await RouterTestingHarness.create(url);

    expect(path()).toBe(url);
    expect(harness.routeNativeElement?.querySelector('main#mainContent')).not.toBeNull();
  });

  it.each(TRACKER_NAV.map(entry => [entry.path, entry.labelKey]))(
    'opens %s with the text of its navigation entry as title and heading',
    async (url, labelKey) => {
      const translate = TestBed.inject(TranslateService);

      translate.setTranslation('ca', ca);
      await firstValueFrom(translate.use('ca'));

      const harness = await RouterTestingHarness.create(url);
      const label = translate.instant(labelKey);

      expect(path()).toBe(url);
      expect(label).not.toBe(labelKey);
      expect(TestBed.inject(Title).getTitle()).toBe(`${label} · plastikTracker`);
      expect(harness.routeNativeElement?.querySelector('h1')?.textContent?.trim()).toBe(label);
    }
  );
});

describe('appRoutes with a session that expires while the device sleeps', () => {
  const STORAGE_KEY = 'pocketbase_auth';

  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  it('asks to sign in on the way to another section, and comes back to it', async () => {
    // Only the clock moves: the timer of the expiry has not run yet, as when a device wakes up.
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-30T10:00:00Z') });
    localStorage.clear();

    const pocketBase = new PocketBase('http://app.test', new LocalAuthStore(STORAGE_KEY));
    const claims = btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 3600 }));

    pocketBase.authStore.save(`header.${claims}.signature`, {
      id: 'user1',
      collectionId: 'users',
      collectionName: 'users',
      email: 'demo@tracker.test',
    });

    TestBed.configureTestingModule({
      providers: [
        provideRouter(appRoutes),
        provideTranslateService(),
        { provide: POCKETBASE_INSTANCE, useValue: pocketBase },
        { provide: trackerExpensesStore, useValue: createAppExpensesStore([]) },
        { provide: trackerTagsStore, useValue: createAppTagsStore([]) },
      ],
    });

    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl(TRACKER_URLS.expenses, TrackerShellComponent);
    expect(path()).toBe(TRACKER_URLS.expenses);

    vi.setSystemTime(new Date('2026-12-30T12:00:00Z'));
    await harness.navigateByUrl(TRACKER_URLS.settings);

    expect(TestBed.inject(Router).url).toBe(
      `${TRACKER_URLS.login}?returnUrl=${encodeURIComponent(TRACKER_URLS.settings)}`
    );
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });
});
