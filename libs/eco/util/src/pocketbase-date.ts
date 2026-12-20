/**
 * Reads a PocketBase date: a UTC string with a space for the `T` (`2026-12-05 09:30:00.000Z`).
 * @param {string | Date} value The date as PocketBase sends it, or already a `Date`.
 * @returns {Date} The instant.
 */
export function ecoPbDate(value: string | Date): Date {
  return value instanceof Date ? value : new Date(value.replace(' ', 'T'));
}
