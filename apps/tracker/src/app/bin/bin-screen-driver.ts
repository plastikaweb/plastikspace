import { TRACKER_URLS, TrackerExpense } from '@plastik/tracker/entities';

import { createExpense } from '../testing/records';
import {
  ExpensesScreenDriver,
  ExpensesScreenOptions,
  openExpensesScreen,
} from '../expenses/expenses-screen-driver';
import { textOf } from '../testing/text-of';

export const LATE = createExpense('late', { date: '2026-11-20', deletedAt: '2026-12-11' });
/** Of today, of half a month ago, and on its last day. */
export const ALL = [
  createExpense('today', { deletedAt: '2026-12-28' }),
  LATE,
  createExpense('last', { date: '2026-12-31', deletedAt: '2026-11-28' }),
];

/** What the tests of the bin do in it. */
export interface BinScreenDriver extends ExpensesScreenDriver {
  /** Presses a button from the keyboard, which leaves the focus on it. */
  press(button: HTMLElement): Promise<void>;
  /** What a screen reader says as the screen changes. */
  spoken(): string;
  dialog(): Element | null;
  /** Waits for the history too. The browser moves on its own time, and taking an entry out is a second move. */
  rest(): Promise<void>;
  /** Keeps out the answer of the next change, to give it later. */
  holdUpdate(): PromiseWithResolvers<TrackerExpense | null>;
}

/**
 * Opens the bin, over stores in memory.
 * @param {TrackerExpense[]} expenses What the stores have, in the bin or out of it.
 * @param {ExpensesScreenOptions} options How it starts.
 * @returns {Promise<BinScreenDriver>} The screen, painted.
 */
export async function openBin(
  expenses: TrackerExpense[] = ALL,
  options: ExpensesScreenOptions = {}
): Promise<BinScreenDriver> {
  const screen = await openExpensesScreen({ expenses, url: TRACKER_URLS.bin, ...options });

  return {
    ...screen,
    async press(button) {
      button.focus();
      await screen.click(button);
    },
    spoken: () => textOf(screen.main.querySelector('[role="status"]') as Element),
    dialog: () => document.querySelector('mat-dialog-container'),
    async rest() {
      await new Promise(resolve => setTimeout(resolve, 40));
      await screen.settle();
    },
    holdUpdate() {
      const answer = Promise.withResolvers<TrackerExpense | null>();

      screen.expenses.update.mockReturnValueOnce(answer.promise);

      return answer;
    },
  };
}

/**
 * Closes what a test left open, which would stay for the next one.
 * @param {BinScreenDriver} screen The screen.
 * @returns {Promise<void>} Resolves when it is closed.
 */
export async function closeBin(screen: BinScreenDriver): Promise<void> {
  vi.restoreAllMocks();
  screen.session.user.set(null);
  await screen.rest();
}
