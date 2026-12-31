import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { axe } from 'vitest-axe';

import { TRACKER_NAV } from '../shell/tracker-nav';
import { TrackerMoreComponent } from './tracker-more.component';

describe('TrackerMoreComponent', () => {
  let host: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TrackerMoreComponent],
      providers: [provideRouter([]), provideTranslateService()],
    }).compileComponents();

    const fixture = TestBed.createComponent(TrackerMoreComponent);

    fixture.detectChanges();
    host = fixture.nativeElement;
  });

  it('links to every section that the bottom bar leaves out', () => {
    const links = [...host.querySelectorAll('a')].map(link => link.getAttribute('href'));
    const offTheBottomBar = TRACKER_NAV.filter(entry => entry.shownOn === 'side');

    expect(links).toEqual(offTheBottomBar.map(entry => entry.path));
    expect(links).toContain('/etiquetes');
    expect(links).toContain('/ajustos');
  });

  it('has no accessibility violations', async () => {
    expect(await axe(host)).toHaveNoViolations();
  });
});
