import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { leaveWhenSignedOut } from './leave-when-signed-out';
import { trackerAnonymousGuard } from './tracker-anonymous.guard';
import { trackerSessionGuard } from './tracker-session.guard';
import { trackerSessionStore } from './tracker-session.store';

@Component({ template: '' })
class SignedInComponent {
  constructor() {
    leaveWhenSignedOut();
  }
}

@Component({ template: '' })
class VisitorComponent {}

describe('tracker session guards', () => {
  const isSignedIn = signal(false);
  const refresh = vi.fn();

  /**
   * Opens an address and says where the visitor ended.
   * @param {string} url The address.
   * @returns {Promise<string>} The address the router stayed at.
   */
  async function open(url: string): Promise<string> {
    await RouterTestingHarness.create(url);

    return TestBed.inject(Router).url;
  }

  beforeEach(() => {
    isSignedIn.set(false);
    refresh.mockReset();

    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'accedir', component: VisitorComponent, canActivate: [trackerAnonymousGuard] },
          { path: '**', component: SignedInComponent, canActivate: [trackerSessionGuard] },
        ]),
        { provide: trackerSessionStore, useValue: { isSignedIn, refresh } },
      ],
    });
  });

  it('sends a visitor to the sign-in screen', async () => {
    expect(await open('/')).toBe('/accedir');
  });

  it('keeps the address a visitor asked for', async () => {
    expect(await open('/despeses?mes=2026-12')).toBe(
      '/accedir?returnUrl=%2Fdespeses%3Fmes%3D2026-12'
    );
  });

  it('lets a signed-in user in, and keeps them out of the sign-in screen', async () => {
    isSignedIn.set(true);

    expect(await open('/despeses')).toBe('/despeses');

    await TestBed.inject(Router).navigateByUrl('/accedir');

    expect(TestBed.inject(Router).url).toBe('/');
  });

  it('reads the session again before it decides', async () => {
    refresh.mockImplementation(() => isSignedIn.set(true));

    expect(await open('/despeses')).toBe('/despeses');
  });

  it('leaves for the sign-in screen when the session ends with no navigation', async () => {
    isSignedIn.set(true);
    await open('/despeses');

    isSignedIn.set(false);

    await vi.waitFor(() => expect(TestBed.inject(Router).url).toBe('/accedir'));
  });
});
