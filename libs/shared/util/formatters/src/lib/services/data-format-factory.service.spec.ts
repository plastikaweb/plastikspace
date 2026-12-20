import { DatePipe, PercentPipe, TitleCasePipe } from '@angular/common';
import { LOCALE_ID, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Timestamp } from '@angular/fire/firestore';

import { DataFormatFactoryService } from './data-format-factory.service';
import { objectMocked } from './formatting.mock';
import { SharedUtilFormattersService } from './shared-util-formatters.service';

describe('DataFormatFactoryService', () => {
  let service: DataFormatFactoryService<typeof objectMocked>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        DataFormatFactoryService,
        SharedUtilFormattersService,
        TitleCasePipe,
        DatePipe,
        PercentPipe,
        {
          LOCALE_ID,
          useValue: 'en-US',
        },
      ],
    });
    service = TestBed.inject(DataFormatFactoryService<typeof objectMocked>);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should return a value with no custom formatting and sanitization', () => {
    const result = service.getFormattedValue(objectMocked, {
      key: 'a',
      title: 'Title',
      pathToKey: 'noFormatting.child.value',
      formatting: {
        type: 'TEXT',
      },
    });

    expect(result).toEqual({ changingThisBreaksApplicationSecurity: '12' });
  });

  it('should return a value with text formatting', () => {
    const result = service.getFormattedValue(objectMocked, {
      key: 'a',
      title: 'Title',
      pathToKey: 'text.child.value',
      formatting: { type: 'TEXT' },
    });

    expect(result).toEqual({ changingThisBreaksApplicationSecurity: 'value' });
  });

  it('should return a value with link formatting', () => {
    const result = service.getFormattedValue(objectMocked, {
      key: 'a',
      title: 'Title',
      pathToKey: 'link',
      formatting: { type: 'LINK' },
    });

    expect(result).toBe('www.example.com');
  });

  it('should return a value with date formatting', () => {
    const result = service.getFormattedValue(objectMocked, {
      key: 'a',
      title: 'Title',
      pathToKey: 'time',
      formatting: { type: 'DATE', extras: () => ({ locale: 'en-US' }) },
    });

    expect(result).toBe('9/1/21');
  });

  it('should return a value with datetime formatting', () => {
    const result = service.getFormattedValue(objectMocked, {
      key: 'a',
      title: 'Title',
      pathToKey: 'time',
      formatting: { type: 'DATE_TIME', extras: () => ({ locale: 'en-US', timezone: '+0200' }) },
    });

    expect(result).toBe('9/1/21, 04:10:06');
  });

  it('should return a value with percentage formatting', () => {
    const result = service.getFormattedValue(objectMocked, {
      key: 'a',
      title: 'Title',
      pathToKey: 'percentage',
      formatting: { type: 'PERCENTAGE' },
    });

    expect(result).toBe('80.00%');
  });

  it('should return a value with booleanWithControl formatting', () => {
    const result = service.getFormattedValue(objectMocked, {
      key: 'a',
      title: 'Title',
      pathToKey: 'truthy',
      formatting: { type: 'BOOLEAN_WITH_CONTROL' },
    });

    expect(result).toBeTruthy();
  });

  describe('currency formatting', () => {
    it('should return a value with default currency formatting', () => {
      const result = service.getFormattedValue(objectMocked, {
        key: 'a',
        title: 'Title',
        pathToKey: 'price',
        formatting: {
          type: 'CURRENCY',
        },
      });

      expect(result).toBe('€3.08');
    });

    it('should return a value with custom digits info currency formatting', () => {
      const result = service.getFormattedValue(objectMocked, {
        key: 'a',
        title: 'Title',
        pathToKey: 'price',
        formatting: {
          type: 'CURRENCY',
          extras: () => ({ currency: '$', numberDigitsInfo: '1.2-2' }),
        },
      });

      expect(result).toBe('$3.08');
    });
  });

  it('should return a value with number formatting', () => {
    let result = service.getFormattedValue(objectMocked, {
      key: 'a',
      title: 'Title',
      pathToKey: 'price',
      formatting: { type: 'NUMBER' },
    });

    expect(result).toBe('3.08');

    result = service.getFormattedValue(objectMocked, {
      key: 'a',
      title: 'Title',
      pathToKey: 'price',
      formatting: { type: 'NUMBER', extras: () => ({ numberDigitsInfo: '1.0-0' }) },
    });
    expect(result).toBe('3');
  });

  it('should return a value with percentage formatting', () => {
    const result = service.getFormattedValue(objectMocked, {
      key: 'a',
      title: 'Title',
      pathToKey: 'percentage',
      formatting: { type: 'PERCENTAGE' },
    });

    expect(result).toBe('80.00%');
  });

  it('should return a value with titleCase formatting', () => {
    const result = service.getFormattedValue(objectMocked, {
      key: 'a',
      title: 'Title',
      pathToKey: 'text.child.value',
      formatting: {
        type: 'TITLE_CASE',
      },
    });

    expect(result).toBe(`Value`);
  });

  describe('custom formatter', () => {
    it('should return a value with no formatting if no execute method is present', () => {
      const result = service.getFormattedValue(objectMocked, {
        key: 'a',
        title: 'Title',
        pathToKey: 'custom',
        formatting: {
          type: 'CUSTOM',
        },
      });

      expect(result).toBe(`---`);
    });

    it('should return a value with formatting if execute method is present', () => {
      const result = service.getFormattedValue(objectMocked, {
        key: 'a',
        title: 'Title',
        pathToKey: 'name',
        formatting: {
          type: 'CUSTOM',
          execute: title => `This is the ${title}`,
        },
      });

      expect(result).toBe(`This is the TITLE`);
    });
  });

  describe('property path resolution', () => {
    const resolve = (pathToKey: string) =>
      service.getFormattedValue(objectMocked, {
        key: 'a',
        title: 'Title',
        pathToKey,
        formatting: { type: 'TEXT' },
      });
    const trusted = (value: string) => ({ changingThisBreaksApplicationSecurity: value });

    it('should read a key with no dot', () => {
      expect(resolve('name')).toEqual(trusted('TITLE'));
    });

    it('should return an empty string for a missing key', () => {
      expect(resolve('nonExistentKey')).toEqual(trusted(''));
    });

    it('should resolve a nested path again from the cache', () => {
      expect(resolve('text.child.value')).toEqual(trusted('value'));
      expect(resolve('text.child.value')).toEqual(trusted('value'));
    });

    it('should return an empty string when a segment of a path is missing', () => {
      expect(resolve('nonExistent.nested.field')).toEqual(trusted(''));
    });

    it('should read the empty string left by a missing segment, as before', () => {
      expect(resolve('nonExistent.length')).toEqual(trusted('0'));
    });
  });

  describe('other formatting types', () => {
    it('should format a Firebase timestamp', () => {
      const row = {
        ...objectMocked,
        stamp: Timestamp.fromDate(new Date('2023-01-01T12:00:00Z')),
      };

      const result = service.getFormattedValue(row, {
        key: 'a',
        title: 'Title',
        pathToKey: 'stamp',
        formatting: {
          type: 'FIREBASE_TIMESTAMP',
          extras: () => ({ locale: 'en-US', timezone: 'UTC' }),
        },
      });

      expect(result).toBe('1/1/23');
    });

    it('should format a quantity with its prefix and suffix', () => {
      const result = service.getFormattedValue(objectMocked, {
        key: 'a',
        title: 'Title',
        pathToKey: 'price',
        formatting: { type: 'QUANTITY', extras: () => ({ prefix: 'Qty: ', suffix: ' pcs' }) },
      });

      expect(result).toBe('Qty: 3.08 pcs');
    });

    it('should format a boolean as its default icon', () => {
      const result = service.getFormattedValue(objectMocked, {
        key: 'a',
        title: 'Title',
        pathToKey: 'truthy',
        formatting: { type: 'BOOLEAN_WITH_ICON' },
      });

      expect(result).toEqual({
        changingThisBreaksApplicationSecurity: '<span class="material-icons">check</span>',
      });
    });

    it('should escape the value of an input cell', () => {
      const result = service.getFormattedValue(objectMocked, {
        key: 'a',
        title: 'Title',
        pathToKey: 'link',
        formatting: { type: 'INPUT' },
      });

      expect(result).toEqual({ changingThisBreaksApplicationSecurity: 'www.example.com' });
    });
  });
});
