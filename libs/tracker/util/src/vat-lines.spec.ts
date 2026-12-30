import { breakDownVat, TrackerVatBreakdown } from './vat-lines';

/**
 * The amount a breakdown accounts for.
 * @param {TrackerVatBreakdown} breakdown The breakdown.
 * @returns {number} Its lines plus what remains, less the excess.
 */
function accountedCents({ lines, remainingCents, excessCents }: TrackerVatBreakdown): number {
  const sum = lines.reduce((cents, line) => cents + (line ? line.baseCents + line.vatCents : 0), 0);

  return sum + remainingCents - excessCents;
}

describe('breakDownVat', () => {
  it('works out a single rate from the amount', () => {
    expect(breakDownVat(6058, [{ rate: 2100, baseCents: null }])).toEqual({
      lines: [{ rate: 2100, baseCents: 5007, vatCents: 1051 }],
      remainingCents: 0,
      excessCents: 0,
    });
  });

  it('gives what is left to the rate with no base', () => {
    const { lines } = breakDownVat(4875, [
      { rate: 400, baseCents: 1850 },
      { rate: 1000, baseCents: 2010 },
      { rate: 2100, baseCents: null },
    ]);

    expect(lines).toEqual([
      { rate: 400, baseCents: 1850, vatCents: 74 },
      { rate: 1000, baseCents: 2010, vatCents: 201 },
      { rate: 2100, baseCents: 612, vatCents: 128 },
    ]);
  });

  it('leaves the other rates with no base empty', () => {
    const { lines } = breakDownVat(2500, [
      { rate: 1000, baseCents: null },
      { rate: 2100, baseCents: null },
    ]);

    expect(lines).toEqual([null, { rate: 2100, baseCents: 2066, vatCents: 434 }]);
  });

  it('leaves a rate with no base empty when nothing is left for it', () => {
    const breakdown = breakDownVat(1210, [
      { rate: 2100, baseCents: 1000 },
      { rate: 1000, baseCents: null },
    ]);

    expect(breakdown).toEqual({
      lines: [{ rate: 2100, baseCents: 1000, vatCents: 210 }, null],
      remainingCents: 0,
      excessCents: 0,
    });
  });

  it('tells what is not broken down from 0 %', () => {
    expect(breakDownVat(2500, [])).toEqual({ lines: [], remainingCents: 2500, excessCents: 0 });
    expect(breakDownVat(2500, [{ rate: 0, baseCents: null }])).toEqual({
      lines: [{ rate: 0, baseCents: 2500, vatCents: 0 }],
      remainingCents: 0,
      excessCents: 0,
    });
    expect(breakDownVat(2500, [{ rate: 2100, baseCents: 1000 }]).remainingCents).toBe(1290);
  });

  it('says how far the lines go past the amount', () => {
    const breakdown = breakDownVat(1000, [
      { rate: 2100, baseCents: 1000 },
      { rate: 1000, baseCents: null },
    ]);

    expect(breakdown.lines).toEqual([{ rate: 2100, baseCents: 1000, vatCents: 210 }, null]);
    expect(breakdown.excessCents).toBe(210);
    expect(breakdown.remainingCents).toBe(0);
  });

  it('gives the cents of rounding to the last VAT that is not 0 %', () => {
    const breakdown = breakDownVat(1611, [
      { rate: 2100, baseCents: 1000 },
      { rate: 0, baseCents: 400 },
    ]);

    expect(breakdown.lines).toEqual([
      { rate: 2100, baseCents: 1000, vatCents: 211 },
      { rate: 0, baseCents: 400, vatCents: 0 },
    ]);
    expect(breakdown.remainingCents).toBe(0);
    expect(breakDownVat(401, [{ rate: 0, baseCents: 400 }]).remainingCents).toBe(1);
  });

  it('takes up to a cent per line as rounding, and no more', () => {
    const entries = [
      { rate: 2100, baseCents: 1000 },
      { rate: 1000, baseCents: 500 },
    ];
    const vatCents = (amount: number) =>
      breakDownVat(amount, entries).lines.map(line => line?.vatCents);

    expect(vatCents(1762)).toEqual([210, 52]);
    expect(vatCents(1758)).toEqual([210, 48]);
    expect(vatCents(1763)).toEqual([210, 50]);
    expect(breakDownVat(1763, entries).remainingCents).toBe(3);
    expect(breakDownVat(1757, entries).excessCents).toBe(3);
  });

  it('does not take a cent too many as rounding while a rate has no base', () => {
    const breakdown = breakDownVat(1209, [
      { rate: 0, baseCents: null },
      { rate: 2100, baseCents: 1000 },
    ]);

    expect(breakdown).toEqual({
      lines: [null, { rate: 2100, baseCents: 1000, vatCents: 210 }],
      remainingCents: 0,
      excessCents: 1,
    });
  });

  it('does not round a VAT below zero', () => {
    expect(breakDownVat(39, [{ rate: 100, baseCents: 40 }])).toEqual({
      lines: [{ rate: 100, baseCents: 40, vatCents: 0 }],
      remainingCents: 0,
      excessCents: 1,
    });
  });

  it('gives a refund the lines of its purchase, in negative, and never −0', () => {
    const entries = [
      { rate: 0, baseCents: 500 },
      { rate: 2100, baseCents: null },
    ];

    expect(breakDownVat(-3000, entries)).toEqual({
      lines: [
        { rate: 0, baseCents: -500, vatCents: 0 },
        { rate: 2100, baseCents: -2066, vatCents: -434 },
      ],
      remainingCents: 0,
      excessCents: 0,
    });
    expect(breakDownVat(-3000, [{ rate: 2100, baseCents: -1000 }]).remainingCents).toBe(-1790);
    expect(breakDownVat(-1000, [{ rate: 2100, baseCents: 1000 }]).excessCents).toBe(-210);
  });

  it('works nothing out with no amount', () => {
    const nothing = { lines: [null], remainingCents: 0, excessCents: 0 };

    expect(breakDownVat(null, [{ rate: 2100, baseCents: 1000 }])).toEqual(nothing);
    expect(breakDownVat(0, [{ rate: 2100, baseCents: null }])).toEqual(nothing);
  });

  it('always accounts for the whole amount', () => {
    const amounts = [-9999, -4875, -100, -1, 1, 2, 99, 1000, 4875, 9999];
    const bases = [null, 0, 1, 37, 500, 612, 1850, 2010, 9000];
    const ratePairs = [
      [2100, 1000],
      [400, 0],
      [0, 0],
      [525, 2100],
    ];
    const entryPairs = ratePairs.flatMap(([firstRate, secondRate]) =>
      bases.flatMap(first =>
        bases.map(second => [
          { rate: firstRate, baseCents: first },
          { rate: secondRate, baseCents: second },
        ])
      )
    );
    const wrong = amounts.flatMap(amount =>
      entryPairs.filter(entries => accountedCents(breakDownVat(amount, entries)) !== amount)
    );

    expect(entryPairs).toHaveLength(324);
    expect(wrong).toEqual([]);
  });
});
