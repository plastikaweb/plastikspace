import { inject, Injectable, untracked } from '@angular/core';
import { trackerSessionStore } from '@plastik/tracker/auth/data-access';
import { TrackerExpense } from '@plastik/tracker/entities';
import { trackerExpensesStore } from '@plastik/tracker/expenses/data-access';
import { TrackerObtainedTag, trackerTagsStore } from '@plastik/tracker/tags/data-access';

import {
  changesOf,
  fieldsOf,
  TrackerExpenseDraft,
  TrackerExpenseFields,
  TrackerExpenseReadyModel,
} from './tracker-expense-draft';

/** What says whether an expense is in a list. */
type ListedFields = Readonly<Pick<TrackerExpense, 'id' | 'date' | 'amountCents' | 'tags'>>;

/** An expense that was saved, with what it takes to undo it. */
export interface TrackerSavedExpense extends ListedFields {
  /** What the changed fields had. Null when the expense is new. */
  readonly previous: Partial<TrackerExpenseFields> | null;
  /** The tags written for it. */
  readonly written: readonly TrackerObtainedTag[];
}

/** How a save ended. What failed keeps the tags it had written, for the next try or to undo them. */
export type TrackerExpenseSave =
  | { readonly saved: TrackerSavedExpense }
  | { readonly saved: null; readonly written: readonly TrackerObtainedTag[] };

/**
 * Saves an expense together with the tags it brings, and undoes both. No method rejects.
 */
@Injectable({ providedIn: 'root' })
export class TrackerExpenseWriterService {
  readonly #expenses = inject(trackerExpensesStore);
  readonly #tags = inject(trackerTagsStore);
  readonly #session = inject(trackerSessionStore);

  /**
   * Writes the new tags of an expense and then the expense. A tag that the expense already had goes by
   * its id: asking for it by its name would bring back an archived one.
   * @param {TrackerExpenseDraft} draft What is being added, edited or copied.
   * @param {TrackerExpenseReadyModel} model What the form holds.
   * @returns {Promise<TrackerExpenseSave>} How it ended.
   */
  async save(
    draft: TrackerExpenseDraft,
    model: TrackerExpenseReadyModel
  ): Promise<TrackerExpenseSave> {
    const userId = this.#userId();
    const written = [...draft.written];
    const ids: string[] = [];

    for (const { id, name, color, icon } of model.tags) {
      const obtained = id ? null : await this.#tags.obtain(name, { color, icon });

      // Whoever signed in meanwhile must not get the expense of someone else.
      if ((!id && !obtained) || this.#userId() !== userId) {
        return { saved: null, written };
      }

      if (obtained && obtained.origin !== 'existing') {
        written.push(obtained);
      }

      ids.push(id ?? obtained?.tag.id ?? '');
    }

    const saved = await this.#write(draft, fieldsOf(model, [...new Set(ids)]));

    if (!saved) {
      return { saved: null, written };
    }

    // A try that failed may have written a tag that was then taken off the form.
    await this.release(written.filter(({ tag }) => !ids.includes(tag.id)));
    void this.#tags.load();

    return { saved: { ...saved, written: written.filter(({ tag }) => ids.includes(tag.id)) } };
  }

  /**
   * Undoes what a save did, and takes back the tags it wrote, as `release()` does.
   * @param {TrackerSavedExpense} expense What was saved.
   * @returns {Promise<boolean>} Whether the expense is as it was.
   */
  async undo({ id, previous, written }: TrackerSavedExpense): Promise<boolean> {
    const isUndone = previous
      ? !!(await this.#expenses.update(id, previous))
      : await this.#expenses.remove(id);

    if (isUndone) {
      await this.release(written);
      void this.#tags.load();
    }

    return isUndone;
  }

  /**
   * Takes back the tags written for an expense that is not there. It deletes the ones it created, which
   * the server keeps when something uses them, and archives again the ones it brought back, used or not.
   * @param {readonly TrackerObtainedTag[]} written The tags.
   * @returns {Promise<void>} Resolves when it has tried them all.
   */
  async release(written: readonly TrackerObtainedTag[]): Promise<void> {
    for (const { tag, origin } of written) {
      if (origin === 'created') {
        await this.#tags.remove(tag.id);
      } else {
        await this.#tags.update(tag.id, { archived: true });
      }
    }
  }

  async #write(
    { kind, source }: TrackerExpenseDraft,
    fields: TrackerExpenseFields
  ): Promise<Omit<TrackerSavedExpense, 'written'> | null> {
    if (kind !== 'edit' || !source) {
      const created = await this.#expenses.create({ ...fields, importBatch: '', deletedAt: '' });

      return created && { ...listedFields(created), previous: null };
    }

    const { changes, previous } = changesOf(source, fields);
    const isSame = Object.keys(changes).length === 0;
    const updated = isSame ? source : await this.#expenses.update(source.id, changes);

    return updated && { ...listedFields(updated), previous };
  }

  #userId(): string | null {
    return untracked(() => this.#session.user()?.id ?? null);
  }
}

/**
 * Keeps of an expense what says whether it is in a list.
 * @param {TrackerExpense} expense The expense.
 * @returns {ListedFields} Those fields.
 */
function listedFields({ id, date, amountCents, tags }: TrackerExpense): ListedFields {
  return { id, date, amountCents, tags };
}
