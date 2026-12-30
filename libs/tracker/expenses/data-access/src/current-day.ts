import { DestroyRef, DOCUMENT, inject, Signal, signal } from '@angular/core';
import { calendarDayOf } from '@plastik/shared/calendar-day';

const CHECK_EVERY_MS = 60_000;

/**
 * Today, as `YYYY-MM-DD` in the time zone of the browser. It changes at midnight with the page open.
 *
 * It asks the clock every minute, and on coming back to the page, instead of waiting for midnight: a
 * timer stops while the device sleeps, and would run hours late. Call it from an injection context.
 * @returns {Signal<string>} The day.
 */
export function currentDay(): Signal<string> {
  const document = inject(DOCUMENT);
  const day = signal(calendarDayOf(new Date()));
  const check = (): void => day.set(calendarDayOf(new Date()));
  const timer = setInterval(check, CHECK_EVERY_MS);

  document.addEventListener('visibilitychange', check);
  inject(DestroyRef).onDestroy(() => {
    clearInterval(timer);
    document.removeEventListener('visibilitychange', check);
  });

  return day.asReadonly();
}
