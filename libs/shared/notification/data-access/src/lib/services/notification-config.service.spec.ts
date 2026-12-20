import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NOTIFICATION_TYPES_CONFIG } from '@plastik/shared/notification/entities';

import { NotificationConfigService } from './notification-config.service';

describe('NotificationConfigService', () => {
  let service: NotificationConfigService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        NotificationConfigService,
        {
          provide: NOTIFICATION_TYPES_CONFIG,
          useValue: {
            ['error']: {
              type: 'error',
              icon: 'error',
              action: 'close',
              duration: 5000,
            },
            ['warning']: {
              type: 'warning',
              icon: 'warning',
              duration: 5000,
            },
          },
        },
      ],
    });
    service = TestBed.inject(NotificationConfigService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
  it('should return a custom formatted Notification configuration with provided Notification', () => {
    const instance = service.getInstance({ type: 'warning', message: 'Ok' });

    expect(instance).toEqual({
      type: 'warning',
      icon: 'warning',
      message: 'Ok',
      duration: 5000,
    });
  });
});
