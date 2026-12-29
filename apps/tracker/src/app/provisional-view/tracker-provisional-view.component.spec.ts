import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { trackerSessionStore, TrackerSessionUser } from '@plastik/tracker/auth/data-access';
import { axe } from 'vitest-axe';

import { TrackerProvisionalViewComponent } from './tracker-provisional-view.component';

describe('TrackerProvisionalViewComponent', () => {
  let fixture: ComponentFixture<TrackerProvisionalViewComponent>;
  let host: HTMLElement;

  const user = signal<TrackerSessionUser | null>(null);
  const isSignedIn = signal(true);
  const signOut = vi.fn(() => {
    user.set(null);
    isSignedIn.set(false);
  });

  beforeEach(async () => {
    user.set({ id: 'user1', email: 'demo@tracker.test' });
    isSignedIn.set(true);
    signOut.mockClear();

    await TestBed.configureTestingModule({
      imports: [TrackerProvisionalViewComponent],
      providers: [
        provideRouter([]),
        provideTranslateService(),
        { provide: trackerSessionStore, useValue: { user, isSignedIn, signOut } },
      ],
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

  it('says whose session it is and ends it, which goes to the sign-in screen', () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);

    expect(host.textContent).toContain('demo@tracker.test');

    host.querySelector('button')?.click();
    fixture.detectChanges();

    expect(signOut).toHaveBeenCalledOnce();
    expect(navigate).toHaveBeenCalledWith('/accedir');
  });

  it('has no accessibility violations', async () => {
    expect(await axe(host)).toHaveNoViolations();
  });
});
