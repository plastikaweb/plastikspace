const DAY_MS = 86_400_000;
const CALENDAR_DAY = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Whether a text is a day that exists, written as `YYYY-MM-DD`.
 * @param {string} text The text.
 * @returns {boolean} False for another format and for a day its month lacks, such as `2026-02-30`.
 */
export function isCalendarDay(text: string): boolean {
  if (!CALENDAR_DAY.test(text)) {
    return false;
  }

  // The parser rolls 30 February over to March, so the day only exists if it comes back unchanged.
  const time = Date.parse(`${text}T00:00:00Z`);

  return !Number.isNaN(time) && toDay(time) === text;
}

/**
 * The calendar day an instant falls on in a time zone.
 * @param {Date} instant The instant.
 * @param {string} timeZone The IANA time zone; the one of the browser or the server when left out.
 * @returns {string} The day, as `YYYY-MM-DD`.
 */
export function calendarDayOf(instant: Date, timeZone?: string): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(instant);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find(entry => entry.type === type)?.value ?? '';

  return `${part('year').padStart(4, '0')}-${part('month')}-${part('day')}`;
}

/**
 * The first instant of a day in the time zone of the browser, which is what a calendar control holds.
 * `new Date('2026-12-25')` is the first instant in UTC, so in America it falls on the day before.
 * @param {string} day The day, as `YYYY-MM-DD`.
 * @returns {Date} The instant. `calendarDayOf` turns it back into the day.
 */
export function dateOf(day: string): Date {
  const [year, month, dayOfMonth] = day.split('-').map(Number);

  return new Date(year, month - 1, dayOfMonth);
}

/**
 * Adds days to a day.
 * @param {string} day The day, as `YYYY-MM-DD`.
 * @param {number} count How many days; negative to go back.
 * @returns {string} The resulting day.
 */
export function addDays(day: string, count: number): string {
  return toDay(toTime(day) + count * DAY_MS);
}

/**
 * Adds calendar months to a day.
 * @param {string} day The day, as `YYYY-MM-DD`.
 * @param {number} count How many months; negative to go back.
 * @returns {string} The same day of the resulting month, or its last one when that month is shorter
 * (31 January plus one month is 28 or 29 February).
 */
export function addMonths(day: string, count: number): string {
  const date = new Date(toTime(day));
  const dayOfMonth = date.getUTCDate();

  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() + count);
  const lastDay = lastDayOfMonth(monthOf(toDay(date.getTime())));

  date.setUTCDate(Math.min(dayOfMonth, Number(lastDay.slice(8))));

  return toDay(date.getTime());
}

/**
 * The month of a day.
 * @param {string} day The day, as `YYYY-MM-DD`.
 * @returns {string} The month, as `YYYY-MM`.
 */
export function monthOf(day: string): string {
  return day.slice(0, 7);
}

/**
 * The last day of a month.
 * @param {string} month The month, as `YYYY-MM`.
 * @returns {string} The day, as `YYYY-MM-DD`.
 */
export function lastDayOfMonth(month: string): string {
  const date = new Date(toTime(`${month}-01`));

  date.setUTCMonth(date.getUTCMonth() + 1, 0);

  return toDay(date.getTime());
}

/**
 * Every month a period touches, whole or in part.
 * @param {string} from The first day, as `YYYY-MM-DD`.
 * @param {string} to The last day, included.
 * @returns {string[]} The months in order, as `YYYY-MM`; none when the period ends before it starts.
 */
export function monthsBetween(from: string, to: string): string[] {
  const months: string[] = [];

  if (daysBetween(from, to) < 0) {
    return months;
  }

  const lastMonth = monthOf(to);

  for (let day = `${monthOf(from)}-01`; monthOf(day) <= lastMonth; day = addMonths(day, 1)) {
    months.push(monthOf(day));
  }

  return months;
}

/**
 * How many days go from one day to another.
 * @param {string} from The day to count from, as `YYYY-MM-DD`.
 * @param {string} to The day to count to.
 * @returns {number} 0 for the same day, negative when `to` is earlier.
 */
export function daysBetween(from: string, to: string): number {
  return (toTime(to) - toTime(from)) / DAY_MS;
}

/**
 * The instant a day starts in UTC, where every day lasts 24 hours.
 * @param {string} day The day, as `YYYY-MM-DD`.
 * @returns {number} The time value.
 * @throws {RangeError} When the text is not a day that exists.
 */
function toTime(day: string): number {
  if (!isCalendarDay(day)) {
    throw new RangeError(`Not a calendar day: ${day}`);
  }

  return Date.parse(`${day}T00:00:00Z`);
}

/**
 * The UTC day of a time value.
 * @param {number} time The time value.
 * @returns {string} The day, as `YYYY-MM-DD`.
 */
function toDay(time: number): string {
  return new Date(time).toISOString().slice(0, 10);
}
