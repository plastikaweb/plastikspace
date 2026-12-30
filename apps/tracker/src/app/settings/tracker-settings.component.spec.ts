import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { trackerSessionStore } from '@plastik/tracker/auth/data-access';
import { axe } from 'vitest-axe';

import { TrackerSettingsComponent } from './tracker-settings.component';

describe('TrackerSettingsComponent', () => {
  let fixture: ComponentFixture<TrackerSettingsComponent>;
  let host: HTMLElement;

  const signOut = vi.fn();

  const themeOptions = () => [...host.querySelectorAll<HTMLButtonElement>('[role="radio"]')];
  const chosenThemes = () =>
    themeOptions()
      .filter(option => option.getAttribute('aria-checked') === 'true')
      .map(option => option.textContent?.trim());

  /**
   * Opens the screen with what the browser keeps by then.
   */
  async function open(): Promise<void> {
    await TestBed.configureTestingModule({
      imports: [TrackerSettingsComponent],
      providers: [
        provideTranslateService(),
        {
          provide: trackerSessionStore,
          useValue: { user: signal({ id: 'user1', email: 'demo@tracker.test' }), signOut },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TrackerSettingsComponent);
    host = fixture.nativeElement;
    await fixture.whenStable();
  }

  beforeEach(() => {
    localStorage.clear();
    signOut.mockClear();
  });

  afterEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('light', 'dark');
  });

  it('follows the theme of the device until one is chosen', async () => {
    await open();

    expect(themeOptions().map(option => option.textContent?.trim())).toEqual([
      'common.theme.light',
      'common.theme.dark',
      'common.theme.system',
    ]);
    expect(chosenThemes()).toEqual(['common.theme.system']);
  });

  it('applies the chosen theme at once and keeps it in the browser', async () => {
    await open();

    themeOptions()[1].click();
    await fixture.whenStable();

    expect(chosenThemes()).toEqual(['common.theme.dark']);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(localStorage.getItem('eco-theme')).toBe('dark');
  });

  it('opens with the theme the browser kept', async () => {
    localStorage.setItem('eco-theme', 'light');
    await open();

    expect(chosenThemes()).toEqual(['common.theme.light']);
  });

  it('says whose session it is and ends it', async () => {
    await open();

    expect(host.textContent).toContain('demo@tracker.test');

    const signOutButton = [...host.querySelectorAll('button')].find(button =>
      button.textContent?.includes('auth.signOut')
    );

    signOutButton?.click();

    expect(signOut).toHaveBeenCalledOnce();
  });

  it('has no accessibility violations', async () => {
    await open();

    expect(await axe(host)).toHaveNoViolations();
  });
});
