import { LiveAnnouncer } from '@angular/cdk/a11y';
import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { AUTH_FORM_FACADE, AUTH_SCREEN_DEFAULTS } from '@plastik/auth/entities';
import { pocketBaseUserProfileStore } from '@plastik/auth/pocketbase/data-access';
import { mockPocketBaseUserProfileStore } from '@plastik/auth/pocketbase/data-access/testing';
import { FORM_TOKEN, PocketBaseUser, PocketBaseUserRoles } from '@plastik/core/entities';
import { providePasswordWithVisibilityFormly } from '@plastik/shared/form/password';
import { provideFormlyAddons, providePlainInputFormly } from '@plastik/shared/form/util';
import { axe } from 'vitest-axe';

import { EcoAdminAuthLoginFacadeService } from './eco-admin-auth-login-facade.service';
import { EcoAdminAuthLoginComponent } from './eco-admin-auth-login.component';
import { ecoAdminAuthLoginRoutes } from './eco-admin-auth-login.routes';

const EMAIL = 'input[name="email"]';
const PASSWORD = 'input[name="password"]';
// One under the shared minimum of 8, built at run time: a short literal reads as a leaked password to GitGuardian.
const SHORT_PASSWORD = 'x'.repeat(7);
const PASSWORD_TOGGLE = 'button[aria-pressed]';
const CODE = 'input[name="code"]';
const CODE_INTRO = '#ecoAdminLoginCodeIntro';
const ALERT = 'plastik-shared-alert';
const SUBMIT = '[data-test="submit-button"]';
const CARD = 'mat-card';

/**
 * The form of the screen, built by the factory the route gives to `FORM_TOKEN`.
 * @returns {unknown} The login form of eco-admin.
 */
function adminLoginForm(): unknown {
  const provider = (ecoAdminAuthLoginRoutes[0].providers ?? []).find(
    candidate =>
      typeof candidate === 'object' && 'provide' in candidate && candidate.provide === FORM_TOKEN
  ) as unknown as { useFactory: () => unknown };

  return provider.useFactory();
}

