import {
  updateState,
  withDevtools,
  withDevToolsStub,
  withImmutableState,
} from '@angular-architects/ngrx-toolkit';
import { computed, effect, inject, isDevMode, untracked } from '@angular/core';
import { signalStore, withComputed, withHooks, withMethods, withProps } from '@ngrx/signals';
import { pocketBaseStatusOf } from '@plastik/core/api-pocketbase';
import { trackerSessionStore } from '@plastik/tracker/auth/data-access';
import { TrackerTag } from '@plastik/tracker/entities';
import { cleanTagName, tagNameKey } from '@plastik/tracker/util';
import { catchError, firstValueFrom, forkJoin, of } from 'rxjs';

import { TrackerTagsService } from './tracker-tags.service';

/** Where a load stands. */
export type TrackerTagsLoadStatus = 'idle' | 'loading' | 'loaded' | 'error';

/** How a tag looks. */
export type TrackerTagLook = Pick<TrackerTag, 'color' | 'icon'>;

/** What can change in a tag. */
export type TrackerTagChanges = Partial<Pick<TrackerTag, 'name' | 'archived'> & TrackerTagLook>;

/** How a change ended. `taken`: another tag, archived or not, has that name. */
export type TrackerTagUpdate = 'saved' | 'taken' | 'failed';

/** How a deletion ended. `in-use`: the tag has expenses, maybe in the bin, and can only be archived. */
export type TrackerTagRemoval = 'removed' | 'in-use' | 'failed';

/** A tag asked for by its name, and what it took to have it. `restored`: it was archived. */
export interface TrackerObtainedTag {
  tag: TrackerTag;
  origin: 'created' | 'restored' | 'existing';
}

export interface TrackerTagsState {
  /** Every tag, the archived ones too. */
  tags: TrackerTag[];
  /**
   * How many expenses each tag has, by its id, without the planned ones nor the bin. A tag that is not
   * in it has none. Null when they are not known: they have not been read, or that failed.
   */
  uses: Record<string, number> | null;
  status: TrackerTagsLoadStatus;
}

const initialState: TrackerTagsState = { tags: [], uses: null, status: 'idle' };

/**
 * Sorts two tags by name, in Catalan.
 * @param {TrackerTag} one A tag.
 * @param {TrackerTag} other Another one.
 * @returns {number} Below zero when the first goes before.
 */
function byName(one: TrackerTag, other: TrackerTag): number {
  return one.name.localeCompare(other.name, 'ca');
}

/**
 * Tells whether the server read a request and refused it.
 * It does for a name that is taken, and for a record that is not there or cannot be deleted.
 * @param {unknown} error What the service threw.
 * @returns {boolean} False for anything else, such as no connection.
 */
function isRefused(error: unknown): boolean {
  return [400, 404].includes(pocketBaseStatusOf(error));
}

/**
 * The tags of the user, and how much each one is used.
 *
 * Loads and changes go one at a time: a load never brings back what a change has just replaced, and two
 * tags created at once do not cancel each other. It loads nothing by itself, except before it writes
 * the first name, and empties when the session changes user. No method rejects.
 */
