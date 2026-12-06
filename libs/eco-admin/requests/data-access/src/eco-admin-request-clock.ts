import { SharedChipType } from '@plastik/shared/entities';
import { EcoTenantRequest } from '@plastik/eco/entities';

const DAY_MS = 86_400_000;

/**
 * The time zone the cooperatives count their days in. A request received at 00:30 in Barcelona was
 * received that day, even if it is still the day before in UTC.
 */
export const ECO_ADMIN_REQUESTS_TIME_ZONE = 'Europe/Madrid';

/** Days elapsed since receipt from which an unanswered RGPD request turns to warning (DS §07). */
export const ECO_ADMIN_RGPD_WARNING_DAYS = 14;

/** Days elapsed since receipt from which an unanswered RGPD request turns critical (DS §07). */
export const ECO_ADMIN_RGPD_CRITICAL_DAYS = 21;

/**
 * Reads a PocketBase date: a UTC string with a space for the `T` (`2026-12-05 09:30:00.000Z`).
 * @param {string | Date} value The date as PocketBase sends it, or already a `Date`.
 * @returns {Date} The instant.
 */
export function ecoAdminPbDate(value: string | Date): Date {
  return value instanceof Date ? value : new Date(value.replace(' ', 'T'));
}

/**
 * The calendar day an instant falls on in a time zone, counted in days since 1970-01-01.
 * @param {Date} instant The instant.
 * @param {string} timeZone The IANA time zone.
 * @returns {number} The day number: two instants of the same local day give the same number.
 */
export function ecoAdminCalendarDay(
  instant: Date,
  timeZone: string = ECO_ADMIN_REQUESTS_TIME_ZONE
): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  }).formatToParts(instant);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find(entry => entry.type === type)?.value);

  return Date.UTC(part('year'), part('month') - 1, part('day')) / DAY_MS;
}

/**
 * The value `plannedExecutionAt` takes for a chosen day.
 * It is that day at 12:00 UTC, which is the same day in UTC and in the cooperative's time zone,
 * where NOT-07 reads it (REQUIREMENTS §5.6).
 * @param {string} day The day, as `YYYY-MM-DD`.
 * @returns {string} The date as PocketBase stores it.
 */
export function ecoAdminPlannedDate(day: string): string {
  return `${day} 12:00:00.000Z`;
}

/**
 * The day a stored `plannedExecutionAt` means, in the cooperatives' time zone.
 * @param {string} value The stored date, or an empty string.
 * @returns {string | null} The day as `YYYY-MM-DD`, or null when unset.
 */
export function ecoAdminPlannedDay(value: string): string | null {
  return value
    ? new Date(ecoAdminCalendarDay(ecoAdminPbDate(value)) * DAY_MS).toISOString().slice(0, 10)
    : null;
}

/**
 * The same day of the next month; a day that month lacks becomes its last (31 January → 28 February).
 * @param {number} day A day number.
 * @returns {number} The day number one calendar month later.
 */
function plusOneMonth(day: number): number {
  const date = new Date(day * DAY_MS);
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();
  const lastDayOfNextMonth = new Date(Date.UTC(year, month + 2, 0)).getUTCDate();

  return Date.UTC(year, month + 1, Math.min(date.getUTCDate(), lastDayOfNextMonth)) / DAY_MS;
}

/** How urgent an unanswered RGPD request is: the color of its chip. */
export type EcoAdminRgpdClockLevel = 'neutral' | 'warning' | 'critical';

/** The art. 12.3 clock of an account-deletion request. */
export interface EcoAdminRgpdClock {
  /** Calendar days since the day it was received. */
  readonly elapsedDays: number;
  /** Calendar days until the last day to reply: 0 on that day, negative once it has passed. */
  readonly remainingDays: number;
  /** The last day to reply, at 00:00 UTC of that calendar day: format it in UTC. */
  readonly deadline: Date;
  readonly level: EcoAdminRgpdClockLevel;
}

/**
 * The RGPD art. 12.3 clock: the reply is due within one month of receipt (owner's ruling of
 * 2026-12-05: a calendar month, not 30 days, so the chip never promises more time than the law
 * gives). The remaining days are what the chip says; the elapsed days set its color.
 * @param {string | Date} received When the request was received: its `created`.
 * @param {Date} now The current instant.
 * @returns {EcoAdminRgpdClock} The clock.
 */
