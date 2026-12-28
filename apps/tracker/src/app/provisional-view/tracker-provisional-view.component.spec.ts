import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { axe } from 'vitest-axe';

import { TrackerProvisionalViewComponent } from './tracker-provisional-view.component';

describe('TrackerProvisionalViewComponent', () => {
  let fixture: ComponentFixture<TrackerProvisionalViewComponent>;
  let host: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TrackerProvisionalViewComponent],
      providers: [provideTranslateService()],
    }).compileComponents();

    fixture = TestBed.createComponent(TrackerProvisionalViewComponent);
    host = fixture.nativeElement;
    fixture.detectChanges();
  });

  it('heads the page with the name of the app and says it is not built yet', () => {
    expect(host.querySelector('h1')?.textContent?.trim()).toBe('plastikTracker');
    expect(host.textContent).toContain('provisional.title');
    expect(host.textContent).toContain('provisional.body');
  });

  it('gives the skip link a main landmark it can focus', () => {
    const main = host.querySelector<HTMLElement>('main#mainContent');

    expect(main?.getAttribute('tabindex')).toBe('-1');
  });

  it('has no accessibility violations', async () => {
    expect(await axe(host)).toHaveNoViolations();
  });
});
