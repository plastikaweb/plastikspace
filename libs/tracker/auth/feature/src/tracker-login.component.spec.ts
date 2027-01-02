import { TRACKER_PATHS, TRACKER_URLS } from '@plastik/tracker/entities';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { axe } from 'vitest-axe';

import { AuthScreenDriver, openAuthScreen } from './auth-screen-driver';
import { trackerLoginRoutes } from './tracker-auth.routes';
import { TrackerLoginFacadeService } from './tracker-login-facade.service';

@Component({ template: 'inside' })
class InsideStubComponent {}

const EMAIL = 'input[name="email"]';
const PASSWORD = 'input[name="password"]';
const ALERT = 'plastik-shared-alert';
const LONG_PASSWORD = 'x'.repeat(60);

describe('TrackerLoginComponent', () => {
  const isSignedIn = signal(false);
  const session = { isSignedIn, refresh: vi.fn(), signIn: vi.fn() };
  const routes = [
    { path: TRACKER_PATHS.login, children: trackerLoginRoutes },
    { path: '**', component: InsideStubComponent },
  ];

  let screen: AuthScreenDriver;

  /**
   * Fills the form in and sends it.
   */
  async function signIn(): Promise<void> {
    screen.type(EMAIL, 'demo@example.test');
    screen.type(PASSWORD, LONG_PASSWORD);
    await screen.submit();
  }

  beforeEach(() => {
    isSignedIn.set(false);
    session.signIn.mockReset().mockResolvedValue('signed-in');
  });

  describe('opened with no session', () => {
    beforeEach(async () => {
      screen = await openAuthScreen(
        routes,
        session,
        `${TRACKER_URLS.login}?returnUrl=${encodeURIComponent(`${TRACKER_URLS.expenses}?month=2026-03`)}`
      );
    });

    it('names the app and the screen, and labels both fields for a password manager', () => {
      expect(screen.find('h1').textContent).toContain('plastikTracker');
      expect(screen.find('h2').textContent).toContain('auth.login.title');
      expect(screen.find(EMAIL).getAttribute('autocomplete')).toBe('email');
      expect(screen.find(PASSWORD).getAttribute('autocomplete')).toBe('current-password');
      expect(screen.find(`label[for="${screen.find(EMAIL).id}"]`).textContent).toContain(
        'auth.login.email'
      );
      expect(screen.find(`label[for="${screen.find(PASSWORD).id}"]`).textContent).toContain(
        'auth.login.password'
      );
    });

    it('offers a way to recover the password and none to create an account', () => {
      const links = Array.from(screen.host.querySelectorAll('a'));

      expect(links.map(link => link.getAttribute('href'))).toEqual([TRACKER_URLS.forgotPassword]);
    });

    it('takes a password longer than the 25 characters of the shared field', () => {
      expect(screen.find<HTMLInputElement>(PASSWORD).maxLength).toBe(71);
    });

    it('makes room for a notice of more than one line under each field', () => {
      expect(
        screen.host.querySelectorAll('.mat-mdc-form-field-subscript-dynamic-size')
      ).toHaveLength(2);
    });

    it('sends nothing while a field is missing, and takes the focus to it', async () => {
      await screen.submit();

      expect(session.signIn).not.toHaveBeenCalled();
      expect(screen.host.querySelectorAll('mat-error')).toHaveLength(2);
      expect(document.activeElement).toBe(screen.find(EMAIL));
    });

    it('goes to the screen that was asked for', async () => {
      await signIn();

      expect(session.signIn).toHaveBeenCalledWith('demo@example.test', LONG_PASSWORD);
      expect(TestBed.inject(Router).url).toBe(`${TRACKER_URLS.expenses}?month=2026-03`);
    });

    // An email field already trims what is typed, so the facade is asked directly.
    it('trims the address', async () => {
      await screen
        .inject(TrackerLoginFacadeService)
        .onSubmit({ email: ' demo@example.test ', password: ' kept ' });

      expect(session.signIn).toHaveBeenCalledWith('demo@example.test', ' kept ');
    });

    it.each([
      ['wrong', 'auth.login.error.wrong.title'],
      ['failed', 'auth.login.error.failed.title'],
    ])('stays and says why after a sign-in that ended %s', async (outcome, title) => {
      session.signIn.mockResolvedValue(outcome);
      await signIn();

      expect(TestBed.inject(Router).url).toContain(TRACKER_URLS.login);
      expect(screen.find(ALERT).textContent).toContain(title);
    });

    it('takes the notice away when a field changes, and lets the user try again', async () => {
      session.signIn.mockResolvedValueOnce('wrong');
      await signIn();
      screen.type(PASSWORD, 'another-one');
      await screen.settle();

      expect(screen.host.querySelector(ALERT)).toBeNull();

      await screen.submit();

      expect(session.signIn).toHaveBeenCalledTimes(2);
    });

    it('sends the form once, and says to wait, while the first attempt is still out', async () => {
      session.signIn.mockReturnValue(new Promise(() => undefined));

      expect(screen.find('[role="status"]').textContent?.trim()).toBe('');

      await signIn();

      expect(screen.find('[role="status"]').textContent).toContain('auth.common.loading');

      await screen.submit();

      expect(session.signIn).toHaveBeenCalledTimes(1);
    });

    it('has no accessibility violations, with and without a notice', async () => {
      expect(await axe(screen.host)).toHaveNoViolations();

      session.signIn.mockResolvedValue('wrong');
      await signIn();

      expect(await axe(screen.host)).toHaveNoViolations();
    });
  });

  it.each([
    ['asked for no screen', TRACKER_URLS.login],
    ['asked for one that cannot be read', `${TRACKER_URLS.login}?returnUrl=%2Fexpenses(aux:`],
    [
      'asked for the sign-in screen',
      `${TRACKER_URLS.login}?returnUrl=${encodeURIComponent(TRACKER_URLS.login)}`,
    ],
    ['asked for another site', `${TRACKER_URLS.login}?returnUrl=%2F%2Fexample.test`],
  ])('goes home when the URL %s', async (_, url) => {
    screen = await openAuthScreen(routes, session, url);
    await signIn();

    expect(TestBed.inject(Router).url).toBe('/');
  });

  it('is not shown to a signed-in user', async () => {
    isSignedIn.set(true);
    screen = await openAuthScreen(routes, session, TRACKER_URLS.login);

    expect(TestBed.inject(Router).url).toBe('/');
  });
});
