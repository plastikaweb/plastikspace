import {
  ecoAdminCalendarDay,
  ecoAdminPlannedDate,
  ecoAdminPlannedDay,
  ecoAdminRequestAge,
  ecoAdminRgpdChip,
  ecoAdminRgpdClock,
  ecoAdminRgpdSortKey,
} from './eco-admin-request-clock';

const at = (iso: string) => new Date(iso);
const utcDay = (date: Date) => date.toISOString().slice(0, 10);

describe('ecoAdminCalendarDay', () => {
  it('counts the day in Madrid, not in UTC', () => {
    // 23:30 UTC on 4 December is 00:30 on 5 December in Barcelona.
    expect(ecoAdminCalendarDay(at('2026-12-04T23:30:00Z'))).toBe(
      ecoAdminCalendarDay(at('2026-12-05T12:00:00Z'))
    );
  });

  it('follows summer time', () => {
    // 22:30 UTC on 30 June is 00:30 on 1 July (UTC+2).
    expect(ecoAdminCalendarDay(at('2026-06-30T22:30:00Z'))).toBe(
      ecoAdminCalendarDay(at('2026-07-01T10:00:00Z'))
    );
  });
});

describe('the planned day of an account deletion', () => {
  it('is stored at noon UTC, the same day in UTC and in Madrid', () => {
    expect(ecoAdminPlannedDate('2027-01-15')).toBe('2027-01-15 12:00:00.000Z');
    expect(ecoAdminPlannedDay(ecoAdminPlannedDate('2027-01-15'))).toBe('2027-01-15');
    expect(ecoAdminPlannedDay(ecoAdminPlannedDate('2027-07-01'))).toBe('2027-07-01');
  });

  it('reads a date stored at another hour as its day in Madrid', () => {
    expect(ecoAdminPlannedDay('2026-12-20 00:00:00.000Z')).toBe('2026-12-20');
    expect(ecoAdminPlannedDay('2026-12-20 23:30:00.000Z')).toBe('2026-12-21');
  });

  it('has no day when unset', () => {
    expect(ecoAdminPlannedDay('')).toBeNull();
  });
});

describe('ecoAdminRgpdClock', () => {
  it('gives one calendar month to reply', () => {
    const clock = ecoAdminRgpdClock('2026-12-05 09:00:00.000Z', at('2026-12-05T10:00:00Z'));

    expect(utcDay(clock.deadline)).toBe('2027-01-05');
    expect(clock.elapsedDays).toBe(0);
    expect(clock.remainingDays).toBe(31);
    expect(clock.level).toBe('neutral');
  });

  it('ends on the last day of a shorter month', () => {
    expect(
      utcDay(ecoAdminRgpdClock('2026-01-31 10:00:00.000Z', at('2026-02-01T10:00:00Z')).deadline)
    ).toBe('2026-02-28');
    expect(
      utcDay(ecoAdminRgpdClock('2028-01-31 10:00:00.000Z', at('2028-02-01T10:00:00Z')).deadline)
    ).toBe('2028-02-29');
    expect(
      utcDay(ecoAdminRgpdClock('2026-03-31 10:00:00.000Z', at('2026-04-01T10:00:00Z')).deadline)
    ).toBe('2026-04-30');
  });

  it('never promises more than the law gives in February', () => {
    // Received on 31 January: 28 days, where a 30-day count would say 30.
    expect(
      ecoAdminRgpdClock('2026-01-31 10:00:00.000Z', at('2026-01-31T12:00:00Z')).remainingDays
    ).toBe(28);
  });

  it('crosses the year', () => {
    expect(
      utcDay(ecoAdminRgpdClock('2026-12-15 10:00:00.000Z', at('2026-12-16T10:00:00Z')).deadline)
    ).toBe('2027-01-15');
  });

  it('counts a request received after midnight in Madrid from that day', () => {
    const clock = ecoAdminRgpdClock('2026-12-04 23:30:00.000Z', at('2026-12-05T08:00:00Z'));

    expect(utcDay(clock.deadline)).toBe('2027-01-05');
    expect(clock.elapsedDays).toBe(0);
  });

  it.each([
    ['2026-11-01T10:00:00Z', 'neutral'], // 13 days elapsed
    ['2026-11-02T10:00:00Z', 'warning'], // 14
    ['2026-11-08T10:00:00Z', 'warning'], // 20
    ['2026-11-09T10:00:00Z', 'critical'], // 21
  ])('on %s the level is %s', (now, level) => {
    expect(ecoAdminRgpdClock('2026-10-19 10:00:00.000Z', at(now)).level).toBe(level);
  });

  it('is critical once the deadline has passed', () => {
    const clock = ecoAdminRgpdClock('2026-10-19 10:00:00.000Z', at('2026-11-20T10:00:00Z'));

    expect(clock.remainingDays).toBe(-1);
    expect(clock.level).toBe('critical');
  });
});

