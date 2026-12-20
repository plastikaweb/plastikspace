import { DatePipe, PercentPipe, TitleCasePipe } from '@angular/common';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Timestamp } from '@angular/fire/firestore';
import { DomSanitizer } from '@angular/platform-browser';
import { BaseEntity } from '@plastik/core/entities';

import { PropertyComponentFormattingConf, PropertyFormattingConf } from '../formatting';
import { SharedUtilFormattersService } from './shared-util-formatters.service';

describe('SharedUtilFormattersService', () => {
  let service: SharedUtilFormattersService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        SharedUtilFormattersService,
        TitleCasePipe,
        DatePipe,
        PercentPipe,
        {
          provide: DomSanitizer,
          useValue: {
            bypassSecurityTrustHtml: (val: string) => val,
          },
        },
      ],
    });
    service = TestBed.inject(SharedUtilFormattersService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('XSS prevention', () => {
    it('defaultFormatter should escape HTML in user-controlled values', () => {
      const maliciousInput = '<img src=x onerror=alert(1)>';
      const result = service.defaultFormatter(maliciousInput) as string;

      expect(result).toBe('&lt;img src&#x3D;x onerror&#x3D;alert(1)&gt;');
    });

    it('defaultFormatter should leave plain text visually unchanged', () => {
      const result = service.defaultFormatter('Pomes Golden 1kg') as string;

      expect(result).toBe('Pomes Golden 1kg');
    });

    it('booleanWithIconFormatter should escape custom icon names', () => {
      const maliciousIcon = '"><img src=x onerror=alert(1)>';
      const result = service.booleanWithIconFormatter(true, () => ({
        iconTrue: maliciousIcon,
        iconFalse: 'close',
      })) as string;

      expect(result).not.toContain(maliciousIcon);
      expect(result).toContain('&quot;&gt;&lt;img src&#x3D;x onerror&#x3D;alert(1)&gt;');
    });

    it('booleanWithIconFormatter should keep legit material icon names intact', () => {
      const result = service.booleanWithIconFormatter(false, () => ({
        iconTrue: 'check',
        iconFalse: 'close',
      })) as string;

      expect(result).toBe('<span class="material-icons">close</span>');
    });
  });

  describe('formatter options', () => {
    const utc = () => ({ locale: 'en-US', timezone: 'UTC' });
    const enUs = () => ({ locale: 'en-US' });
    const date = '2021-09-01T02:10:06Z';

    it('should format a date and a date with time', () => {
      expect(service.dateFormatter(date, utc)).toBe('9/1/21');
      expect(service.dateTimeFormatter(date, utc)).toBe('9/1/21, 02:10:06');
    });

    it('should format a Firebase timestamp, or show a dash without one', () => {
      const stamp = Timestamp.fromDate(new Date(date));

      expect(service.firebaseTimestampFormatter(stamp, utc)).toBe('9/1/21');
      expect(service.firebaseTimestampFormatter(null as unknown as Timestamp)).toBe('-');
    });

    it('should format percentages, currencies and numbers', () => {
      expect(service.percentageFormatter(80, enUs)).toBe('80.00%');
      expect(service.currencyFormatter(3.08, enUs)).toBe('€3.08');
      expect(service.numberFormatter(1234.56, enUs)).toBe('1,234.56');
    });

    it('should wrap a quantity in its prefix and suffix', () => {
      const result = service.quantityFormatter(10, { id: 'row', name: 'Row' }, () => ({
        prefix: '[',
        suffix: ' kg]',
        locale: 'en-US',
      }));

      expect(result).toBe('[10.00 kg]');
    });

    it('should title case a value', () => {
      expect(service.titleCaseFormatter('hello world')).toBe('Hello World');
    });
  });

  describe('execute based formatters', () => {
    const row: BaseEntity = { id: 'row', name: 'Row' };

    it('customFormatter should call execute, or return the value without it', () => {
      const conf: PropertyFormattingConf<BaseEntity> = {
        type: 'TEXT',
        execute: value => `pre-${value}`,
      };

      expect(service.customFormatter('value', conf, row)).toBe('pre-value');
      expect(service.customFormatter('value', { type: 'TEXT' }, row)).toBe('value');
    });

    it('componentFormatter should call execute, or return the value without it', () => {
      const conf: PropertyComponentFormattingConf<BaseEntity, unknown> = {
        type: 'COMPONENT',
        execute: () => ({ component: Object }),
      };
      // The type requires `execute`; the formatter still guards against its absence.
      const bare = { type: 'COMPONENT' } as PropertyComponentFormattingConf<BaseEntity, unknown>;

      expect(service.componentFormatter('value', conf, row)).toEqual({ component: Object });
      expect(service.componentFormatter('value', bare, row)).toBe('value');
    });
  });
});
