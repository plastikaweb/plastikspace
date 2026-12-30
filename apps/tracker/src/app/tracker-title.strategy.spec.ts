import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { TitleStrategy, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { TranslateService, provideTranslateService } from '@ngx-translate/core';
import { provideEnvironmentMock } from '@plastik/core/environments/testing';
import { firstValueFrom } from 'rxjs';

import { TrackerTitleStrategy } from './tracker-title.strategy';

@Component({
  selector: 'tracker-title-probe',
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class TitleProbeComponent {}

describe('TrackerTitleStrategy', () => {
  let title: Title;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideTranslateService(),
        provideEnvironmentMock(),
        provideRouter([
          { path: 'titled', title: 'probe.title', component: TitleProbeComponent },
          { path: 'untitled', component: TitleProbeComponent },
        ]),
        { provide: TitleStrategy, useExisting: TrackerTitleStrategy },
      ],
    });

    title = TestBed.inject(Title);

    const translate = TestBed.inject(TranslateService);

    translate.setTranslation('ca', { probe: { title: 'Prova' } });
    await firstValueFrom(translate.use('ca'));
  });

  it('writes the translated route title followed by the product name', async () => {
    await RouterTestingHarness.create('/titled');

    expect(title.getTitle()).toBe('Prova · plastikTracker');
  });

  it('drops the previous route title when the next route has none', async () => {
    const harness = await RouterTestingHarness.create('/titled');

    await harness.navigateByUrl('/untitled');

    expect(title.getTitle()).toBe('plastikTracker');
  });
});
