import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';

import { redirectToLogin } from './redirect-to-login';

describe('redirectToLogin', () => {
  let router: Router;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    router = TestBed.inject(Router);
  });

  it('keeps the requested address, its query included', () => {
    expect(redirectToLogin(router, '/socis?estat=actiu').toString()).toBe(
      '/accedir?returnUrl=%2Fsocis%3Festat%3Dactiu'
    );
  });

  it.each(['/', '/accedir', '//evil.example'])('leaves out %s', requestedUrl => {
    expect(redirectToLogin(router, requestedUrl).toString()).toBe('/accedir');
  });

  it('goes to the sign-in screen the app names, and never sends back to it', () => {
    expect(redirectToLogin(router, '/perfil', '/entrar').toString()).toBe(
      '/entrar?returnUrl=%2Fperfil'
    );
    expect(redirectToLogin(router, '/entrar?x=1', '/entrar').toString()).toBe('/entrar');
  });
});
