import { capitalize } from './capitalize';

describe('capitalize', () => {
  it.each([
    ['dilluns', 'Dilluns'],
    ['desembre de 2026', 'Desembre de 2026'],
    ['àpats', 'Àpats'],
    ['factura de la ONG', 'Factura de la ONG'],
    ['Dilluns', 'Dilluns'],
    ['21 de gener', '21 de gener'],
    ['', ''],
  ])('«%s» gives «%s»', (text, expected) => {
    expect(capitalize(text, 'ca')).toBe(expected);
  });

  it('follows the letters of the language', () => {
    expect(capitalize('istanbul', 'tr')).toBe('İstanbul');
  });
});
