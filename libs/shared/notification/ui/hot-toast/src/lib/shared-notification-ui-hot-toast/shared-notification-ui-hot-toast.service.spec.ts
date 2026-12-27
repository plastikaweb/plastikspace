import { provideZonelessChangeDetection, TemplateRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { HotToastService } from '@ngxpert/hot-toast';
import { describe, expect, it, vi } from 'vitest';
import { Subject } from 'rxjs';

import { SharedNotificationUiHotToastService } from './shared-notification-ui-hot-toast.service';

describe('SharedNotificationUiHotToastService', () => {
  const setup = () => {
    const ref = { afterClosed: new Subject(), updateMessage: vi.fn(), close: vi.fn() };
    const show = vi.fn().mockReturnValue(ref);

    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideTranslateService(),
        SharedNotificationUiHotToastService,
        { provide: HotToastService, useValue: { show, close: vi.fn() } },
      ],
    });

    return { service: TestBed.inject(SharedNotificationUiHotToastService), show, ref };
  };

  const template = {} as TemplateRef<unknown>;

  it('keys the hot-toast library off the notification stable id', () => {
    const { service, show } = setup();

    service.show({ message: 'm', type: 'success', id: 'cart:1' }, template);

    expect(show).toHaveBeenCalledTimes(1);
    expect(show.mock.calls[0][1]).toMatchObject({ id: 'cart:1' });
  });

  it.each([
    ['top', 'left', 'top-left'],
    ['top', 'start', 'top-left'],
    ['top', 'center', 'top-center'],
    ['top', 'right', 'top-right'],
    ['top', 'end', 'top-right'],
    ['bottom', 'left', 'bottom-left'],
    ['bottom', 'start', 'bottom-left'],
    ['bottom', 'center', 'bottom-center'],
    ['bottom', 'right', 'bottom-right'],
    ['bottom', 'end', 'bottom-right'],
    [undefined, undefined, 'bottom-center'],
  ] as const)('maps the position %s and %s to %s', (vertical, horizontal, position) => {
    const { service, show } = setup();

    service.show(
      {
        message: 'm',
        type: 'info',
        verticalPosition: vertical,
        horizontalPosition: horizontal,
      },
      template
    );

    expect(show.mock.calls[0][1]).toMatchObject({ position });
  });

  it('puts the type on the bar as the variant of the status binding, with no class for it', () => {
    const { service, show } = setup();

    service.show({ message: 'm', type: 'warning' }, template);

    expect(show.mock.calls[0][1]).toMatchObject({ attributes: { 'data-status': 'warning' } });
    expect(show.mock.calls[0][1].className).toBeUndefined();
  });

  it('keeps the classes a notification asks for', () => {
    const { service, show } = setup();

    service.show({ message: 'm', type: 'info', containerClass: 'cart-toast' }, template);

    expect(show.mock.calls[0][1]).toMatchObject({ className: 'cart-toast' });
  });

  it('returns the created toast ref for the caller to manage', () => {
    const { service, ref } = setup();

    expect(service.show({ message: 'm', type: 'info', id: 'x' }, template)).toBe(ref);
  });
});
