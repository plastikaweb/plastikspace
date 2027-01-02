import { normalizeText } from './normalize-text';

describe('normalizeText', () => {
  it.each([
    ['Òptica', 'optica'],
    ['CAFÈ', 'cafe'],
    ['Plaça', 'placa'],
    ['abc 123', 'abc 123'],
    ['', ''],
  ])('should write «%s» as «%s»', (text, expected) => {
    expect(normalizeText(text)).toBe(expected);
  });

  it('should put in lower case the letters that one capital turns into', () => {
    expect(normalizeText('Я')).toBe('ya');
  });

  it('should keep the spaces and the punctuation', () => {
    expect(normalizeText('  El Clot,  Associació ')).toBe('  el clot,  associacio ');
  });
});
