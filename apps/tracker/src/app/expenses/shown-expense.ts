import { Params, Router } from '@angular/router';
import { monthOf } from '@plastik/shared/calendar-day';
import { TRACKER_URLS, TrackerExpense } from '@plastik/tracker/entities';

/** What goes with the navigation, and is not in the address: opened again, it shows nothing. */
interface ShownExpenseInfo {
  readonly shownExpenseId: TrackerExpense['id'];
}

/**
 * What the address of «Despeses» needs to open a month.
 * @param {string} month The month, as `YYYY-MM`.
 * @param {string} today Today, as `YYYY-MM-DD`.
 * @returns {Params} No month for the one of today, which opens without asking.
 */
export function monthParams(month: string, today: string): Params {
  return { mes: month === monthOf(today) ? null : month };
}

/**
 * Opens «Despeses» in the month of an expense, with the focus on it.
 * @param {Router} router The router.
 * @param {Pick<TrackerExpense, 'id' | 'date'>} expense The expense.
 * @param {string} today Today, as `YYYY-MM-DD`.
 * @returns {Promise<boolean>} Whether the screen opened.
 */
export function showExpense(
  router: Router,
  { id, date }: Pick<TrackerExpense, 'id' | 'date'>,
  today: string
): Promise<boolean> {
  return router.navigate([TRACKER_URLS.expenses], {
    queryParams: monthParams(monthOf(date), today),
    // eslint-disable-next-line id-denylist -- The router gives this option its name.
    info: { shownExpenseId: id } satisfies ShownExpenseInfo,
  });
}

/**
 * The expense that the navigation under way asked to show.
 * @param {Router} router The router.
 * @returns {string | null} Its id.
 */
export function shownExpenseId(router: Router): TrackerExpense['id'] | null {
  const shown = router.currentNavigation()?.extras.info as Partial<ShownExpenseInfo> | undefined;

  return shown?.shownExpenseId ?? null;
}
