import {
  allAreFalsy,
  areObjectEntriesEqual,
  collectionToArray,
  compareText,
  deepClone,
  escapeHtml,
  getQueryParams,
  isEmpty,
  isNil,
  isObject,
  isString,
  removeNullProperties,
  setEmptyStringPropertiesToNull,
  transformStringToBooleanProperties,
  transformToString,
} from './util-objects';

describe('Object Util', () => {
  describe('isEmpty method', () => {
    it('should return true if object is empty', () => {
      expect(isEmpty({})).toBeTruthy();
    });

    it('should return false if object is not empty', () => {
      expect(isEmpty({ a: 1 })).toBeFalsy();
    });

    it('should return true if array is empty', () => {
      expect(isEmpty([])).toBeTruthy();
    });

    it('should return false if array is not empty', () => {
      expect(isEmpty([1, 2])).toBeFalsy();
    });

    it('should return true if parameter is null or undefined', () => {
      expect(isEmpty(null)).toBeTruthy();
      expect(isEmpty(undefined)).toBeTruthy();
    });

    it('should check the own keys of an object without a prototype', () => {
      const bare = Object.create(null);

      expect(isEmpty(bare)).toBeTruthy();

      bare.key = 1;

      expect(isEmpty(bare)).toBeFalsy();
    });

    it('should return false for class instances, even without own keys', () => {
      class Empty {}

      expect(isEmpty(new Date())).toBeFalsy();
      expect(isEmpty(new Map())).toBeFalsy();
      expect(isEmpty(new Empty())).toBeFalsy();
    });

    it('should return false for primitives and functions', () => {
      expect(isEmpty('')).toBeFalsy();
      expect(isEmpty(0)).toBeFalsy();
      expect(isEmpty(false)).toBeFalsy();
      expect(isEmpty(() => null)).toBeFalsy();
    });
  });

  describe('isString method', () => {
    it('should return true if parameter is a string', () => {
      expect(isString('')).toBeTruthy();
    });

    it('should return false if parameter is not a string', () => {
      expect(isString({})).toBeFalsy();
      expect(isString(2)).toBeFalsy();
      expect(isString(null)).toBeFalsy();
      expect(isString(true)).toBeFalsy();
    });
  });

  describe('compareText method', () => {
    it('should put the lower text first, whichever side it is on', () => {
      expect(compareText('2026-12-30', '2026-12-31')).toBe(-1);
      expect(compareText('2026-12-31', '2026-12-30')).toBe(1);
    });

    it('should return 0 for equal texts, so that the next field decides', () => {
      expect(compareText('abc', 'abc')).toBe(0);
    });

    it('should compare by characters and not by the rules of a language', () => {
      expect(['à', 'a', 'z', 'Z'].sort(compareText)).toEqual(['Z', 'a', 'z', 'à']);
    });
  });

  describe('isObject method', () => {
    it('should return true if parameter is an object', () => {
      expect(isObject({})).toBeTruthy();
    });

    it('should return false if parameter is not an object', () => {
      expect(isObject('')).toBeFalsy();
      expect(isObject([])).toBeFalsy();
      expect(isObject(2)).toBeFalsy();
      expect(isObject(null)).toBeFalsy();
      expect(isObject(true)).toBeFalsy();
    });
  });

  describe('isNil method', () => {
    it('should return true if parameter is null or undefined', () => {
      expect(isNil(undefined)).toBeTruthy();
      expect(isNil(null)).toBeTruthy();
    });

    it('should return false if parameter is not null or undefined', () => {
      expect(isNil('')).toBeFalsy();
      expect(isNil([])).toBeFalsy();
      expect(isNil(0)).toBeFalsy();
      expect(isNil(2)).toBeFalsy();
      expect(isNil({})).toBeFalsy();
      expect(isNil(true)).toBeFalsy();
      expect(isNil(false)).toBeFalsy();
    });
  });

  describe('getQueryParams method', () => {
    const defaultParams = { test: 'test' };

    it('should return an object from a url query string', () => {
      const result = getQueryParams('https://example.com?example=something&data=13');

      expect(result).toEqual({ example: 'something', data: '13' });
    });

    it('should return an object from a url query string with default parameters', () => {
      const result = getQueryParams('https://example.com?example=something&data=13', defaultParams);

      expect(result).toEqual({ example: 'something', data: '13', test: 'test' });
    });

    it('should return an object from a name/value pairs', () => {
      const result = getQueryParams({ example: 'something', data: '13' });

      expect(result).toEqual({ example: 'something', data: '13' });
    });

    it('should return an object from a name/value pairs with default parameters', () => {
      const result = getQueryParams({ example: 'something', data: '13' }, defaultParams);

      expect(result).toEqual({ example: 'something', data: '13', test: 'test' });
    });

    it('should return an empty object if no url query string is passed as a parameter', () => {
      const result = getQueryParams({});

      expect(result).toEqual({});
    });

    it('should raise an error if no valid parameters are passed', () => {
      expect.assertions(1);

      try {
        getQueryParams(false as unknown as string, {});
      } catch (error) {
        expect(error).toBeInstanceOf(Error);
      }
    });
  });

  describe('removeNullProperties method', () => {
    it('should return an object without properties with no values equal to null ', () => {
      const result = removeNullProperties({
        param1: null,
        param2: '',
        param3: true,
        param4: false,
        param6: 'test',
      });

      expect(result).toEqual({ param2: '', param3: true, param4: false, param6: 'test' });
    });
  });

  describe('setEmptyStringPropertiesToNull method', () => {
    it('should return an object with properties with an empty string value replaced with null', () => {
      const result = setEmptyStringPropertiesToNull({
        param1: null,
        param2: '',
        param3: true,
        param4: false,
        param6: 'test',
      });

      expect(result).toEqual({
        param1: null,
        param2: null,
        param3: true,
        param4: false,
        param6: 'test',
      });
    });
  });

  describe('areObjectEntriesEqual method', () => {
    it('compare the entries of two objects returning a boolean value', () => {
      const result = areObjectEntriesEqual({ key: 'test' }, { key: 'test' });

      expect(result).toEqual(true);
    });

    it('should return true for same object reference', () => {
      const obj = { a: 1 };

      expect(areObjectEntriesEqual(obj, obj)).toBe(true);
    });

    it('should return true for objects with same entries in different order', () => {
      expect(areObjectEntriesEqual({ a: 1, b: 2 }, { b: 2, a: 1 })).toBe(true);
    });

    it('should return false for objects with different entry values', () => {
      expect(areObjectEntriesEqual({ a: 1 }, { a: 2 })).toBe(false);
    });

    it('should return false for objects with different number of entries', () => {
      expect(areObjectEntriesEqual({ a: 1 }, { a: 1, b: 2 })).toBe(false);
    });

    it('should return false for objects with different keys', () => {
      expect(areObjectEntriesEqual({ a: 1 }, { b: 1 })).toBe(false);
    });

    it('should return false if one is null', () => {
      expect(areObjectEntriesEqual({ a: 1 }, null as unknown as object)).toBe(false);
    });

    it('should return true if both are null', () => {
      expect(areObjectEntriesEqual(null as unknown as object, null as unknown as object)).toBe(
        true
      );
    });

    it('should handle different types that stringify the same but are not equal', () => {
      // My new implementation uses === so this should be false
      expect(areObjectEntriesEqual({ a: 1 }, { a: '1' })).toBe(false);
    });

    it('should return false when the first object has extra entries', () => {
      expect(areObjectEntriesEqual({ a: 1, b: 2 }, { a: 1 })).toBe(false);
    });

    it('should ignore inherited enumerable properties (own keys only)', () => {
      const proto = { inherited: 'value' };
      const withInherited = Object.create(proto) as Record<string, unknown>;

      withInherited['a'] = 1;
      // `for...in` walks inherited keys too; the `hasOwnProperty` guard must skip `inherited`
      // so the comparison matches `Object.keys()` (own-enumerable) semantics.
      expect(areObjectEntriesEqual(withInherited, { a: 1 })).toBe(true);
    });

    it('should return false if key exists only as inherited property on second object', () => {
      const proto = { key: 1 };
      const currWithInheritedOnly = Object.create(proto);

      // An own key of its own, so both objects have one own key and the key count cannot tell
      // them apart.
      currWithInheritedOnly.other = 2;

      expect(areObjectEntriesEqual({ key: 1 }, currWithInheritedOnly)).toBe(false);
    });

    it('should return false for different keys that both hold undefined', () => {
      expect(areObjectEntriesEqual({ first: undefined }, { second: undefined })).toBe(false);
    });
  });

  describe('transformStringToBooleanProperties method', () => {
    it('should return an object with properties with "true" or "false" string values replaced with corresponding boolean values', () => {
      const result = transformStringToBooleanProperties({
        param1: 'false',
        param2: 'true',
        param3: true,
        param4: false,
        param6: 'test',
      });

      expect(result).toEqual({
        param1: false,
        param2: true,
        param3: true,
        param4: false,
        param6: 'test',
      });
    });
  });

  describe('allAreFalsy method', () => {
    it('should return false if any element in passed array is truthy', () => {
      const result = allAreFalsy([false, false, true]);

      expect(result).toBeFalsy();
    });

    it('should return true if all elements in passed array are falsy', () => {
      const result = allAreFalsy([false, false, false]);

      expect(result).toBeTruthy();
    });
  });

  describe('transformToString method', () => {
    it('should return a value if we set an object as input', () => {
      const result = transformToString({});

      expect(result).toBe('{}');
    });

    it('should return a value if we set an array as input', () => {
      const result = transformToString([]);

      expect(result).toBe('[]');
    });

    it('should return a value if we set a string as input', () => {
      const result = transformToString('test');

      expect(result).toBe('test');
    });

    it('should return a value if we set a number as input', () => {
      const result = transformToString(4);

      expect(result).toBe('4');
    });

    it('should return a value if we set a boolean as input', () => {
      const result = transformToString(true);

      expect(result).toBe('true');
    });

    it('should return an empty string if we set a function as input', () => {
      const result = transformToString(() => {});

      expect(result).toBe('');
    });
  });

  it('collectionToArray method', () => {
    const collection = {
      1: {
        id: 1,
      },
      2: {
        id: 2,
      },
      3: {
        id: 3,
      },
    };
    const result = collectionToArray(collection);

    expect(result).toEqual([
      {
        id: 1,
      },
      {
        id: 2,
      },
      {
        id: 3,
      },
    ]);
  });

  describe('escapeHtml method', () => {
    it('should escape HTML special characters', () => {
      const input = '& < > " \' / ` =';
      const expected = '&amp; &lt; &gt; &quot; &#39; &#x2F; &#x60; &#x3D;';

      expect(escapeHtml(input)).toBe(expected);
    });

    it('should return same string if no special characters', () => {
      const input = 'Hello World 123';

      expect(escapeHtml(input)).toBe(input);
    });
  });

  describe('deepClone method', () => {
    it('should return primitive values as-is', () => {
      expect(deepClone(1)).toBe(1);
      expect(deepClone('test')).toBe('test');
      expect(deepClone(true)).toBe(true);
      expect(deepClone(null)).toBe(null);
      expect(deepClone(undefined)).toBe(undefined);
    });

    it('should clone arrays into a new, independent structure', () => {
      const arr = [1, 2, [3, 4]];
      const cloned = deepClone(arr);

      expect(cloned).toEqual(arr);
      expect(cloned).not.toBe(arr);
      expect(cloned[2]).not.toBe(arr[2]);
    });

    it('should clone objects into a new, independent structure', () => {
      const obj = { a: 1, b: { c: 2 } };
      const cloned = deepClone(obj);

      expect(cloned).toEqual(obj);
      expect(cloned).not.toBe(obj);
      expect(cloned.b).not.toBe(obj.b);
    });

    it('should clone Date objects', () => {
      const date = new Date();
      const cloned = deepClone(date);

      expect(cloned).toEqual(date);
      expect(cloned).not.toBe(date);
      expect(cloned instanceof Date).toBe(true);
    });

    it('should clone RegExp objects', () => {
      const regexp = /abc/g;
      const cloned = deepClone(regexp);

      expect(cloned).toEqual(regexp);
      expect(cloned).not.toBe(regexp);
      expect(cloned instanceof RegExp).toBe(true);
    });

    it('should copy only own-enumerable keys, not inherited ones', () => {
      const proto = { inherited: 'nope' };
      const source = Object.create(proto) as Record<string, unknown>;

      source['own'] = 'yes';
      const cloned = deepClone(source);

      expect(cloned).toEqual({ own: 'yes' });
      expect(Object.prototype.hasOwnProperty.call(cloned, 'inherited')).toBe(false);
    });
  });
});
