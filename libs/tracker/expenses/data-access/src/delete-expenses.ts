import { TrackerExpense } from '@plastik/tracker/entities';
import { firstValueFrom } from 'rxjs';

import { TrackerBinEmptying } from './tracker-expenses.state';
import { TrackerExpensesService } from './tracker-expenses.service';

/**
 * Tells whether the server said that a record is not there.
 * @param {unknown} error What the service threw.
 * @returns {boolean} False for anything else, such as no connection.
 */
function isNotFound(error: unknown): boolean {
  return ((error ?? {}) as { code?: unknown }).code === 404;
}

/**
 * Deletes some expenses for good, one at a time. One that fails does not stop the others.
 * @param {TrackerExpensesService} service What sends the requests.
 * @param {readonly Pick<TrackerExpense, 'id'>[]} expenses The expenses.
 * @param {() => boolean} isSameUser Whether who asked for it is still signed in. When not, it stops.
 * @param {(id: string) => void} onDeleted Called as each one goes, with the same user.
 * @returns {Promise<TrackerBinEmptying>} How it ended. Never rejects.
 */
export async function deleteExpenses(
  service: TrackerExpensesService,
  expenses: readonly Pick<TrackerExpense, 'id'>[],
  isSameUser: () => boolean,
  onDeleted: (id: string) => void = () => undefined
): Promise<TrackerBinEmptying> {
  let deleted = 0;
  let failed = 0;

  for (const { id } of expenses) {
    if (!isSameUser()) {
      break;
    }

    try {
      await firstValueFrom(service.delete(id));
    } catch (error) {
      // Gone already, from another device: it is what was asked for.
      if (!isNotFound(error)) {
        failed++;
        continue;
      }
    }

    deleted++;

    if (isSameUser()) {
      onDeleted(id);
    }
  }

  return { deleted, failed };
}
