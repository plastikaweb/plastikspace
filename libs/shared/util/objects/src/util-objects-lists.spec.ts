import { areObjectEntriesEqual } from './util-objects';

describe('areObjectEntriesEqual with two lists', () => {
  it.each([
    { one: [], other: [], isSame: true },
    { one: ['a', 'b'], other: ['a', 'b'], isSame: true },
    { one: ['a', 'b'], other: ['b', 'a'], isSame: false },
    { one: ['a'], other: ['a', 'b'], isSame: false },
    { one: ['a', 'b'], other: ['a'], isSame: false },
  ])('should compare them in order: $one and $other', ({ one, other, isSame }) => {
    expect(areObjectEntriesEqual(one, other)).toBe(isSame);
  });
});
