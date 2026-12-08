import { ecoPbDate } from './pocketbase-date';

describe('ecoPbDate', () => {
  it('reads the UTC string PocketBase sends, with a space for the T', () => {
    expect(ecoPbDate('2026-12-05 09:30:00.000Z').toISOString()).toBe('2026-12-05T09:30:00.000Z');
  });

  it('returns a Date as it is', () => {
    const date = new Date('2026-12-05T09:30:00.000Z');

    expect(ecoPbDate(date)).toBe(date);
  });
});
