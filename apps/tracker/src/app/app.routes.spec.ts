import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { Router, TitleStrategy, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { TranslateService, provideTranslateService } from '@ngx-translate/core';
import { firstValueFrom } from 'rxjs';

import ca from '../../public/i18n/ca.json';
import { appRoutes } from './app.routes';
import { TrackerProvisionalViewComponent } from './provisional-view/tracker-provisional-view.component';
import { TrackerTitleStrategy } from './tracker-title.strategy';

describe('appRoutes', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(appRoutes),
        provideTranslateService(),
        { provide: TitleStrategy, useExisting: TrackerTitleStrategy },
      ],
    });
  });

  it.each(['/', '/unknown', '/unknown/deeper?from=link'])(
    'shows the provisional screen at %s',
    async url => {
      const harness = await RouterTestingHarness.create();

      await harness.navigateByUrl(url, TrackerProvisionalViewComponent);

      expect(TestBed.inject(Router).url.split('?')[0]).toBe('/');
    }
  );

  it('titles the provisional screen with its text in the language file', async () => {
    const translate = TestBed.inject(TranslateService);

    translate.setTranslation('ca', ca);
    await firstValueFrom(translate.use('ca'));

    await RouterTestingHarness.create('/');

    expect(TestBed.inject(Title).getTitle()).toBe('En construcció · plastikTracker');
  });
});
