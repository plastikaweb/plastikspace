import { TRACKER_PATHS, TRACKER_URLS } from '@plastik/tracker/entities';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { axe } from 'vitest-axe';

import { AuthScreenDriver, openAuthScreen } from './auth-screen-driver';
import {
  trackerForgotPasswordRoutes,
  trackerForgotPasswordSentRoutes,
} from './tracker-auth.routes';
import { TrackerForgotPasswordFacadeService } from './tracker-forgot-password-facade.service';

@Component({ template: 'elsewhere' })
class ElsewhereStubComponent {}

const EMAIL = 'input[name="email"]';
const ALERT = 'plastik-shared-alert';
const SENT_URL = TRACKER_URLS.forgotPasswordSent;

describe('the screens that ask for the recovery email', () => {
  const isSignedIn = signal(false);
  const session = {
    isSignedIn,
    refresh: vi.fn(),
    requestPasswordReset: vi.fn(),
  };
  const routes = [
    { path: TRACKER_PATHS.forgotPassword, children: trackerForgotPasswordRoutes },
    { path: TRACKER_PATHS.forgotPasswordSent, children: trackerForgotPasswordSentRoutes },
    { path: '**', component: ElsewhereStubComponent },
  ];

  let screen: AuthScreenDriver;

  /**
   * Fills the form in and sends it.
   */
  async function ask(): Promise<void> {
    screen.type(EMAIL, 'demo@example.test');
    await screen.submit();
  }

  beforeEach(() => {
    isSignedIn.set(false);
    session.requestPasswordReset.mockReset().mockResolvedValue(true);
  });

  it.each([TRACKER_URLS.forgotPassword, SENT_URL])(
    'are not shown to a signed-in user (%s)',
    async url => {
      isSignedIn.set(true);
      screen = await openAuthScreen(routes, session, url);

      expect(TestBed.inject(Router).url).toBe('/');
    }
  );

  describe('TrackerForgotPasswordComponent', () => {
    beforeEach(async () => {
      screen = await openAuthScreen(routes, session, TRACKER_URLS.forgotPassword);
    });

    it('says what it is for and offers the way back', () => {
      expect(screen.find('h2').textContent).toContain('auth.forgotPassword.title');
      expect(screen.host.textContent).toContain('auth.forgotPassword.description');
      expect(screen.find(`a[href="${TRACKER_URLS.login}"]`).textContent).toContain(
        'auth.common.backToLogin'
      );
    });

    it('sends nothing while the address is not one', async () => {
      screen.type(EMAIL, 'demo');
      await screen.submit();

      expect(session.requestPasswordReset).not.toHaveBeenCalled();
      expect(screen.find('mat-error').textContent).toContain('common.form.error.email');
    });

    it('goes to the notice, which names the address without putting it in the URL', async () => {
      const navigateByUrl = vi.spyOn(TestBed.inject(Router), 'navigateByUrl');

      await ask();

      expect(session.requestPasswordReset).toHaveBeenCalledWith('demo@example.test');
      expect(navigateByUrl).toHaveBeenCalledWith(SENT_URL, {
        state: { email: 'demo@example.test' },
      });
      expect(TestBed.inject(Router).url).toBe(SENT_URL);
      expect(screen.find('h2').textContent).toContain('auth.forgotPasswordSent.title');
      expect(screen.host.textContent).not.toContain('descriptionNoEmail');
    });

    it('keeps the address for whoever asks again, out of the URL', async () => {
      await ask();
      screen.find(`a[href="${TRACKER_URLS.forgotPassword}"]`).click();
      await screen.settle();

      expect(TestBed.inject(Router).url).toBe(TRACKER_URLS.forgotPassword);
      expect(screen.find<HTMLInputElement>(EMAIL).value).toBe('demo@example.test');
    });

    // An email field already trims what is typed, so the facade is asked directly.
    it('trims the address', async () => {
      await screen
        .inject(TrackerForgotPasswordFacadeService)
        .onSubmit({ email: ' demo@example.test ' });

      expect(session.requestPasswordReset).toHaveBeenCalledWith('demo@example.test');
    });

    it('stays and says so when the request does not reach the server', async () => {
      session.requestPasswordReset.mockResolvedValue(false);
      await ask();

      expect(TestBed.inject(Router).url).toBe(TRACKER_URLS.forgotPassword);
      expect(screen.find(ALERT).textContent).toContain('auth.forgotPassword.failed.title');
    });

    it('lets the user try again after a failure', async () => {
      session.requestPasswordReset.mockResolvedValueOnce(false);
      await ask();
      await screen.submit();

      expect(session.requestPasswordReset).toHaveBeenCalledTimes(2);
      expect(TestBed.inject(Router).url).toBe(SENT_URL);
    });

    it('sends the form once while the first attempt is still out', async () => {
      session.requestPasswordReset.mockReturnValue(new Promise(() => undefined));
      await ask();
      await screen.submit();

      expect(session.requestPasswordReset).toHaveBeenCalledTimes(1);
    });

    it('does not pull back a user who left before the answer', async () => {
      let answer: (isSent: boolean) => void = () => undefined;

      session.requestPasswordReset.mockReturnValue(
        new Promise<boolean>(resolve => {
          answer = resolve;
        })
      );
      await ask();

      expect(screen.find('[role="status"]').textContent).toContain('auth.common.loading');

      await TestBed.inject(Router).navigateByUrl('/elsewhere');
      answer(true);
      await screen.settle();

      expect(TestBed.inject(Router).url).toBe('/elsewhere');
    });

    it('has no accessibility violations', async () => {
      expect(await axe(screen.host)).toHaveNoViolations();
    });
  });

  describe('TrackerForgotPasswordSentComponent, opened directly', () => {
    beforeEach(async () => {
      screen = await openAuthScreen(routes, session, SENT_URL);
    });

    it('names no address when it was given none', () => {
      expect(screen.host.textContent).toContain('auth.forgotPasswordSent.descriptionNoEmail');
    });

    it('offers the way back and another request', () => {
      expect(screen.find(`a[href="${TRACKER_URLS.login}"]`).textContent).toContain(
        'auth.common.backToLogin'
      );
      expect(screen.find(`a[href="${TRACKER_URLS.forgotPassword}"]`).textContent).toContain(
        'auth.forgotPasswordSent.notReceived'
      );
    });

    it('has no accessibility violations', async () => {
      expect(await axe(screen.host)).toHaveNoViolations();
    });
  });
});
