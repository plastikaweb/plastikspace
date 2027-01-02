import { Location } from '@angular/common';
import { Component, ErrorHandler } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withNavigationErrorHandler } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { axe } from 'vitest-axe';

import { LOAD_ERROR_PATH, loadErrorRoute, openLoadError } from './load-error';

@Component({ template: '<main id="mainContent" tabindex="-1">Home</main>' })
class HomeComponent {}

describe('load-error screen', () => {
  const failure = new Error('Failed to fetch dynamically imported module');
  const handleError = vi.fn();
  const loadBroken = vi.fn(() => Promise.reject(failure));

  const address = () => TestBed.inject(Location).path();

  beforeEach(() => {
    handleError.mockClear();
    loadBroken.mockClear();

    TestBed.configureTestingModule({
      providers: [
        provideRouter(
          [
            { path: '', pathMatch: 'full', component: HomeComponent },
            { path: 'broken', loadComponent: loadBroken },
            loadErrorRoute,
            { path: '**', redirectTo: '' },
          ],
          withNavigationErrorHandler(openLoadError)
        ),
        provideTranslateService(),
        { provide: ErrorHandler, useValue: { handleError } },
      ],
    });
  });

  it('opens when the first screen does not load, and keeps its address', async () => {
    const harness = await RouterTestingHarness.create('/broken?month=2');

    expect(harness.routeNativeElement?.textContent).toContain('error.load.title');
    expect(address()).toBe('/broken?month=2');
    expect(handleError).toHaveBeenCalledExactlyOnceWith(failure);
  });

  it('takes the focus when it is the first screen, so that a retry that fails is noticed', async () => {
    const harness = await RouterTestingHarness.create('/broken');

    expect(document.activeElement).toBe(harness.routeNativeElement?.querySelector('main'));
  });

  it('opens when a screen asked for from another one does not load', async () => {
    const harness = await RouterTestingHarness.create('/');

    await harness.navigateByUrl('/broken');

    expect(harness.routeNativeElement?.textContent).toContain('error.load.title');
    expect(address()).toBe('/broken');
  });

  it('tries the requested screen again when its address comes back from the history', async () => {
    const harness = await RouterTestingHarness.create('/');

    TestBed.inject(Router).setUpLocationChangeListener();
    await harness.navigateByUrl('/broken');
    TestBed.inject(Location).back();
    await vi.waitFor(() => expect(harness.routeNativeElement?.textContent).toContain('Home'));
    TestBed.inject(Location).forward();

    await vi.waitFor(() => expect(loadBroken).toHaveBeenCalledTimes(2));
  });

  it('is an unknown address for who types it', async () => {
    const harness = await RouterTestingHarness.create(`/${LOAD_ERROR_PATH}`);

    expect(harness.routeNativeElement?.textContent).toContain('Home');
    // How `Location` writes the root.
    expect(address()).toBe('');
  });

  it('reloads the page to try again', async () => {
    const harness = await RouterTestingHarness.create('/broken');
    const reload = vi.fn();
    const view = vi
      .spyOn(document, 'defaultView', 'get')
      .mockReturnValue({ location: { reload } } as unknown as Window & typeof globalThis);

    harness.routeNativeElement?.querySelector('button')?.click();
    view.mockRestore();

    expect(reload).toHaveBeenCalledOnce();
  });

  it('has a main landmark and no accessibility violations', async () => {
    const harness = await RouterTestingHarness.create('/broken');
    const host = harness.routeNativeElement as HTMLElement;

    expect(host.querySelector('main#mainContent')?.getAttribute('tabindex')).toBe('-1');
    expect(await axe(host)).toHaveNoViolations();
  });
});
