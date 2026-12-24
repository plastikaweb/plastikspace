import { afterEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { provideHotToastConfig } from '@ngxpert/hot-toast';
import {
  Notification,
  NOTIFICATION_POSITION,
  NOTIFICATION_TYPES_CONFIG,
} from '@plastik/shared/notification/entities';
import { Subject } from 'rxjs';
import { SharedNotificationUiHotToastComponent } from './shared-notification-ui-hot-toast.component';
import { SharedNotificationUiHotToastService } from './shared-notification-ui-hot-toast.service';

describe('SharedNotificationUiHotToastComponent', () => {
  let component: SharedNotificationUiHotToastComponent;
  let fixture: ComponentFixture<SharedNotificationUiHotToastComponent>;
  let afterClosed: Subject<unknown>;
  let toastRef: {
    afterClosed: Subject<unknown>;
    updateMessage: ReturnType<typeof vi.fn>;
    close: ReturnType<typeof vi.fn>;
  };
  let show: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    afterClosed = new Subject();
    toastRef = { afterClosed, updateMessage: vi.fn(), close: vi.fn() };
    show = vi.fn().mockReturnValue(toastRef);

    await TestBed.configureTestingModule({
      imports: [SharedNotificationUiHotToastComponent],
      providers: [
        provideTranslateService(),
        {
          provide: SharedNotificationUiHotToastService,
          useValue: { show } as unknown as SharedNotificationUiHotToastService,
        },
        {
          provide: NOTIFICATION_TYPES_CONFIG,
          useValue: { success: { type: 'success' }, error: { type: 'error' } },
        },
        { provide: NOTIFICATION_POSITION, useValue: { verticalPosition: 'bottom' } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SharedNotificationUiHotToastComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('notification', null);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows the toast once when a notification is provided', () => {
    fixture.componentRef.setInput('notification', { type: 'success', message: 'Success', id: 'k' });
    fixture.detectChanges();

    expect(show).toHaveBeenCalledTimes(1);
  });

  it('updates the existing toast in place on change instead of showing a second toast', () => {
    fixture.componentRef.setInput('notification', {
      type: 'success',
      message: 'added',
      id: 'cart:1',
    });
    fixture.detectChanges();

    fixture.componentRef.setInput('notification', {
      type: 'success',
      message: 'updated',
      id: 'cart:1',
    });
    fixture.detectChanges();

    expect(show).toHaveBeenCalledTimes(1);
    expect(toastRef.updateMessage).toHaveBeenCalled();
  });

  it('leaves the toast alone when a signal that the library read changes', () => {
    const libraryToasts = signal(0);

    show.mockImplementation(() => {
      libraryToasts();

      return toastRef;
    });
    fixture.componentRef.setInput('notification', { type: 'success', message: 'added', id: 'k' });
    fixture.detectChanges();

    libraryToasts.set(1);
    fixture.detectChanges();

    expect(show).toHaveBeenCalledTimes(1);
    expect(toastRef.updateMessage).not.toHaveBeenCalled();
  });

  it('emits sendDismiss when the toast closes so the store can drop the entry', () => {
    const notification = { type: 'success', message: 'added', id: 'cart:1' } as Notification;
    const dismissed: Notification[] = [];

    component.sendDismiss.subscribe(n => dismissed.push(n));

    fixture.componentRef.setInput('notification', notification);
    fixture.detectChanges();

    afterClosed.next({ id: 'cart:1' });

    expect(dismissed).toHaveLength(1);
    expect(dismissed[0].id).toBe('cart:1');
  });

  it('should have no accessibility violations', async () => {
    const results = await axe(fixture.nativeElement);

    expect(results).toHaveNoViolations();
  });
});

describe('SharedNotificationUiHotToastComponent with the hot-toast library', () => {
  const added: Notification = {
    type: 'success',
    message: 'cart.added',
    action: 'close',
    id: 'cart:1',
  };

  const bars = () => document.querySelectorAll<HTMLElement>('.hot-toast-bar-base');
  const closeButton = () => document.querySelector<HTMLButtonElement>('.hot-toast-close-btn');

  const setup = async (notification: Notification) => {
    TestBed.configureTestingModule({
      imports: [SharedNotificationUiHotToastComponent],
      providers: [
        provideZonelessChangeDetection(),
        provideTranslateService(),
        provideHotToastConfig({ usePopover: false }),
      ],
    });

    const translate = TestBed.inject(TranslateService);

    translate.setTranslation('ca', {
      common: { close: 'Tancar' },
      cart: { added: 'Producte afegit', updated: 'Quantitat actualitzada' },
    });
    translate.use('ca');

    const fixture = TestBed.createComponent(SharedNotificationUiHotToastComponent);

    fixture.componentRef.setInput('notification', notification);
    await fixture.whenStable();

    return fixture;
  };

  afterEach(() => {
    // The library appends its container to the body, out of the reach of the fixture.
    document.querySelectorAll('hot-toast-container').forEach(container => container.remove());
  });

  it('shows the message on a bar that carries the type as its variant', async () => {
    await setup(added);

    expect(bars()).toHaveLength(1);
    expect(bars()[0].getAttribute('data-status')).toBe('success');
    expect(bars()[0].textContent).toContain('Producte afegit');
  });

  it('names the close button in the language of the app', async () => {
    await setup(added);

    expect(closeButton()?.getAttribute('aria-label')).toBe('Tancar');
  });

  it('has no close button for a notification without an action', async () => {
    await setup({ type: 'info', message: 'cart.added', id: 'cart:1' });

    expect(bars()).toHaveLength(1);
    expect(closeButton()).toBeNull();
  });

  it('refreshes the message of a live toast in place', async () => {
    const fixture = await setup(added);

    fixture.componentRef.setInput('notification', { ...added, message: 'cart.updated' });
    await fixture.whenStable();

    expect(bars()).toHaveLength(1);
    expect(bars()[0].textContent).toContain('Quantitat actualitzada');
  });

  it('emits sendDismiss once when the user closes the toast', async () => {
    const fixture = await setup(added);
    const dismissed: Notification[] = [];

    fixture.componentInstance.sendDismiss.subscribe(notification => dismissed.push(notification));
    closeButton()?.click();
    await fixture.whenStable();

    // jsdom runs no animation, and the library closes a toast when its exit animation ends.
    const [toastElement] = bars();
    const { animation } = toastElement.style;

    toastElement.dispatchEvent(
      Object.assign(new Event('animationend'), { animationName: animation.split(' ')[0] })
    );
    await fixture.whenStable();

    expect(animation).toContain('hotToastExitAnimation');
    expect(dismissed.map(({ id }) => id)).toEqual(['cart:1']);
    expect(bars()).toHaveLength(0);
  });
});
