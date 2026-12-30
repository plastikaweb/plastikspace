import { summarizeYears } from './year-summary';

describe('summarizeYears', () => {
  it('adds the current month to its year, but not to the average or the trend', () => {
    const totals = [
      { month: '2026-01', totalCents: 100 },
      { month: '2026-02', totalCents: 200 },
      { month: '2026-03', totalCents: 300 },
      { month: '2026-04', totalCents: 9_000 },
    ];
    const [summary] = summarizeYears(totals, '2026-01', '2026-04-10');

    expect(summary).toMatchObject({
      year: '2026',
      totalCents: 9_600,
      closedMonthCount: 3,
      averageCents: 200,
    });
    expect(summary.trend?.slope).toBeCloseTo(100);
    expect(summary.trend?.at(0)).toBeCloseTo(100);
  });

  it('has no average in January, with no closed month in the year', () => {
    const totals = [
      { month: '2027-01', totalCents: 500 },
      { month: '2026-12', totalCents: 700 },
    ];

    expect(summarizeYears(totals, '2026-12', '2027-01-31')).toEqual([
      { year: '2027', totalCents: 500, closedMonthCount: 0, averageCents: null, trend: null },
      { year: '2026', totalCents: 700, closedMonthCount: 1, averageCents: 700, trend: null },
    ]);
  });

  it('counts a month with no total as zero, but none before the first expense', () => {
    const totals = [{ month: '2026-12', totalCents: 1_200 }];
    const [, summary] = summarizeYears(totals, '2026-09', '2027-01-05');

    expect(summary).toMatchObject({ year: '2026', closedMonthCount: 4, averageCents: 300 });
  });

  it('rounds the average to whole cents', () => {
    const totals = [
      { month: '2026-01', totalCents: 100 },
      { month: '2026-02', totalCents: 101 },
    ];

    expect(summarizeYears(totals, '2026-01', '2026-03-01')[0].averageCents).toBe(101);
  });

  it('keeps a year with nothing spent between two others', () => {
    const totals = [
      { month: '2024-12', totalCents: 100 },
      { month: '2026-01', totalCents: 100 },
    ];
    const summaries = summarizeYears(totals, '2024-12', '2026-02-01');

    expect(summaries.map(({ year, averageCents }) => [year, averageCents])).toEqual([
      ['2026', 100],
      ['2025', 0],
      ['2024', 100],
    ]);
  });

  it('never drops a total earlier than the first month given', () => {
    const totals = [{ month: '2026-01', totalCents: 400 }];

    expect(summarizeYears(totals, '2026-03', '2026-05-01')[0].totalCents).toBe(400);
  });

  it('adds up several totals of one month and leaves out the ones to come', () => {
    const totals = [
      { month: '2026-01', totalCents: 400 },
      { month: '2026-01', totalCents: -150 },
      { month: '2026-06', totalCents: 9_999 },
    ];

    expect(summarizeYears(totals, '2026-01', '2026-05-01')[0].totalCents).toBe(250);
  });
});
