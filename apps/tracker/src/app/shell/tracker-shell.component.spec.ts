import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { trackerSessionStore } from '@plastik/tracker/auth/data-access';
import { trackerExpensesStore } from '@plastik/tracker/expenses/data-access';
import { TRACKER_PATHS, TRACKER_URLS } from '@plastik/tracker/entities';
import { axe } from 'vitest-axe';

import { ExpenseEditorLoaderService } from './expense-editor-loader.service';
import { TRACKER_NAV } from './tracker-nav';
import { TrackerShellComponent } from './tracker-shell.component';

@Component({ template: '<p>Section</p>' })
class SectionComponent {}

@Component({ template: '<p>Slow section</p>' })
class SlowSectionComponent {}

@Component({ template: '<p>Sign in</p>' })
class SignInComponent {}

describe('TrackerShellComponent', () => {
  const isSignedIn = signal(true);
  const isOpening = signal(false);
  const expenses = { purgeExpired: vi.fn(async () => undefined) };
  const expenseEditor = { isOpening, preload: vi.fn(), add: vi.fn() };

  let harness: RouterTestingHarness;
  let slowSection: PromiseWithResolvers<typeof SlowSectionComponent>;

  const host = () => harness.routeNativeElement as HTMLElement;
  const currentLinks = () =>
    [...host().querySelectorAll('nav a[aria-current]')].map(link => [
      link.getAttribute('href'),
      link.getAttribute('aria-current'),
    ]);
  const heading = () => host().querySelector('h1')?.textContent?.trim();
  const status = () => host().querySelector('main [role="status"]')?.textContent;
  const bones = () => host().querySelector('main > [aria-hidden="true"]');
  const hiddenScreen = () => host().querySelector('router-outlet')?.closest('.hidden');

  beforeEach(async () => {
    isSignedIn.set(true);
    isOpening.set(false);
    vi.clearAllMocks();
    slowSection = Promise.withResolvers();
    localStorage.setItem('eco-theme', 'dark');

    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          {
            path: '',
            component: TrackerShellComponent,
            children: [
              { path: TRACKER_PATHS.expenses, component: SectionComponent },
              { path: TRACKER_PATHS.more, component: SectionComponent },
              {
                path: TRACKER_PATHS.settings,
                loadComponent: () => slowSection.promise,
              },
            ],
          },
          { path: TRACKER_PATHS.login, component: SignInComponent },
        ]),
        provideTranslateService(),
        { provide: trackerSessionStore, useValue: { isSignedIn } },
        { provide: trackerExpensesStore, useValue: expenses },
        { provide: ExpenseEditorLoaderService, useValue: expenseEditor },
      ],
    });

    harness = await RouterTestingHarness.create(TRACKER_URLS.expenses);
  });

  afterEach(() => {
    vi.useRealTimers();
    localStorage.removeItem('eco-theme');
    document.documentElement.classList.remove('dark');
  });

  /**
   * Opens the settings, whose file arrives at once.
   */
  async function openSettings(): Promise<void> {
    slowSection.resolve(SlowSectionComponent);
    await harness.navigateByUrl(TRACKER_URLS.settings);
  }

  it('has one navigation, with a link to each section', () => {
    const navigations = host().querySelectorAll('nav');

    expect(navigations).toHaveLength(1);
    expect(navigations[0].getAttribute('aria-label')).toBe('nav.label');
    expect(
      [...navigations[0].querySelectorAll('a')].map(link => link.getAttribute('href'))
    ).toEqual(TRACKER_NAV.map(entry => entry.path));
  });

  it('adds an expense from either bar, between the sections of the bottom one', () => {
    const buttons = [...host().querySelectorAll<HTMLButtonElement>('nav button')];
    const middle = buttons[1].closest('li');

    expect(expenseEditor.preload).toHaveBeenCalledOnce();
    expect(buttons).toHaveLength(2);
    expect(buttons[0].textContent).toContain('expenses.add.short');
    expect(buttons[1].getAttribute('aria-label')).toBe('expenses.add.label');
    expect(middle?.previousElementSibling?.querySelector('a')?.getAttribute('href')).toBe(
      TRACKER_URLS.expenses
    );
    expect(middle?.nextElementSibling?.querySelector('a')?.getAttribute('href')).toBe(
      TRACKER_URLS.more
    );

    buttons.forEach(button => button.click());

    expect(expenseEditor.add).toHaveBeenCalledTimes(2);
  });

  it('says that the sheet is opening while its file is on its way', async () => {
    const said = () => host().querySelector('main')?.textContent;

    expect(said()).not.toContain('expenses.add.opening');

    isOpening.set(true);
    await harness.fixture.whenStable();
    harness.detectChanges();

    expect(said()).toContain('expenses.add.opening');
  });

  it('gives the skip link a main landmark it can focus, with the heading of the section', () => {
    const main = host().querySelector('main#mainContent');

    expect(main?.getAttribute('tabindex')).toBe('-1');
    expect(main?.querySelectorAll('h1')).toHaveLength(1);
    expect(heading()).toBe('nav.expenses');
    expect(main?.textContent).toContain('Section');
  });

  it('marks the open section and follows the user to another one', async () => {
    expect(currentLinks()).toEqual([[TRACKER_URLS.expenses, 'page']]);

    await harness.navigateByUrl(TRACKER_URLS.more);

    expect(currentLinks()).toEqual([[TRACKER_URLS.more, 'page']]);
    expect(heading()).toBe('nav.more');
  });

  it('marks «Més» too while a section it leads to is open, with a way back to it', async () => {
    const backLink = () => host().querySelector(`main a[href="${TRACKER_URLS.more}"]`);

    expect(backLink()).toBeNull();

    await openSettings();

    expect(currentLinks()).toEqual([
      [TRACKER_URLS.more, 'true'],
      [TRACKER_URLS.settings, 'page'],
    ]);
    expect(backLink()?.getAttribute('aria-label')).toBe('nav.backToMore');
  });

  it('says that a screen is opening only when it takes long', async () => {
    vi.useFakeTimers();

    const navigation = harness.navigateByUrl(TRACKER_URLS.settings);

    await vi.advanceTimersByTimeAsync(299);
    harness.detectChanges();
    expect(status()).toBe('');
    expect(bones()).toBeNull();

    await vi.advanceTimersByTimeAsync(1);
    harness.detectChanges();
    expect(status()).toBe('nav.loading');
    expect(bones()).not.toBeNull();
    expect(hiddenScreen()).not.toBeNull();

    slowSection.resolve(SlowSectionComponent);
    await vi.advanceTimersByTimeAsync(0);
    await navigation;
    harness.detectChanges();
    expect(status()).toBe('');
    expect(bones()).toBeNull();
    expect(hiddenScreen()).toBeNull();
    expect(host().textContent).toContain('Slow section');
  });

  it('never says it for a screen that opened in time', async () => {
    vi.useFakeTimers();

    const navigation = harness.navigateByUrl(TRACKER_URLS.settings);

    await vi.advanceTimersByTimeAsync(200);
    slowSection.resolve(SlowSectionComponent);
    await vi.advanceTimersByTimeAsync(0);
    await navigation;
    await vi.advanceTimersByTimeAsync(300);
    harness.detectChanges();

    expect(status()).toBe('');
    expect(bones()).toBeNull();
    expect(host().textContent).toContain('Slow section');
  });

  it('deletes what has been in the bin for too long once the first screen is in place', async () => {
    expect(expenses.purgeExpired).not.toHaveBeenCalled();

    await vi.waitFor(() => expect(expenses.purgeExpired).toHaveBeenCalledOnce(), 2500);

    await openSettings();
    expect(expenses.purgeExpired).toHaveBeenCalledOnce();
  });

  it('puts the theme the browser kept on the page', () => {
    expect(document.documentElement.classList).toContain('dark');
  });

  it('goes to the sign-in screen when the session ends', async () => {
    isSignedIn.set(false);
    harness.detectChanges();
    await harness.fixture.whenStable();

    expect(TestBed.inject(Router).url).toBe(TRACKER_URLS.login);
  });

  it('has no accessibility violations', async () => {
    expect(await axe(host())).toHaveNoViolations();

    await openSettings();

    expect(await axe(host())).toHaveNoViolations();
  });
});
