import {
  addDays,
  addMonths,
  calendarDayOf,
  dateOf,
  daysBetween,
  isCalendarDay,
  lastDayOfMonth,
  monthOf,
  monthsBetween,
} from './calendar-day';

describe('isCalendarDay', () => {
  it.each(['2026-01-01', '2026-12-31', '2028-02-29'])('accepts %s', day => {
    expect(isCalendarDay(day)).toBe(true);
  });

  it.each(['2026-02-29', '2026-02-30', '2026-04-31', '2026-13-01', '2026-00-10', '2026-01-00'])(
    'rejects %s, a day that does not exist',
    day => {
      expect(isCalendarDay(day)).toBe(false);
    }
  );

  it.each(['', '31/12/2026', '2026-1-5', '2026-01-05T10:00:00Z', ' 2026-01-05'])(
    'rejects «%s», another format',
    text => {
      expect(isCalendarDay(text)).toBe(false);
    }
  );
});

describe('calendarDayOf', () => {
  it('counts the day in the given time zone', () => {
    const instant = new Date('2026-12-31T23:30:00Z');

    expect(calendarDayOf(instant, 'UTC')).toBe('2026-12-31');
    expect(calendarDayOf(instant, 'Europe/Madrid')).toBe('2027-01-01');
    expect(calendarDayOf(instant, 'America/New_York')).toBe('2026-12-31');
  });

  it('follows summer time', () => {
    expect(calendarDayOf(new Date('2026-06-30T22:30:00Z'), 'Europe/Madrid')).toBe('2026-07-01');
    expect(calendarDayOf(new Date('2026-12-30T22:30:00Z'), 'Europe/Madrid')).toBe('2026-12-30');
  });

  it('uses the local time zone when none is given', () => {
    expect(calendarDayOf(new Date(2026, 0, 5, 0, 30))).toBe('2026-01-05');
    expect(calendarDayOf(new Date(2026, 0, 5, 23, 30))).toBe('2026-01-05');
  });
});

describe('dateOf', () => {
  it.each(['2026-01-01', '2026-03-29', '2026-10-25', '2028-02-29'])(
    'is midnight here, and turns back into %s',
    day => {
      const date = dateOf(day);

      expect([date.getHours(), date.getMinutes()]).toEqual([0, 0]);
      expect(calendarDayOf(date)).toBe(day);
    }
  );
});

describe('addDays', () => {
  it('crosses months, years and a leap day', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2027-01-01', -1)).toBe('2026-12-31');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
    expect(addDays('2027-02-28', 1)).toBe('2027-03-01');
  });

  it('does not lose a day when the clocks change', () => {
    expect(addDays('2026-03-28', 2)).toBe('2026-03-30');
    expect(addDays('2026-10-24', 2)).toBe('2026-10-26');
  });

  it('refuses a day that does not exist', () => {
    expect(() => addDays('2026-02-30', 1)).toThrow(RangeError);
  });
});

describe('addMonths', () => {
  it('keeps the day of the month', () => {
    expect(addMonths('2026-12-15', 1)).toBe('2027-01-15');
    expect(addMonths('2027-01-15', -1)).toBe('2026-12-15');
    expect(addMonths('2026-06-15', 18)).toBe('2027-12-15');
  });

  it('ends on the last day of a shorter month', () => {
    expect(addMonths('2027-01-31', 1)).toBe('2027-02-28');
    expect(addMonths('2028-01-31', 1)).toBe('2028-02-29');
    expect(addMonths('2026-03-31', -1)).toBe('2026-02-28');
    expect(addMonths('2028-02-29', 12)).toBe('2029-02-28');
  });
});

describe('months', () => {
  it('reads the month of a day', () => {
    expect(monthOf('2026-12-31')).toBe('2026-12');
  });

  it('knows the last day of each month', () => {
    expect(lastDayOfMonth('2026-12')).toBe('2026-12-31');
    expect(lastDayOfMonth('2026-04')).toBe('2026-04-30');
    expect(lastDayOfMonth('2027-02')).toBe('2027-02-28');
    expect(lastDayOfMonth('2028-02')).toBe('2028-02-29');
  });

  it('lists every month a period touches, across years', () => {
    expect(monthsBetween('2026-11-30', '2027-02-01')).toEqual([
      '2026-11',
      '2026-12',
      '2027-01',
      '2027-02',
    ]);
    expect(monthsBetween('2026-05-10', '2026-05-10')).toEqual(['2026-05']);
  });

  it('lists none when the period ends before it starts, even in the same month', () => {
    expect(monthsBetween('2026-05-10', '2026-05-09')).toEqual([]);
  });
});

describe('daysBetween', () => {
  it('counts the days, negative when going back', () => {
    expect(daysBetween('2026-12-05', '2027-01-05')).toBe(31);
    expect(daysBetween('2027-01-05', '2026-12-05')).toBe(-31);
    expect(daysBetween('2028-02-28', '2028-03-01')).toBe(2);
    expect(daysBetween('2026-05-10', '2026-05-10')).toBe(0);
  });

  it('counts whole days across a clock change', () => {
    expect(daysBetween('2026-03-28', '2026-03-30')).toBe(2);
  });
});
