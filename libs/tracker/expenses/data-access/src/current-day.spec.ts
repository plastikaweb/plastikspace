import { Injector, runInInjectionContext, Signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { currentDay } from './current-day';

describe('currentDay', () => {
  const create = (): Signal<string> =>
    runInInjectionContext(TestBed.inject(Injector), () => currentDay());

  beforeEach(() => {
    vi.useFakeTimers();
    // Local time, on purpose: the day of the browser is what counts.
    vi.setSystemTime(new Date(2026, 11, 30, 23, 58));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('changes at midnight with the page open', () => {
    const day = create();

    expect(day()).toBe('2026-12-30');

    vi.advanceTimersByTime(3 * 60_000);

    expect(day()).toBe('2026-12-31');
  });

  it('looks again on coming back to the page, with no timer run', () => {
    const day = create();

    vi.setSystemTime(new Date(2027, 0, 2, 9));
    expect(day()).toBe('2026-12-30');

    document.dispatchEvent(new Event('visibilitychange'));

    expect(day()).toBe('2027-01-02');
  });

  it('stops looking when its context is destroyed', () => {
    const day = create();

    TestBed.resetTestingModule();
    vi.advanceTimersByTime(3 * 60_000);
    document.dispatchEvent(new Event('visibilitychange'));

    expect(day()).toBe('2026-12-30');
    expect(vi.getTimerCount()).toBe(0);
  });
});