export function ecoAdminRgpdClock(
  received: string | Date,
  now: Date = new Date()
): EcoAdminRgpdClock {
  const receivedDay = ecoAdminCalendarDay(ecoAdminPbDate(received));
  const today = ecoAdminCalendarDay(now);
  const deadlineDay = plusOneMonth(receivedDay);
  const elapsedDays = today - receivedDay;
  const remainingDays = deadlineDay - today;
  const isCritical = remainingDays < 0 || elapsedDays >= ECO_ADMIN_RGPD_CRITICAL_DAYS;

  return {
    elapsedDays,
    remainingDays,
    deadline: new Date(deadlineDay * DAY_MS),
    level: isCritical
      ? 'critical'
      : elapsedDays >= ECO_ADMIN_RGPD_WARNING_DAYS
        ? 'warning'
        : 'neutral',
  };
}

/** What the chip of an RGPD row draws: a translation key with its parameters, a color and an icon. */
export interface EcoAdminRequestChip {
  readonly labelKey: string;
  readonly params: Record<string, number>;
  readonly type: SharedChipType;
  readonly icon: string;
}

const CLOCK_CHIP_TYPES: Record<EcoAdminRgpdClockLevel, SharedChipType> = {
  neutral: 'neutral',
  warning: 'warning',
  critical: 'error',
};

/**
 * The chip every pending RGPD row carries (AREQ-02: never a bare age). Before the reply it counts
 * down to the deadline; once a reply is recorded the clock has stopped and the chip says so. The
 * labels that follow the reply (blocked, ready, planned date passed) belong to AREQ-09.
 * @param {Pick<EcoTenantRequest, 'created' | 'repliedAt'>} request The request.
 * @param {Date} now The current instant.
 * @returns {EcoAdminRequestChip} The chip.
 */
export function ecoAdminRgpdChip(
  request: Pick<EcoTenantRequest, 'created' | 'repliedAt'>,
  now: Date = new Date()
): EcoAdminRequestChip {
  if (request.repliedAt) {
    return { labelKey: 'requests.chip.replied', params: {}, type: 'info', icon: 'reply' };
  }

  const clock = ecoAdminRgpdClock(request.created, now);
  const type = CLOCK_CHIP_TYPES[clock.level];

  if (clock.remainingDays < 0) {
    return { labelKey: 'requests.chip.overdue', params: {}, type, icon: 'timer_off' };
  }

  if (clock.remainingDays === 0) {
    return { labelKey: 'requests.chip.dueToday', params: {}, type, icon: 'timer' };
  }

  return {
    labelKey: 'requests.chip.remaining',
    params: { count: clock.remainingDays },
    type,
    icon: 'timer',
  };
}

/** How long ago a request arrived, in the largest unit that is at least one. */
export interface EcoAdminRequestAge {
  readonly unit: 'minutes' | 'hours' | 'days';
  readonly count: number;
}

/**
 * The age of a request: calendar days once it is from an earlier day, else hours, else minutes.
 * @param {string | Date} received When it was received.
 * @param {Date} now The current instant.
 * @returns {EcoAdminRequestAge} The age.
 */
export function ecoAdminRequestAge(
  received: string | Date,
  now: Date = new Date()
): EcoAdminRequestAge {
  const instant = ecoAdminPbDate(received);
  const days = ecoAdminCalendarDay(now) - ecoAdminCalendarDay(instant);

  if (days >= 1) {
    return { unit: 'days', count: days };
  }

  const minutes = Math.max(0, Math.floor((now.getTime() - instant.getTime()) / 60_000));

  return minutes >= 60
    ? { unit: 'hours', count: Math.floor(minutes / 60) }
    : { unit: 'minutes', count: minutes };
}

/**
 * The order of the «Supressions RGPD» section: by the date that governs the chip, the soonest first.
 * Before the reply that is the deadline; after it, `plannedExecutionAt`, and a replied request with
 * no planned date sorts as today (the frozen mock's rule).
 * @param {Pick<EcoTenantRequest, 'created' | 'repliedAt' | 'plannedExecutionAt'>} request The request.
 * @param {Date} now The current instant.
 * @returns {number} Days from today to the governing date.
 */
export function ecoAdminRgpdSortKey(
  request: Pick<EcoTenantRequest, 'created' | 'repliedAt' | 'plannedExecutionAt'>,
  now: Date = new Date()
): number {
  if (!request.repliedAt) {
    return ecoAdminRgpdClock(request.created, now).remainingDays;
  }

  return request.plannedExecutionAt
    ? ecoAdminCalendarDay(ecoAdminPbDate(request.plannedExecutionAt)) - ecoAdminCalendarDay(now)
    : 0;
}
