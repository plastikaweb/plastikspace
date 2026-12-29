import { createOverlayRef } from '@angular/cdk/overlay';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApplicationInitStatus, Injector } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TitleStrategy } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { AUTH_SCREEN_DEFAULTS } from '@plastik/auth/entities';
import { POCKETBASE_INSTANCE } from '@plastik/core/api-pocketbase';
import { trackerSessionStore } from '@plastik/tracker/auth/data-access';

import { environment } from '../environments/environment';
import { appConfig } from './app.config';
import { TRACKER_APP_NAME } from './app-name';
import { TrackerTitleStrategy } from './tracker-title.strategy';

describe('appConfig', () => {
  // A new object each time: the ICU compiler replaces the texts with functions in place.
  const texts = () => ({ probe: 'Prova' });

  let requests: HttpTestingController;
  let initStatus: ApplicationInitStatus;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [...appConfig.providers, provideHttpClientTesting()],
    });

    requests = TestBed.inject(HttpTestingController);
    initStatus = TestBed.inject(ApplicationInitStatus);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    requests.verify();
  });

  it('holds the first screen until its texts have arrived', async () => {
    const request = requests.expectOne('/i18n/ca.json');

    // A full turn of the event loop: an initializer that waits for nothing would be done by now.
    await new Promise(resolve => setTimeout(resolve));

    expect(initStatus.done).toBe(false);

    request.flush(texts());
    await initStatus.donePromise;

    expect(initStatus.done).toBe(true);
    expect(TestBed.inject(TranslateService).instant('probe')).toBe('Prova');
  });

  it('starts anyway when the texts cannot be loaded', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);

    requests.expectOne('/i18n/ca.json').error(new ProgressEvent('error'));

    await initStatus.donePromise;

    expect(initStatus.done).toBe(true);
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('failed to load "ca"'),
      expect.anything()
    );
  });

  it('titles the document with the strategy that translates the route titles', () => {
    requests.expectOne('/i18n/ca.json').flush(texts());

    expect(TestBed.inject(TitleStrategy)).toBe(TestBed.inject(TrackerTitleStrategy));
  });

  it('gives the session its client, on the server of the environment', () => {
    requests.expectOne('/i18n/ca.json').flush(texts());

    expect(TestBed.inject(trackerSessionStore).isSignedIn()).toBe(false);
    expect(TestBed.inject(POCKETBASE_INSTANCE).baseURL).toBe(environment.baseApiUrl);
  });

  it('names the app in the access screens', () => {
    requests.expectOne('/i18n/ca.json').flush(texts());

    expect(TestBed.inject(AUTH_SCREEN_DEFAULTS).title?.()).toBe(TRACKER_APP_NAME);
  });

  it('opens a dialog or a menu on the page, where the focus ring reaches it, and not in a popover', () => {
    requests.expectOne('/i18n/ca.json').flush(texts());

    expect(createOverlayRef(TestBed.inject(Injector)).getConfig().usePopover).toBe(false);
  });
});
