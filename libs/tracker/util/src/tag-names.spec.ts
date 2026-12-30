import { cleanTagName, tagNameKey } from './tag-names';

describe('cleanTagName', () => {
  it.each([
    ['  Menjar ', 'menjar'],
    ['menjar   fora', 'menjar fora'],
    ['menjar,roba', 'menjar roba'],
    ['menjar|roba', 'menjar roba'],
    ['Òptica', 'òptica'],
    ['O\u0300ptica', 'òptica'],
    [' ,| ', ''],
    ['', ''],
  ])('keeps «%s» as «%s»', (text, name) => {
    expect(cleanTagName(text)).toBe(name);
  });

  it('cuts a name of more than 30 characters, and leaves no space at its end', () => {
    expect(cleanTagName('a'.repeat(31))).toBe('a'.repeat(30));
    expect(cleanTagName(`${'a'.repeat(29)} bcd`)).toBe('a'.repeat(29));
  });

  it('does not cut a character in two', () => {
    expect(cleanTagName(`${'a'.repeat(29)}🍞🍞`)).toBe(`${'a'.repeat(29)}🍞`);
  });
});

describe('tagNameKey', () => {
  it.each([
    ['Òptica', 'òptica'],
    ['òptica', 'optica'],
    ['O\u0300ptica', 'òptica'],
    ['Llum', 'llum '],
    ['Perruqueria i barça', 'perruqueria i barca'],
  ])('takes «%s» and «%s» for the same tag', (one, other) => {
    expect(tagNameKey(one)).toBe(tagNameKey(other));
  });

  it('tells two names apart by a letter', () => {
    expect(tagNameKey('roba')).not.toBe(tagNameKey('rosa'));
  });
});