describe('EcoAdminAuthLoginComponent', () => {
  let fixture: ComponentFixture<EcoAdminAuthLoginComponent>;
  let host: HTMLElement;
  let navigateByUrl: ReturnType<typeof vi.spyOn>;
  let announce: ReturnType<typeof vi.spyOn>;

  /**
   * Makes the store double answer a login the way the real store does.
   * @param {string} outcome What the store reports.
   * @param {PocketBaseUserRoles | null} role The role of the user the store ends up holding.
   */
  function storeAnswers(outcome: string, role: PocketBaseUserRoles | null = null): void {
    mockPocketBaseUserProfileStore.login.mockImplementation(async () => {
      mockPocketBaseUserProfileStore.user.set(
        role === null ? null : ({ id: 'user-1', role } as PocketBaseUser)
      );

      return outcome;
    });
  }

  /**
   * Finds one element of the screen, and fails the test when it is missing.
   * @param {string} selector A CSS selector.
   * @returns {HTMLElement} The element.
   */
  function find<T extends HTMLElement = HTMLElement>(selector: string): T {
    const element = host.querySelector<T>(selector);

    if (!element) {
      throw new Error(`Nothing matches ${selector}`);
    }

    return element;
  }

  /**
   * Types into a field the way a person does, firing the event the form listens to.
   * @param {string} selector The field.
   * @param {string} text What is typed.
   */
  function type(selector: string, text: string): void {
    const field = find<HTMLInputElement>(selector);

    field.value = text;
    field.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  /**
   * Lets pending promises settle and paints the result.
   */
  async function settle(): Promise<void> {
    await new Promise(resolve => setTimeout(resolve));
    fixture.detectChanges();
    await fixture.whenStable();
  }

  /**
   * Submits the form and waits for the screen to show the result.
   */
  async function submit(): Promise<void> {
    find('form').dispatchEvent(new Event('submit'));
    fixture.detectChanges();
    await settle();
  }

  /**
   * Leaves a field the way a person does, which is when the form says what it lacks.
   * @param {string} selector The field.
   */
  function leave(selector: string): void {
    find(selector).dispatchEvent(new Event('blur'));
    fixture.detectChanges();
  }

  /**
   * Fills both fields with a complete set of credentials.
   */
  function fillIn(): void {
    type(EMAIL, 'admin@example.test');
    type(PASSWORD, 'test-password');
  }

  /**
   * Builds the screen.
   * @param {string} [returnUrl] The value of the `returnUrl` query parameter the visitor arrives with.
   */
  async function render(returnUrl?: string): Promise<void> {
    const router = TestBed.inject(Router);

    if (returnUrl !== undefined) {
      await router.navigateByUrl(`/?returnUrl=${encodeURIComponent(returnUrl)}`);
    }

    navigateByUrl = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    fixture = TestBed.createComponent(EcoAdminAuthLoginComponent);
    host = fixture.nativeElement;
    fixture.detectChanges();
  }

  /**
   * Finds a button by the text it shows.
   * @param {string} text Part of the text of the button.
   * @returns {HTMLButtonElement} The button.
   */
  function button(text: string): HTMLButtonElement {
    const found = [...host.querySelectorAll<HTMLButtonElement>('button')].find(candidate =>
      candidate.textContent?.includes(text)
    );

    if (!found) {
      throw new Error(`No button says ${text}`);
    }

    return found;
  }

  /**
   * Takes the screen to the code step. The password is right, the account asks for the emailed
   * code and PocketBase takes the request for it.
   */
  async function reachCodeStep(): Promise<void> {
    storeAnswers('mfa-required');
    mockPocketBaseUserProfileStore.requestLoginCode.mockResolvedValue(true);
    fillIn();
    await submit();
  }

  /**
   * Makes the store double answer the check of a code the way the real store does.
   * @param {string} outcome What the store reports.
   * @param {PocketBaseUserRoles | null} role The role of the user the store ends up holding.
   */
  function codeAnswers(outcome: string, role: PocketBaseUserRoles | null = null): void {
    mockPocketBaseUserProfileStore.verifyLoginCode.mockImplementation(async () => {
      mockPocketBaseUserProfileStore.user.set(
        role === null ? null : ({ id: 'user-1', role } as PocketBaseUser)
      );

      return outcome;
    });
  }

  beforeEach(async () => {
    mockPocketBaseUserProfileStore.login.mockReset();
    mockPocketBaseUserProfileStore.logout.mockReset();
    mockPocketBaseUserProfileStore.cancelLoginChallenge.mockReset();
    mockPocketBaseUserProfileStore.requestLoginCode.mockReset();
    mockPocketBaseUserProfileStore.verifyLoginCode.mockReset();
    mockPocketBaseUserProfileStore.user.set(null);

    await TestBed.configureTestingModule({
      imports: [EcoAdminAuthLoginComponent],
      providers: [
        provideRouter([]),
        provideTranslateService(),
        // What `ecoAdminAuthLoginRoutes` gives the screen in the application.
        EcoAdminAuthLoginFacadeService,
        { provide: AUTH_FORM_FACADE, useExisting: EcoAdminAuthLoginFacadeService },
        { provide: FORM_TOKEN, useFactory: adminLoginForm },
        providePlainInputFormly(),
        providePasswordWithVisibilityFormly(),
        provideFormlyAddons(),
        { provide: pocketBaseUserProfileStore, useValue: mockPocketBaseUserProfileStore },
        // What `provideEcoAdminAuthScreen()` says once in the application, as far as this screen shows it.
        {
          provide: AUTH_SCREEN_DEFAULTS,
          useValue: { title: signal('Eco Admin'), icon: 'eco', cardClass: 'eco-shake-on-error' },
        },
      ],
    }).compileComponents();

    announce = vi.spyOn(TestBed.inject(LiveAnnouncer), 'announce').mockResolvedValue();
  });

  describe('the form', () => {
    beforeEach(() => render());

    it('names the application and the view, and labels both fields', () => {
      expect(find('h1').textContent).toContain('Eco Admin');
      expect(find('h2').textContent).toContain('auth.login.title');
      expect(find(`label[for="${find(EMAIL).id}"]`).textContent).toContain('auth.login.email');
      expect(find(`label[for="${find(PASSWORD).id}"]`).textContent).toContain(
        'auth.login.password'
      );
    });

    it('draws both fields as Material form fields, each named once', () => {
      expect(host.querySelectorAll('mat-form-field')).toHaveLength(2);
      expect(find(EMAIL).classList).toContain('mat-mdc-input-element');
      expect(find(PASSWORD).classList).toContain('mat-mdc-input-element');
      expect(host.querySelectorAll(`label[for="${find(PASSWORD).id}"]`)).toHaveLength(1);
    });

    it('keeps the icons of the fields away from assistive technology', async () => {
      // The shared addons wrapper hands each icon to its form field one turn after the first paint.
      await settle();

      const icons = host.querySelectorAll('.mat-mdc-form-field-icon-prefix mat-icon');

      expect(icons).toHaveLength(2);
      icons.forEach(icon => expect(icon.getAttribute('aria-hidden')).toBe('true'));
    });

    it('sizes the icons of the fields from the configuration of the form', async () => {
      await settle();

      const icons = host.querySelectorAll('.mat-mdc-form-field-icon-prefix mat-icon');

      icons.forEach(icon => expect(icon.classList.contains('size-[18px]!')).toBe(true));
    });

    it('lets a password manager recognise the fields', () => {
      const email = find<HTMLInputElement>(EMAIL);
      const password = find<HTMLInputElement>(PASSWORD);

      expect(email.getAttribute('autocomplete')).toBe('email');
      expect(email.name).toBe('email');
      expect(password.getAttribute('autocomplete')).toBe('current-password');
      expect(password.name).toBe('password');
      expect(password.type).toBe('password');
    });

    it('offers the way to a new password', () => {
      const link = find<HTMLAnchorElement>('.extra-links a');

      expect(link.getAttribute('href')).toBe('/recuperar-contrasenya');
      expect(link.textContent).toContain('auth.login.recoverAccess');
      expect(find('.extra-links mat-icon').getAttribute('aria-hidden')).toBe('true');
    });

    it('offers no way to register: the panel has no public sign-up (Vista Login, AUTH-01)', () => {
      const links = Array.from(host.querySelectorAll<HTMLAnchorElement>('a')).map(link =>
        link.getAttribute('href')
      );

      expect(links).toEqual(['/recuperar-contrasenya']);
      expect(host.textContent).not.toContain('auth.login.newUserQuestion');
      expect(host.textContent).not.toContain('auth.login.createAccount');
    });

    it('shows and hides the password, and says which', () => {
      const toggle = find(PASSWORD_TOGGLE);

      expect(toggle.getAttribute('aria-pressed')).toBe('false');
      expect(toggle.getAttribute('aria-label')).toBe('common.form.showPassword');
      expect(toggle.getAttribute('type')).toBe('button');

      toggle.click();
      fixture.detectChanges();

      expect(find<HTMLInputElement>(PASSWORD).type).toBe('text');
      expect(toggle.getAttribute('aria-pressed')).toBe('true');
      expect(toggle.getAttribute('aria-label')).toBe('common.form.hidePassword');

      toggle.click();
      fixture.detectChanges();

      expect(find<HTMLInputElement>(PASSWORD).type).toBe('password');
    });

    it('has no accessibility violations', async () => {
      expect(await axe(host)).toHaveNoViolations();
    });
  });

  describe('a form that cannot be sent', () => {
    beforeEach(() => render());

    it('keeps the button of the form on, even before the fields can be sent', () => {
      const submitButton = find<HTMLButtonElement>(SUBMIT);

      expect(submitButton.disabled).toBe(false);
      expect(submitButton.textContent).toContain('auth.login.submit');
    });

    it('says what the empty fields lack on a submit and moves the focus to the first one', async () => {
      await submit();

      const errors = host.querySelectorAll('mat-error');

      expect(errors).toHaveLength(2);
      errors.forEach(error => expect(error.textContent).toContain('common.form.error.required'));
      expect(document.activeElement).toBe(find(EMAIL));
      expect(host.querySelector(ALERT)).toBeNull();
      expect(mockPocketBaseUserProfileStore.login).not.toHaveBeenCalled();
    });

    it('says what an empty field lacks once it is left, without asking the server', () => {
      leave(EMAIL);
      leave(PASSWORD);

      const errors = host.querySelectorAll('mat-error');

      expect(errors).toHaveLength(2);
      errors.forEach(error => expect(error.textContent).toContain('common.form.error.required'));
      expect(host.querySelector(ALERT)).toBeNull();
      expect(mockPocketBaseUserProfileStore.login).not.toHaveBeenCalled();
    });

    it('refuses an address that is not one', async () => {
      type(EMAIL, 'admin');
      type(PASSWORD, 'test-password');
      leave(EMAIL);

      await submit();

      expect(find('mat-error').textContent).toContain('common.form.error.email');
      expect(find(EMAIL).getAttribute('aria-invalid')).toBe('true');
      expect(document.activeElement).toBe(find(EMAIL));
      expect(mockPocketBaseUserProfileStore.login).not.toHaveBeenCalled();
    });

    it('refuses a password shorter than the shared login form allows', async () => {
      type(EMAIL, 'admin@example.test');
      type(PASSWORD, SHORT_PASSWORD);
      leave(PASSWORD);

      await submit();

      expect(find('mat-error').textContent).toContain('common.form.error.minLength');
      expect(document.activeElement).toBe(find(PASSWORD));
      expect(mockPocketBaseUserProfileStore.login).not.toHaveBeenCalled();
    });

    it('stops the password where the shared login form does', () => {
      expect(find<HTMLInputElement>(PASSWORD).maxLength).toBe(25);
    });

    it('rests each label inside its field, as the storefront login does', () => {
      const labels = host.querySelectorAll('label.mdc-floating-label');

      expect(labels).toHaveLength(2);
      labels.forEach(label =>
        expect(label.classList.contains('mdc-floating-label--float-above')).toBe(false)
      );
    });

    it('floats the label of a field once it holds a value', async () => {
      type(EMAIL, 'admin@example.test');
      await settle();

      const label = find(`label[for="${find(EMAIL).id}"]`);

      expect(label.classList).toContain('mdc-floating-label--float-above');
    });

    it('repeats the label as the placeholder, shown once the label floats', () => {
      expect(find(EMAIL).getAttribute('placeholder')).toBe('auth.login.email');
      expect(find(PASSWORD).getAttribute('placeholder')).toBe('auth.login.password');
    });

    it('has no accessibility violations while it shows the errors of the fields', async () => {
      leave(EMAIL);
      leave(PASSWORD);

      expect(host.querySelectorAll('mat-error')).toHaveLength(2);
      expect(await axe(host)).toHaveNoViolations();
    });
  });

  describe('a failed attempt', () => {
    beforeEach(() => render());

    it.each([
      ['failed', 'wrong', 'error'],
      ['role-rejected', 'member', 'warning'],
    ])('explains the outcome %s in the card', async (outcome, error, status) => {
      storeAnswers(outcome);
      fillIn();

      await submit();

      const alert = find(ALERT);

      expect(alert.getAttribute('data-status')).toBe(status);
      expect(alert.textContent).toContain(`auth.login.error.${error}.title`);
      expect(alert.textContent).toContain(`auth.login.error.${error}.body`);
      expect(navigateByUrl).not.toHaveBeenCalled();
    });

    it('moves the focus to the explanation, which is announced as an alert', async () => {
      storeAnswers('failed');
      fillIn();

      await submit();

      const alert = find(ALERT);

      expect(document.activeElement).toBe(alert);
      expect(alert.getAttribute('role')).toBe('alert');
    });

    it('shows the explanation inside the card that shakes on an error', async () => {
      storeAnswers('failed');
      fillIn();

      await submit();

      expect(find(ALERT).closest('.eco-shake-on-error')).not.toBeNull();
    });

    it('takes the explanation away while a new attempt runs, so the card shakes again', async () => {
      storeAnswers('failed');
      fillIn();
      await submit();

      let finish: (outcome: string) => void = () => undefined;

      mockPocketBaseUserProfileStore.login.mockReturnValue(
        new Promise<string>(resolve => (finish = resolve))
      );
      find('form').dispatchEvent(new Event('submit'));
      fixture.detectChanges();

      expect(host.querySelector(ALERT)).toBeNull();

      finish('failed');
      await settle();

      expect(find(ALERT).getAttribute('data-status')).toBe('error');
    });

    it('hides the explanation as soon as a field changes', async () => {
      storeAnswers('failed');
      fillIn();
      await submit();

      type(PASSWORD, 'test-another');

      expect(host.querySelector(ALERT)).toBeNull();
    });

    it('has no accessibility violations while it shows an error', async () => {
      storeAnswers('failed');
      fillIn();
      await submit();

      expect(await axe(host)).toHaveNoViolations();
    });
  });

  describe('while the attempt runs', () => {
    let finish: (outcome: string) => void;

    beforeEach(() => {
      mockPocketBaseUserProfileStore.login.mockReturnValue(
        new Promise<string>(resolve => (finish = resolve))
      );

      return render().then(() => {
        fillIn();
        find('form').dispatchEvent(new Event('submit'));
        fixture.detectChanges();
      });
    });

    afterEach(async () => {
      finish('failed');
      await settle();
    });

    it('dims the card and takes it away from the pointer', () => {
      const card = find(CARD);

      expect(card.classList).toContain('pointer-events-none');
      expect(card.classList).toContain('opacity-60');
    });

    it('does not send the form twice', () => {
      find('form').dispatchEvent(new Event('submit'));
      fixture.detectChanges();

      expect(mockPocketBaseUserProfileStore.login).toHaveBeenCalledTimes(1);
    });
  });

  describe('a session', () => {
    it.each<[PocketBaseUserRoles, string, string]>([
      ['TENANT_ADMIN', '/tauler', 'auth.login.success.redirectTenant'],
      ['GLOBAL_ADMIN', '/cooperatives', 'auth.login.success.redirectGlobal'],
    ])('tells a %s where they are taken, until they are there', async (role, home, text) => {
      let arrive: (done: boolean) => void = () => undefined;

      storeAnswers('authenticated', role);
      await render();
      navigateByUrl.mockReturnValue(new Promise<boolean>(resolve => (arrive = resolve)));
      fillIn();

      await submit();

      expect(navigateByUrl).toHaveBeenCalledWith(home);
      expect(announce).toHaveBeenCalledWith(`auth.login.success.title ${text}`, 'polite');
      expect(find(`${ALERT}[data-status='success']`).textContent).toContain(text);

      arrive(true);
      await settle();

      expect(host.querySelector(`${ALERT}[data-status='success']`)).toBeNull();
    });

    it('goes back to the address the visitor asked for', async () => {
      storeAnswers('authenticated', 'TENANT_ADMIN');
      await render('/socis?estat=actiu');
      fillIn();

      await submit();

      expect(navigateByUrl).toHaveBeenCalledWith('/socis?estat=actiu');
    });
  });

  describe('an account that asks for the emailed code', () => {
    beforeEach(() => render());

    it('stays on the fields, dimmed, until the request for the code is taken', async () => {
      let take: (isRequested: boolean) => void = () => undefined;

      storeAnswers('mfa-required');
      mockPocketBaseUserProfileStore.requestLoginCode.mockReturnValue(
        new Promise<boolean>(resolve => (take = resolve))
      );
      fillIn();
      await submit();

      expect(host.querySelector(CODE)).toBeNull();
      expect(find(EMAIL)).toBeTruthy();
      expect(find(CARD).classList).toContain('opacity-60');

      take(true);
      await settle();

      expect(find(CODE)).toBeTruthy();
      expect(find(CARD).classList).not.toContain('opacity-60');
    });

    it('stays on the fields and says so when the code cannot be asked for', async () => {
      storeAnswers('mfa-required');
      mockPocketBaseUserProfileStore.requestLoginCode.mockResolvedValue(false);
      fillIn();
      await submit();

      const alert = find(ALERT);

      expect(host.querySelector(CODE)).toBeNull();
      expect(alert.getAttribute('data-status')).toBe('error');
      expect(alert.textContent).toContain('auth.login.error.codeNotSent.title');
      expect(document.activeElement).toBe(alert);
    });
  });

  describe('the code step', () => {
    beforeEach(async () => {
      await render();
      await reachCodeStep();
    });

    it('changes what the card holds, on the same screen: the fields give way to the code', () => {
      expect(find('h2').textContent).toContain('auth.login.code.title');
      expect(host.querySelector(EMAIL)).toBeNull();
      expect(host.querySelector(PASSWORD)).toBeNull();
      expect(host.querySelectorAll('mat-form-field')).toHaveLength(1);
      expect(find(`label[for="${find(CODE).id}"]`).textContent).toContain('auth.login.code.label');
      expect(navigateByUrl).not.toHaveBeenCalled();
    });

    it('says where the code went, in a text that describes the field too', () => {
      const intro = find(CODE_INTRO);

      expect(intro.textContent).toContain('auth.login.code.sent');
      expect(find(CODE).getAttribute('aria-describedby')?.split(' ')).toContain(intro.id);
    });

    it('takes the focus to the code field', async () => {
      await settle();

      expect(document.activeElement).toBe(find(CODE));
    });

    it('lets a phone fill the code by itself, with its numeric keyboard', () => {
      const code = find<HTMLInputElement>(CODE);

      expect(code.getAttribute('autocomplete')).toBe('one-time-code');
      expect(code.getAttribute('inputmode')).toBe('numeric');
      expect(code.type).toBe('text');
      expect(code.hasAttribute('maxlength')).toBe(false);
    });

    it('keeps the digits of a pasted line, eight at most', () => {
      type(CODE, 'Your code is: 1234 5678 90.');

      expect(find<HTMLInputElement>(CODE).value).toBe('12345678');
    });

    it('orders the step as the frozen mock does: field, resend, submit, way back', () => {
      const order = [
        find(CODE),
        button('auth.login.code.resend'),
        find(SUBMIT),
        button('auth.login.code.backToLogin'),
      ];

      for (let index = 1; index < order.length; index++) {
        expect(order[index - 1].compareDocumentPosition(order[index])).toBe(
          Node.DOCUMENT_POSITION_FOLLOWING
        );
      }

      expect(find(SUBMIT).textContent).toContain('auth.login.code.submit');
      expect(host.querySelector('a[href="/recuperar-contrasenya"]')).toBeNull();
    });

    it('keeps the submit on, and a short code says what it lacks without asking the server', async () => {
      expect(find<HTMLButtonElement>(SUBMIT).disabled).toBe(false);

      await submit();

      expect(find('mat-error').textContent).toContain('common.form.error.required');
      expect(document.activeElement).toBe(find(CODE));

      type(CODE, '1234567');
      await submit();

      expect(find('mat-error').textContent).toContain('auth.login.code.error.length');
      expect(mockPocketBaseUserProfileStore.verifyLoginCode).not.toHaveBeenCalled();
    });

    it('says what a short code lacks once the field is left', () => {
      type(CODE, '1234');
      leave(CODE);

      expect(find('mat-error').textContent).toContain('auth.login.code.error.length');
    });

    it('keeps the button that asks for another code off, focusable, while the wait runs', () => {
      const resend = button('auth.login.code.resendWait');

      expect(resend.getAttribute('aria-disabled')).toBe('true');
      expect(resend.disabled).toBe(false);
      expect(resend.tabIndex).toBe(0);

      resend.click();

      expect(mockPocketBaseUserProfileStore.requestLoginCode).toHaveBeenCalledTimes(1);
    });

    it.each([
      ['invalid-code', 'codeWrong', 'error'],
      ['too-many-attempts', 'tooManyAttempts', 'warning'],
      ['failed', 'codeUnchecked', 'error'],
    ])(
      'explains the outcome %s in the card, and keeps the code',
      async (outcome, error, status) => {
        codeAnswers(outcome);
        type(CODE, '12345678');

        await submit();

        const alert = find(ALERT);

        expect(mockPocketBaseUserProfileStore.verifyLoginCode).toHaveBeenCalledWith(
          '12345678',
          expect.anything()
        );
        expect(alert.getAttribute('data-status')).toBe(status);
        expect(alert.textContent).toContain(`auth.login.error.${error}.title`);
        expect(alert.textContent).toContain(`auth.login.error.${error}.body`);
        expect(document.activeElement).toBe(alert);
        expect(find<HTMLInputElement>(CODE).value).toBe('12345678');
      }
    );

    it('hides the explanation as soon as the code changes', async () => {
      codeAnswers('invalid-code');
      type(CODE, '12345678');
      await submit();

      type(CODE, '1234567');

      expect(host.querySelector(ALERT)).toBeNull();
    });

    it('goes back to the fields when the pending login ran out: address kept, no password', async () => {
      codeAnswers('challenge-expired');
      type(CODE, '12345678');

      await submit();
      await settle();

      const alert = find(ALERT);

      expect(host.querySelector(CODE)).toBeNull();
      expect(find<HTMLInputElement>(EMAIL).value).toBe('admin@example.test');
      expect(find<HTMLInputElement>(PASSWORD).value).toBe('');
      expect(alert.getAttribute('data-status')).toBe('warning');
      expect(alert.textContent).toContain('auth.login.error.expired.title');
      expect(document.activeElement).toBe(alert);
    });

    it('takes the way back: address kept, no password, the focus on the address', async () => {
      button('auth.login.code.backToLogin').click();
      fixture.detectChanges();
      await settle();

      expect(mockPocketBaseUserProfileStore.cancelLoginChallenge).toHaveBeenCalledTimes(1);
      expect(find('h2').textContent).toContain('auth.login.title');
      expect(find<HTMLInputElement>(EMAIL).value).toBe('admin@example.test');
      expect(find<HTMLInputElement>(PASSWORD).value).toBe('');
      expect(document.activeElement).toBe(find(EMAIL));
      expect(host.querySelector(ALERT)).toBeNull();
    });

    it('tells an administrator where they are taken once the code is right', async () => {
      let arrive: (done: boolean) => void = () => undefined;

      codeAnswers('authenticated', 'TENANT_ADMIN');
      navigateByUrl.mockReturnValue(new Promise<boolean>(resolve => (arrive = resolve)));
      type(CODE, '12345678');

      await submit();

      expect(navigateByUrl).toHaveBeenCalledWith('/tauler');
      expect(find(`${ALERT}[data-status='success']`).textContent).toContain(
        'auth.login.success.redirectTenant'
      );
      expect(button('auth.login.code.resend').getAttribute('aria-disabled')).toBe('true');

      arrive(true);
      await settle();
    });

    it('has no accessibility violations, with and without an error', async () => {
      expect(await axe(host)).toHaveNoViolations();

      codeAnswers('invalid-code');
      type(CODE, '12345678');
      await submit();

      expect(await axe(host)).toHaveNoViolations();
    });
  });

  describe('another code', () => {
    beforeEach(async () => {
      vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
      await render();
      await reachCodeStep();
    });

    afterEach(() => {
      fixture.destroy();
      vi.useRealTimers();
    });

    it('counts the wait down in the button, and turns it on when it is over', () => {
      expect(button('auth.login.code.resendWait').getAttribute('aria-disabled')).toBe('true');

      vi.advanceTimersByTime(30_000);
      fixture.detectChanges();

      const resend = button('auth.login.code.resend');

      expect(resend.textContent).not.toContain('resendWait');
      expect(resend.hasAttribute('aria-disabled')).toBe(false);
    });

    it('sends a new code: says so with no alarm, empties the field and gives it the focus', async () => {
      type(CODE, '12345678');
      vi.advanceTimersByTime(30_000);
      fixture.detectChanges();

      button('auth.login.code.resend').click();
      await settle();

      const notice = find(ALERT);

      expect(mockPocketBaseUserProfileStore.requestLoginCode).toHaveBeenCalledTimes(2);
      expect(notice.getAttribute('data-status')).toBe('info');
      expect(notice.textContent).toContain('auth.login.code.resent');
      expect(find<HTMLInputElement>(CODE).value).toBe('');
      expect(document.activeElement).toBe(find(CODE));
      expect(button('auth.login.code.resendWait').getAttribute('aria-disabled')).toBe('true');
      expect(host.querySelector('mat-error')).toBeNull();
    });

    it('says «sending» in the text over the field, with the card dimmed, while the code is asked for', async () => {
      let take: (isRequested: boolean) => void = () => undefined;

      vi.advanceTimersByTime(30_000);
      fixture.detectChanges();
      mockPocketBaseUserProfileStore.requestLoginCode.mockReturnValue(
        new Promise<boolean>(resolve => (take = resolve))
      );

      button('auth.login.code.resend').click();
      fixture.detectChanges();

      expect(find(CODE_INTRO).textContent).toContain('auth.login.code.sending');
      expect(find(CARD).classList).toContain('opacity-60');

      take(true);
      await settle();

      expect(find(CODE_INTRO).textContent).toContain('auth.login.code.sent');
    });

    it('says a new code that could not be asked for, keeps the old one and offers another try at once', async () => {
      type(CODE, '12345678');
      vi.advanceTimersByTime(30_000);
      fixture.detectChanges();
      mockPocketBaseUserProfileStore.requestLoginCode.mockResolvedValue(false);

      button('auth.login.code.resend').click();
      await settle();

      const alert = find(ALERT);

      expect(alert.getAttribute('data-status')).toBe('error');
      expect(alert.textContent).toContain('auth.login.error.codeNotSent.title');
      expect(document.activeElement).toBe(alert);
      expect(find<HTMLInputElement>(CODE).value).toBe('12345678');
      expect(button('auth.login.code.resend').hasAttribute('aria-disabled')).toBe(false);
    });
  });

  describe('a later visit', () => {
    it('does not show the reason the last visit left', async () => {
      storeAnswers('failed');
      await render();
      fillIn();
      await submit();
      fixture.destroy();

      // Here the facade outlives the screen, as it does wherever the router keeps the injector of the route.
      await render();

      expect(host.querySelector(ALERT)).toBeNull();
    });

    it('starts from empty fields after a visit that left on the code step', async () => {
      await render();
      await reachCodeStep();
      fixture.destroy();

      expect(mockPocketBaseUserProfileStore.cancelLoginChallenge).toHaveBeenCalledTimes(1);

      await render();

      expect(host.querySelector(CODE)).toBeNull();
      expect(find<HTMLInputElement>(EMAIL).value).toBe('');
    });
  });

  describe('the route', () => {
    it('gives the screen its title, its guard, its facade and its form', () => {
      const [route] = ecoAdminAuthLoginRoutes;
      const provided = (route.providers ?? []).map(provider =>
        typeof provider === 'object' && 'provide' in provider ? provider.provide : null
      );

      expect(route.title).toBe('auth.login.title');
      expect(route.component).toBe(EcoAdminAuthLoginComponent);
      expect(route.canActivate).toHaveLength(1);
      expect(provided).toContain(AUTH_FORM_FACADE);
      expect(provided).toContain(FORM_TOKEN);
      // The screen and the shared auth screen share one instance.
      expect(route.providers).toContain(EcoAdminAuthLoginFacadeService);
      expect(route.providers).toContainEqual({
        provide: AUTH_FORM_FACADE,
        useExisting: EcoAdminAuthLoginFacadeService,
      });
    });
  });
});
