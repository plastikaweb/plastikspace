import { ApplicationRef, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, RouterOutlet } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { leaveWhenSignedOut } from './leave-when-signed-out';
import { trackerAnonymousGuard } from './tracker-anonymous.guard';
import { trackerSessionGuard } from './tracker-session.guard';
import { trackerSessionStore } from './tracker-session.store';

@Component({ template: '<router-outlet />', imports: [RouterOutlet] })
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
  const loadSlow = vi.fn(() => slowScreen.promise);

  let slowScreen: PromiseWithResolvers<typeof VisitorComponent>;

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
    loadSlow.mockClear();
    slowScreen = Promise.withResolvers();

    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          {
            path: 'accedir',
            // Takes a moment, as the file of the real screen: what else reacts to the end of the session
            // has the time to act before the router arrives.
            loadComponent: () =>
              new Promise<typeof VisitorComponent>(resolve =>
                setTimeout(() => resolve(VisitorComponent), 20)
              ),
            canActivate: [trackerAnonymousGuard],
          },
          {
            path: 'marc',
            component: SignedInComponent,
            canActivate: [trackerSessionGuard],
            children: [{ path: 'lenta', loadComponent: loadSlow }],
          },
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

  it('leaves once the navigation is over when the session ends in the middle of one', async () => {
    isSignedIn.set(true);
    await open('/marc');

    const router = TestBed.inject(Router);
    const navigation = router.navigateByUrl('/marc/lenta');

    // The frame stays and only the screen inside it changes, as between the sections of the app. The file
    // of the new one is on the way.
    await vi.waitFor(() => expect(loadSlow).toHaveBeenCalledOnce());
    isSignedIn.set(false);
    TestBed.tick();
    slowScreen.resolve(VisitorComponent);
    await navigation;

    await vi.waitFor(() => expect(router.url).toBe('/accedir'));
  });

  it('lets the guard keep the address when it is the one that finds the session closed', async () => {
    isSignedIn.set(true);
    await open('/despeses');
    refresh.mockImplementation(() => isSignedIn.set(false));

    await TestBed.inject(Router).navigateByUrl('/ajustos');
    await TestBed.inject(ApplicationRef).whenStable();

    expect(TestBed.inject(Router).url).toBe('/accedir?returnUrl=%2Fajustos');
  });
});
