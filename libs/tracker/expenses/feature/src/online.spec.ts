import { TestBed } from '@angular/core/testing';

import { injectIsOnline } from './online';

describe('injectIsOnline', () => {
  afterEach(() => vi.restoreAllMocks());

  it('follows the connection of the device', () => {
    const onLine = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    const isOnline = TestBed.runInInjectionContext(() => injectIsOnline());

    expect(isOnline()).toBe(false);

    onLine.mockReturnValue(true);
    window.dispatchEvent(new Event('online'));

    expect(isOnline()).toBe(true);

    onLine.mockReturnValue(false);
    window.dispatchEvent(new Event('offline'));

    expect(isOnline()).toBe(false);
  });
});
