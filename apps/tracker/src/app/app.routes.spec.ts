import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { Router, TitleStrategy, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { TranslateService, provideTranslateService } from '@ngx-translate/core';
import { provideEnvironmentMock } from '@plastik/core/environments/testing';
import {
  TRACKER_FORGOT_PASSWORD_SENT_URL,
  TRACKER_FORGOT_PASSWORD_URL,
  TRACKER_LOGIN_URL,
  TRACKER_RESET_PASSWORD_URL,
  trackerSessionStore,
} from '@plastik/tracker/auth/data-access';
import { firstValueFrom } from 'rxjs';

import ca from '../../public/i18n/ca.json';
import { appRoutes } from './app.routes';
import { TrackerProvisionalViewComponent } from './provisional-view/tracker-provisional-view.component';
import { TrackerTitleStrategy } from './tracker-title.strategy';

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
      ],
    });
  });

  const path = () => TestBed.inject(Router).url.split('?')[0];

  it.each(['/', '/unknown', '/unknown/deeper?from=link'])(
    'shows the provisional screen at %s to who is signed in',
    async url => {
      const harness = await RouterTestingHarness.create();

      await harness.navigateByUrl(url, TrackerProvisionalViewComponent);

      expect(path()).toBe('/');
    }
  );

  it.each(['/', '/unknown'])('asks to sign in at %s without a session', async url => {
    isSignedIn.set(false);

    await RouterTestingHarness.create(url);

    expect(path()).toBe(TRACKER_LOGIN_URL);
  });

  it.each([
    TRACKER_LOGIN_URL,
    TRACKER_FORGOT_PASSWORD_URL,
    TRACKER_FORGOT_PASSWORD_SENT_URL,
    TRACKER_RESET_PASSWORD_URL,
  ])('opens %s without a session', async url => {
    isSignedIn.set(false);

    const harness = await RouterTestingHarness.create(url);

    expect(path()).toBe(url);
    expect(harness.routeNativeElement?.querySelector('main#mainContent')).not.toBeNull();
  });

  it('titles the provisional screen with its text in the language file', async () => {
    const translate = TestBed.inject(TranslateService);

    translate.setTranslation('ca', ca);
    await firstValueFrom(translate.use('ca'));

    await RouterTestingHarness.create('/');

    expect(TestBed.inject(Title).getTitle()).toBe('En construcció · plastikTracker');
  });
});