export const trackerTagsStore = signalStore(
  { providedIn: 'root' },
  isDevMode() ? withDevtools('tracker-tags') : withDevToolsStub('tracker-tags'),
  withImmutableState<TrackerTagsState>(initialState),
  withProps(() => ({
    _service: inject(TrackerTagsService),
    _session: inject(trackerSessionStore),
  })),
  withComputed(store => ({
    /** Whether the tags are known: a later load may be out, or have failed. */
    isRead: computed(() => store.status() === 'loaded' || store.tags().length > 0),
    /** Every tag, the most used first and then by name: the order that `tagOptions` expects. */
    tagsByUse: computed(() => {
      const uses = store.uses() ?? {};

      return [...store.tags()].sort(
        (one, other) => (uses[other.id] ?? 0) - (uses[one.id] ?? 0) || byName(one, other)
      );
    }),
    /** The tags that are offered, by name. */
    activeTags: computed(() =>
      store
        .tags()
        .filter(({ archived }) => !archived)
        .sort(byName)
    ),
    /** The tags that are no longer offered, by name. */
    archivedTags: computed(() =>
      store
        .tags()
        .filter(({ archived }) => archived)
        .sort(byName)
    ),
    _userId: computed(() => store._session.user()?.id ?? null),
  })),
  withMethods(store => {
    /** Whose tags the store holds or is reading. */
    let owner = untracked(store._userId);
    /** Goes up when the store empties: what was asked before no longer counts. */
    let epoch = 0;
    /** The end of the last thing asked for. */
    let queue: Promise<unknown> = Promise.resolve();
    /** Whether the tags have been read since the store was last empty. */
    let hasRead = false;

    const clear = (): void => {
      epoch++;
      queue = Promise.resolve();
      hasRead = false;
      updateState(store, '[tags] clear', initialState);
    };

    const followUser = (userId: string | null): void => {
      if (userId !== owner) {
        owner = userId;
        clear();
      }
    };

    /**
     * Runs a task when the ones before it are over.
     * @template T
     * @param {T} fallback The answer with nobody signed in, or when the task fails or the user changes.
     * @param {(userId: string, isCurrent: () => boolean) => Promise<T>} task What to do. It asks
     * `isCurrent` after each wait, before it touches the store.
     * @returns {Promise<T>} The answer of the task. Never rejects.
     */
    const enqueue = <T>(
      fallback: T,
      task: (userId: string, isCurrent: () => boolean) => Promise<T>
    ): Promise<T> => {
      const userId = untracked(store._userId);

      // The effect that empties the store runs later than the change of user.
      followUser(userId);

      if (userId === null) {
        return Promise.resolve(fallback);
      }

      const asked = epoch;
      const isCurrent = (): boolean => asked === epoch && untracked(store._userId) === userId;
      const run = queue.then(async () => {
        if (!isCurrent()) {
          return fallback;
        }

        try {
          const answer = await task(userId, isCurrent);

          return isCurrent() ? answer : fallback;
        } catch {
          return fallback;
        }
      });

      queue = run;

      return run;
    };

    const read = async (isCurrent: () => boolean): Promise<void> => {
      if (!isCurrent()) {
        return;
      }

      updateState(store, '[tags] load', { status: 'loading' });

      try {
        const { tags, uses } = await firstValueFrom(
          forkJoin({
            tags: store._service.getFullList(),
            // Without them the tags only lose their order and their counts.
            uses: store._service.getUses().pipe(catchError(() => of(null))),
          })
        );

        if (isCurrent()) {
          hasRead = true;
          updateState(store, '[tags] load success', (state): Partial<TrackerTagsState> => ({
            tags,
            uses: uses ?? state.uses,
            status: 'loaded',
          }));
        }
      } catch {
        if (isCurrent()) {
          updateState(store, '[tags] load failure', { status: 'error' });
        }
      }
    };

    const findByName = (name: string): TrackerTag | undefined =>
      untracked(store.tags).find(tag => tagNameKey(tag.name) === tagNameKey(name));

    const save = async (
      id: string,
      changes: TrackerTagChanges,
      isCurrent: () => boolean
    ): Promise<TrackerTag> => {
      const saved = await firstValueFrom(store._service.update(id, changes));

      if (isCurrent()) {
        updateState(store, '[tags] update', (state): Partial<TrackerTagsState> => ({
          tags: state.tags.map(tag => (tag.id === id ? saved : tag)),
        }));
      }

      return saved;
    };

    /**
     * Gives the tag with a name, and creates it when there is none. An archived one comes back, and
     * one that differs only in case or accents is the same tag: both keep the look they had.
     * @param {string} text The name, as typed.
     * @param {Partial<TrackerTagLook>} look The color and the icon of a new tag.
     * @returns {Promise<TrackerObtainedTag | null>} The tag, or null when there is no name or it failed.
     */
    const obtain = (
      text: string,
      look: Partial<TrackerTagLook> = {}
    ): Promise<TrackerObtainedTag | null> => {
      const name = cleanTagName(text);

      if (!name) {
        return Promise.resolve(null);
      }

      return enqueue<TrackerObtainedTag | null>(null, async (userId, isCurrent) => {
        const reuseOrCreate = async (): Promise<TrackerObtainedTag> => {
          const tag = findByName(name);

          if (tag) {
            return tag.archived
              ? { tag: await save(tag.id, { archived: false }, isCurrent), origin: 'restored' }
              : { tag, origin: 'existing' };
          }

          const created = await firstValueFrom(
            store._service.create({
              color: '',
              icon: '',
              ...look,
              name,
              owner: userId,
              archived: false,
            })
          );

          if (isCurrent()) {
            updateState(store, '[tags] create', (state): Partial<TrackerTagsState> => ({
              tags: [...state.tags, created],
            }));
          }

          return { tag: created, origin: 'created' };
        };

        if (!hasRead) {
          await read(isCurrent);
        }

        // Without the tags, nobody knows whether one has that name.
        if (!isCurrent() || !hasRead) {
          return null;
        }

        try {
          return await reuseOrCreate();
        } catch (error) {
          if (!isRefused(error) || !isCurrent()) {
            return null;
          }

          // Another device may have created it, or deleted the archived one, since the last load.
          await read(isCurrent);

          return isCurrent() ? reuseOrCreate() : null;
        }
      });
    };

    return {
      /**
       * Reads the tags and their uses. The ones on screen stay meanwhile, and also when it fails.
       * @returns {Promise<void>} Resolves when the load is over. Never rejects.
       */
      load(): Promise<void> {
        return enqueue(undefined, (_userId, isCurrent) => read(isCurrent));
      },

      /**
       * Gives the tag with a name, as `obtain` does, for who does not need to know where it came from.
       * @param {string} text The name, as typed.
       * @param {Partial<TrackerTagLook>} look The color and the icon of a new tag.
       * @returns {Promise<TrackerTag | null>} The tag, or null when there is no name or it failed.
       */
      async create(text: string, look: Partial<TrackerTagLook> = {}): Promise<TrackerTag | null> {
        return (await obtain(text, look))?.tag ?? null;
      },

      obtain,

      /**
       * Changes a tag: its name, its look, or whether it is archived. Its expenses follow it.
       * @param {string} id The id of the tag.
       * @param {TrackerTagChanges} changes What changes. The name, as typed.
       * @returns {Promise<TrackerTagUpdate>} How it ended.
       */
      update(id: string, changes: TrackerTagChanges): Promise<TrackerTagUpdate> {
        const name = changes.name === undefined ? undefined : cleanTagName(changes.name);

        if (name === '') {
          return Promise.resolve('failed');
        }

        return enqueue<TrackerTagUpdate>('failed', async (_userId, isCurrent) => {
          const isTaken = (): boolean =>
            name !== undefined &&
            untracked(store.tags).some(
              tag => tag.id !== id && tagNameKey(tag.name) === tagNameKey(name)
            );

          // Without the tags, nobody knows whether another one has that name.
          if (name !== undefined && !hasRead) {
            await read(isCurrent);

            if (!isCurrent() || !hasRead) {
              return 'failed';
            }
          }

          if (isTaken()) {
            return 'taken';
          }

          try {
            await save(id, name === undefined ? changes : { ...changes, name }, isCurrent);

            return 'saved';
          } catch (error) {
            if (isRefused(error) && isCurrent()) {
              await read(isCurrent);
            }

            return isTaken() ? 'taken' : 'failed';
          }
        });
      },

      /**
       * Deletes a tag that has no expenses.
       * @param {string} id The id of the tag.
       * @returns {Promise<TrackerTagRemoval>} How it ended.
       */
      remove(id: string): Promise<TrackerTagRemoval> {
        return enqueue<TrackerTagRemoval>('failed', async (_userId, isCurrent) => {
          try {
            await firstValueFrom(store._service.delete(id));
          } catch (error) {
            if (!isRefused(error) || !isCurrent()) {
              return 'failed';
            }

            // The server answers the same for a tag in use and for one that is no longer there.
            if (await firstValueFrom(store._service.hasExpenses(id))) {
              return 'in-use';
            }

            await read(isCurrent);

            return 'failed';
          }

          if (isCurrent()) {
            updateState(store, '[tags] remove', (state): Partial<TrackerTagsState> => ({
              tags: state.tags.filter(tag => tag.id !== id),
            }));
          }

          return 'removed';
        });
      },

      /**
       * Whether a tag has any expense, also planned or in the bin.
       * `uses` counts neither of those. A tag that has some is archived, not deleted.
       * @param {string} id The id of the tag.
       * @returns {Promise<boolean | null>} Null when it could not be known.
       */
      async hasExpenses(id: string): Promise<boolean | null> {
        try {
          return await firstValueFrom(store._service.hasExpenses(id));
        } catch {
          return null;
        }
      },

      /** Empties the store, and drops what it was asked before. */
      clear,

      /**
       * Empties the store when it holds the tags of someone else.
       * @param {string | null} userId Who is signed in.
       */
      _followUser: followUser,
    };
  }),
  withHooks({
    onInit(store) {
      effect(() => {
        const userId = store._userId();

        untracked(() => store._followUser(userId));
      });
    },
  })
);