describe('ecoAdminRgpdChip', () => {
  const received = '2026-12-01 10:00:00.000Z';

  it('counts down the remaining days with the color of the level', () => {
    expect(
      ecoAdminRgpdChip({ created: received, repliedAt: '' }, at('2026-12-05T10:00:00Z'))
    ).toEqual({
      labelKey: 'requests.chip.remaining',
      params: { count: 27 },
      type: 'neutral',
      icon: 'timer',
    });
    expect(
      ecoAdminRgpdChip({ created: received, repliedAt: '' }, at('2026-12-16T10:00:00Z')).type
    ).toBe('warning');
    expect(
      ecoAdminRgpdChip({ created: received, repliedAt: '' }, at('2026-12-22T10:00:00Z')).type
    ).toBe('error');
  });

  it('says the last day and the passed deadline in words', () => {
    expect(
      ecoAdminRgpdChip({ created: received, repliedAt: '' }, at('2027-01-01T10:00:00Z'))
    ).toMatchObject({
      labelKey: 'requests.chip.dueToday',
      type: 'error',
    });
    expect(
      ecoAdminRgpdChip({ created: received, repliedAt: '' }, at('2027-01-02T10:00:00Z'))
    ).toMatchObject({
      labelKey: 'requests.chip.overdue',
      type: 'error',
      icon: 'timer_off',
    });
  });

  it('stops the clock once a reply is recorded', () => {
    expect(
      ecoAdminRgpdChip(
        { created: received, repliedAt: '2026-12-03 10:00:00.000Z' },
        at('2027-01-02T10:00:00Z')
      )
    ).toMatchObject({ labelKey: 'requests.chip.replied', type: 'info' });
  });
});

describe('ecoAdminRequestAge', () => {
  const now = at('2026-12-05T12:00:00Z');

  it('says minutes, then hours, then calendar days', () => {
    expect(ecoAdminRequestAge('2026-12-05 11:40:00.000Z', now)).toEqual({
      unit: 'minutes',
      count: 20,
    });
    expect(ecoAdminRequestAge('2026-12-05 08:59:00.000Z', now)).toEqual({
      unit: 'hours',
      count: 3,
    });
    expect(ecoAdminRequestAge('2026-12-04 22:00:00.000Z', now)).toEqual({ unit: 'days', count: 1 });
    expect(ecoAdminRequestAge('2026-11-25 12:00:00.000Z', now)).toEqual({
      unit: 'days',
      count: 10,
    });
  });

  it('never goes below zero for a clock a little ahead of the server', () => {
    expect(ecoAdminRequestAge('2026-12-05 12:00:30.000Z', now)).toEqual({
      unit: 'minutes',
      count: 0,
    });
  });
});

describe('ecoAdminRgpdSortKey', () => {
  const now = at('2026-12-05T10:00:00Z');

  it('sorts an unanswered request by the days left to the deadline', () => {
    expect(
      ecoAdminRgpdSortKey(
        { created: '2026-12-01 10:00:00.000Z', repliedAt: '', plannedExecutionAt: '' },
        now
      )
    ).toBe(27);
  });

  it('sorts a replied request by its planned date, or as today without one', () => {
    const replied = { created: '2026-11-01 10:00:00.000Z', repliedAt: '2026-11-02 10:00:00.000Z' };

    expect(
      ecoAdminRgpdSortKey({ ...replied, plannedExecutionAt: '2026-12-08 00:00:00.000Z' }, now)
    ).toBe(3);
    expect(ecoAdminRgpdSortKey({ ...replied, plannedExecutionAt: '' }, now)).toBe(0);
  });
});
