import { formatCents, parseCents, parsePercentage, roundCents, splitVat, vatOfBase } from './cents';

describe('parseCents', () => {
  it.each([
    ['12', 1200],
    ['12,4', 1240],
    ['12,40', 1240],
    ['12.40', 1240],
    ['12.4', 1240],
    ['0,05', 5],
    ['1.234', 123400],
    ['1.234,5', 123450],
    ['1234,56', 123456],
    ['1.234.567,89', 123456789],
    [' 39,90 € ', 3990],
    ['-39,90', -3990],
    ['−39,90', -3990],
    ['+39,90', 3990],
    // Neither is exact as a floating-point number of euros.
    ['1,15', 115],
    ['4,35', 435],
  ])('reads «%s» as %d cents', (text, cents) => {
    expect(parseCents(text)).toBe(cents);
  });

  it.each([
    '',
    '-',
    '€',
    'abc',
    '12a',
    '12/11/2025',
    '12-11-2025',
    '12.11.2025',
    '12,345',
    '1,234.56',
    '1.23,45',
    '12.34.567',
    '0.123',
    '12,',
    '--12',
    '1 2',
    '1e3',
    '99999999999999999',
  ])('rejects «%s»', text => {
    expect(parseCents(text)).toBeNull();
  });

  it('never gives −0', () => {
    expect(parseCents('-0,00')).toBe(0);
  });
});

describe('formatCents', () => {
  const plain = (cents: number) => formatCents(cents).replace('\u00a0', ' ');

  it('writes euros the Catalan way', () => {
    expect(plain(123456)).toBe('1.234,56 €');
    expect(plain(5)).toBe('0,05 €');
    expect(plain(0)).toBe('0,00 €');
  });

  it('writes a refund with the minus sign, not a hyphen', () => {
    expect(plain(-123456)).toBe('\u22121.234,56 €');
  });

  it('writes no sign for −0', () => {
    expect(plain(-0)).toBe('0,00 €');
  });

  it('writes what parseCents reads', () => {
    for (const cents of [0, 1, -1, 99, 100, 123456, -123456, 987654321]) {
      expect(parseCents(formatCents(cents))).toBe(cents);
    }
  });
});

describe('parsePercentage', () => {
  it.each([
    ['21', 2100],
    ['21 %', 2100],
    ['5,5', 550],
    ['5.25%', 525],
    ['0', 0],
    ['100', 10000],
  ])('reads «%s» as %d hundredths of a point', (text, rate) => {
    expect(parsePercentage(text)).toBe(rate);
  });

  it.each(['', '%', '-4', '4,125', '100,01', '210', 'IVA'])('rejects «%s»', text => {
    expect(parsePercentage(text)).toBeNull();
  });
});

describe('roundCents', () => {
  it('rounds a half away from zero on both sides', () => {
    expect(roundCents(2.5)).toBe(3);
    expect(roundCents(-2.5)).toBe(-3);
    expect(roundCents(2.49)).toBe(2);
    expect(roundCents(-2.49)).toBe(-2);
  });

  it('never gives −0', () => {
    expect(roundCents(-0.2)).toBe(0);
  });
});

describe('VAT', () => {
  it.each([
    [2500, 2100, 2066, 434],
    [6058, 2100, 5007, 1051],
    [1100, 1000, 1000, 100],
    [-2500, 2100, -2066, -434],
    [-6058, 2100, -5007, -1051],
    [1234, 0, 1234, 0],
    [-1234, 0, -1234, 0],
    [0, 2100, 0, 0],
  ])('splits %d at %d', (total, rate, baseCents, vatCents) => {
    expect(splitVat(total, rate)).toEqual({ baseCents, vatCents });
  });

  it('always adds up to the amount, and a refund mirrors the purchase', () => {
    for (const rate of [0, 400, 1000, 2100]) {
      for (let cents = 0; cents <= 20_000; cents++) {
        const bought = splitVat(cents, rate);
        const refunded = splitVat(-cents || 0, rate);

        if (
          bought.baseCents + bought.vatCents !== cents ||
          refunded.baseCents + bought.baseCents !== 0 ||
          refunded.vatCents + bought.vatCents !== 0
        ) {
          expect.fail(`${cents} at ${rate}: ${JSON.stringify({ bought, refunded })}`);
        }
      }
    }
  });

  it('gives the VAT of a base, rounded to the cent', () => {
    expect(vatOfBase(2066, 2100)).toBe(434);
    expect(vatOfBase(-2066, 2100)).toBe(-434);
    expect(vatOfBase(50, 2100)).toBe(11);
    expect(vatOfBase(-50, 2100)).toBe(-11);
    expect(vatOfBase(-1000, 0)).toBe(0);
  });
});
