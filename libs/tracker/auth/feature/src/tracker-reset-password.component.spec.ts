import { TRACKER_PATHS, TRACKER_URLS } from '@plastik/tracker/entities';
import { signal } from '@angular/core';
import { axe } from 'vitest-axe';

import { AuthScreenDriver, openAuthScreen } from './auth-screen-driver';
import { trackerResetPasswordRoutes } from './tracker-auth.routes';

const PASSWORD = 'input[name="new-password"]';
const REPEAT = 'input[name="new-password-repeat"]';
const ALERT = 'plastik-shared-alert';
const OUTCOME = '[role="group"]';
const NEW_PASSWORD = 'x'.repeat(30);

describe('TrackerResetPasswordComponent', () => {
  // With a session on purpose: the link has to work in a browser that has one.
  const session = { isSignedIn: signal(true), refresh: vi.fn(), resetPassword: vi.fn() };
  const routes = [{ path: TRACKER_PATHS.resetPassword, children: trackerResetPasswordRoutes }];

  let screen: AuthScreenDriver;

  /**
   * Types a password in both fields and sends the form.
   * @param {string} [repeated] What the second field gets.
   */
  async function change(repeated: string = NEW_PASSWORD): Promise<void> {
    screen.type(PASSWORD, NEW_PASSWORD);
    screen.type(REPEAT, repeated);
    await screen.submit();
  }

  beforeEach(() => {
    session.resetPassword.mockReset().mockResolvedValue('changed');
  });

  describe('with the link of the email', () => {
    beforeEach(async () => {
      screen = await openAuthScreen(
        routes,
        session,
        `${TRACKER_URLS.resetPassword}?token=test-token`
      );
    });

    it('asks for the new password twice, with room for a long one', () => {
      expect(screen.find('h2').textContent).toContain('auth.resetPassword.title');

      for (const field of [PASSWORD, REPEAT]) {
        expect(screen.find(field).getAttribute('autocomplete')).toBe('new-password');
        expect(screen.find<HTMLInputElement>(field).maxLength).toBe(71);
      }
    });

    it('sends nothing while the two passwords differ', async () => {
      await change('y'.repeat(30));

      expect(session.resetPassword).not.toHaveBeenCalled();
      expect(screen.find('mat-error').textContent).toContain(
        'auth.resetPassword.passwordMatchError'
      );
    });

    it('sends the token of the link and leaves only the way to sign in', async () => {
      await change();

      expect(session.resetPassword).toHaveBeenCalledWith('test-token', NEW_PASSWORD);
      expect(screen.find(OUTCOME).textContent).toContain('auth.resetPassword.done.title');
      expect(document.activeElement).toBe(screen.find(OUTCOME));
      expect(screen.host.querySelector('form')).toBeNull();
      expect(screen.host.querySelectorAll(`a[href="${TRACKER_URLS.login}"]`)).toHaveLength(1);
    });

    it('takes the form away and offers another email when the link no longer works', async () => {
      session.resetPassword.mockResolvedValue('expired');
      await change();

      expect(screen.find(OUTCOME).textContent).toContain('auth.resetPassword.expired.title');
      expect(screen.find(`${OUTCOME} a`).getAttribute('href')).toBe(TRACKER_URLS.forgotPassword);
      expect(screen.host.querySelector('form')).toBeNull();
    });

    it.each(['rejected', 'failed'])(
      'keeps the form after an attempt that ended %s, and the next one works',
      async outcome => {
        session.resetPassword.mockResolvedValueOnce(outcome);
        await change();

        expect(screen.find(ALERT).textContent).toContain(`auth.resetPassword.${outcome}.title`);
        expect(screen.host.querySelector(OUTCOME)).toBeNull();

        await change();

        expect(screen.find(OUTCOME).textContent).toContain('auth.resetPassword.done.title');
      }
    );

    it('sends the form once, and says to wait, while the first attempt is still out', async () => {
      session.resetPassword.mockReturnValue(new Promise(() => undefined));
      await change();

      expect(screen.find('[role="status"]').textContent).toContain('auth.common.loading');

      await screen.submit();

      expect(session.resetPassword).toHaveBeenCalledTimes(1);
    });

    it('has no accessibility violations, before and after', async () => {
      expect(await axe(screen.host)).toHaveNoViolations();

      await change();

      expect(await axe(screen.host)).toHaveNoViolations();
    });
  });

  it('says from the start that a URL with no token does not work', async () => {
    screen = await openAuthScreen(routes, session, TRACKER_URLS.resetPassword);

    expect(screen.find(OUTCOME).textContent).toContain('auth.resetPassword.expired.title');
    expect(screen.host.querySelector('form')).toBeNull();
    expect(screen.find(`a[href="${TRACKER_URLS.login}"]`)).not.toBeNull();
  });
});
