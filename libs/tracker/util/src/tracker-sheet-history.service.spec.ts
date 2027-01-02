import { APP_BASE_HREF, PlatformLocation } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { NavigationStart, provideRouter, Router, withRouterConfig } from '@angular/router';

import { TrackerPlatformLocation } from './tracker-platform-location';
import { TrackerSheetHistoryService } from './tracker-sheet-history.service';

describe('TrackerSheetHistoryService', () => {
  let history: TrackerSheetHistoryService;
  let router: Router;
  let loads: string[];

  // The browser moves on its own time, and taking an entry out is a second move.
  const rest = (): Promise<void> => new Promise(resolve => setTimeout(resolve, 30));
  const go = async (steps: number): Promise<void> => {
    window.history.go(steps);
    await rest();
  };

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        { provide: APP_BASE_HREF, useValue: '/' },
        { provide: PlatformLocation, useExisting: TrackerPlatformLocation },
        provideRouter(
          ['tags', 'settings'].map(path => ({ path, children: [] })),
          withRouterConfig({ onSameUrlNavigation: 'reload' })
        ),
      ],
    });
    history = TestBed.inject(TrackerSheetHistoryService);
    router = TestBed.inject(Router);
    router.initialNavigation();
    await router.navigateByUrl('/tags');
    await router.navigateByUrl('/settings');

    loads = [];
    router.events.subscribe(event => {
      if (event instanceof NavigationStart) loads.push(event.url);
    });
  });

  it('closes the sheet with the back button, and the router hears nothing', async () => {
    const close = vi.fn();

    history.enter(close);
    await go(-1);

    expect(close).toHaveBeenCalledOnce();
    expect(router.url).toBe('/settings');
    expect(loads).toEqual([]);
  });

  it('takes the entry out when the sheet closes by any other way', async () => {
    const close = vi.fn();

    history.enter(close);
    history.leave();
    await rest();

    expect(close).not.toHaveBeenCalled();
    expect(loads).toEqual([]);

    await go(-1);

    expect(router.url).toBe('/tags');
  });

  it('says when the entry is out, so that the address can change then', async () => {
    history.enter(vi.fn());
    await history.leave();
    await router.navigateByUrl('/settings?year=2025', { replaceUrl: true });
    await rest();

    expect(window.location.search).toBe('?year=2025');

    await go(-1);

    expect(router.url).toBe('/tags');
  });

  it('has nothing to wait for when the back button closed the sheet', async () => {
    let left: Promise<void> | undefined;

    history.enter(() => (left = history.leave()));
    await go(-1);

    await expect(left).resolves.toBeUndefined();
  });

  it('keeps the entry of a sheet that opens while that of the last one is on its way out', async () => {
    const closeFirst = vi.fn();
    const closeSecond = vi.fn();

    history.enter(closeFirst);
    history.leave();
    history.enter(closeSecond);
    await rest();

    expect(closeSecond).not.toHaveBeenCalled();

    await go(-1);

    expect(closeFirst).not.toHaveBeenCalled();
    expect(closeSecond).toHaveBeenCalledOnce();
    expect(loads).toEqual([]);
  });

  it('leaves no entry behind when that sheet closes at once too', async () => {
    history.enter(vi.fn());
    history.leave();
    history.enter(vi.fn());
    history.leave();
    await rest();
    await go(-1);

    expect(router.url).toBe('/tags');
  });
});
