import { signal, WritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { patchState, signalStore } from '@ngrx/signals';
import { BasePocketBaseEntity } from '@plastik/core/entities';
import { StoreNotificationService } from '@plastik/shared/notification/data-access';
import { ListResult } from 'pocketbase';
import { Observable, of, Subject, throwError } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { withPocketBaseCrud } from './stores/with-pocketbase-crud.store';

interface Note extends BasePocketBaseEntity {
  text: string;
  position?: number;
}

abstract class NotesApiService {
  abstract getList(): Observable<ListResult<Note>>;
  abstract getOne(id: string): Observable<Note>;
  abstract create(note: Partial<Note>): Observable<Note>;
  abstract update(id: string, note: Partial<Note>): Observable<Note>;
  abstract delete(id: string): Observable<unknown>;
}

const note = (id: string): Note => ({ id, text: `Text of ${id}` }) as Note;

const page = (...ids: string[]): ListResult<Note> => ({
  items: ids.map(note),
  totalItems: ids.length,
  totalPages: 1,
  page: 1,
  perPage: 10,
});

describe('withPocketBaseCrud', () => {
  const api = {
    getList: vi.fn(),
    getOne: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  };
  const createNotification = vi.fn();

  type Options = Pick<
    Parameters<typeof withPocketBaseCrud<Note, NotesApiService>>[0],
    'autoLoad' | 'customInitialState' | 'owner'
  >;

  /**
   * Creates a store of notes and runs the effects of its start.
   * @param {Options} [options] The options under test.
   * @returns {object} The store.
   */
  const setup = (options: Options = {}) => {
    const notesStore = signalStore(
      { providedIn: 'root', protectedState: false },
      withPocketBaseCrud<Note, NotesApiService>({
        featureName: 'notes',
        dataServiceType: NotesApiService as never,
        ...options,
      })
    );

    TestBed.configureTestingModule({
      providers: [
        { provide: NotesApiService, useValue: api },
        { provide: StoreNotificationService, useValue: { create: createNotification } },
      ],
    });

    const store = TestBed.inject(notesStore);

    TestBed.tick();

    return store;
  };

  beforeEach(() => {
    vi.resetAllMocks();
    api.getList.mockReturnValue(of(page('note-1')));
  });

  describe('without an owner', () => {
    it('loads the list when the store starts', () => {
      const store = setup();

      expect(api.getList).toHaveBeenCalledTimes(1);
      expect(store.entities()).toEqual([note('note-1')]);
      expect(store.count()).toBe(1);
      expect(store.isLoading()).toBe(false);
    });

    it('asks again only when the parameters change', () => {
      const store = setup();

      store.setParams({ page: 1 });
      TestBed.tick();
      expect(api.getList).toHaveBeenCalledTimes(1);

      store.setParams({ page: 2 });
      TestBed.tick();
      expect(api.getList).toHaveBeenCalledTimes(2);
    });

    it('leaves the list to the caller with autoLoad false', () => {
      const store = setup({ autoLoad: false });

      expect(api.getList).not.toHaveBeenCalled();

      store.getList({ params: store.formattedParams() });
      TestBed.tick();

      expect(api.getList).toHaveBeenCalledTimes(1);
      expect(store.entities()).toEqual([note('note-1')]);
    });

    it('reports a list that fails', () => {
      api.getList.mockReturnValue(throwError(() => ({ message: 'broken' })));
      const store = setup();

      expect(store.error()).toBe('broken');
      expect(store.isLoading()).toBe(false);
      expect(createNotification).toHaveBeenCalledTimes(1);
    });

    it('creates, updates and deletes', async () => {
      const store = setup();

      api.create.mockReturnValue(of(note('note-2')));
      expect(await store.create({ text: 'New' })).toEqual(note('note-2'));
      expect(store.count()).toBe(2);

      api.update.mockReturnValue(of({ ...note('note-2'), text: 'Changed' }));
      await store.update('note-2', { text: 'Changed' });
      expect(store.getItemById('note-2').text).toBe('Changed');

      api.delete.mockReturnValue(of(true));
      expect(await store.delete('note-2')).toBe(true);
      expect(store.entities()).toEqual([note('note-1')]);
    });

    describe('the place of a created record', () => {
      // PocketBase answers a date as text, whatever the type of the entity says.
      const dated = (id: string, updated: string, text: string, position: number) =>
        ({ ...note(id), updated: updated as unknown as Date, text, position }) as Note;
      const low = dated('low', '2026-12-29 10:00:00.000Z', 'B', 9);
      const middle = dated('middle', '2026-12-30 10:00:00.000Z', 'C', 10);
      const high = dated('high', '2026-12-31 10:00:00.000Z', 'D', 100);

      /**
       * Loads a list as the server sorts it and creates another note.
       * @param {Note[]} loaded The notes of the list, in its order.
       * @param {Note} created The note that the server answers.
       * @param {Options['customInitialState']} [customInitialState] The state with the sort of the list.
       * @returns {Promise<unknown[]>} The ids of the list after the creation.
       */
      const idsAfterCreate = async (
        loaded: Note[],
        created: Note,
        customInitialState?: Options['customInitialState']
      ) => {
        api.getList.mockReturnValue(of({ ...page(), items: loaded }));
        api.create.mockReturnValue(of(created));
        const store = setup({ customInitialState });

        await store.create({ text: created.text });

        return store.ids();
      };

      it('is by the last update, the latest first, when the list has no sort of its own', async () => {
        expect(await idsAfterCreate([high, low], middle)).toEqual(['high', 'middle', 'low']);
      });

      it.each(['text', 'position'])('follows a list sorted by %s, ascending', async active => {
        const sort = { active, direction: 'asc' } as const;

        expect(await idsAfterCreate([low, high], middle, { sort })).toEqual([
          'low',
          'middle',
          'high',
        ]);
      });

      it.each(['text', 'position'])('follows a list sorted by %s, descending', async active => {
        const sort = { active, direction: 'desc' } as const;

        expect(await idsAfterCreate([high, low], middle, { sort })).toEqual([
          'high',
          'middle',
          'low',
        ]);
      });

      it('is after the records with the same value', async () => {
        const sort = { active: 'position', direction: 'asc' } as const;
        const same = { ...middle, position: low.position };

        expect(await idsAfterCreate([low, high], same, { sort })).toEqual([
          'low',
          'middle',
          'high',
        ]);
      });
    });

    it('getOne selects the record it finds, and reports the one it does not', async () => {
      const store = setup();

      api.getOne.mockReturnValue(of(note('note-3')));
      await store.getOne('note-3');
      expect(store.selectedItemId()).toBe('note-3');

      api.getOne.mockReturnValue(throwError(() => ({ status: 404 })));
      await store.getOne('note-4');
      expect(createNotification).toHaveBeenCalledWith('notes.getOne.notFound', 'error', {
        groupKey: 'notes:getOne',
      });
    });
  });

  describe('with an autoLoad that is a signal', () => {
    it('loads the list each time the signal turns true, and not before', () => {
      const isOpen = signal(false);

      setup({ autoLoad: () => isOpen });
      expect(api.getList).not.toHaveBeenCalled();

      isOpen.set(true);
      TestBed.tick();
      expect(api.getList).toHaveBeenCalledTimes(1);

      isOpen.set(false);
      TestBed.tick();
      isOpen.set(true);
      TestBed.tick();
      expect(api.getList).toHaveBeenCalledTimes(2);
    });

    it('drops the request in flight when the signal turns false', () => {
      const isOpen = signal(true);
      const answer = new Subject<ListResult<Note>>();

      api.getList.mockReturnValue(answer);
      const store = setup({ autoLoad: () => isOpen });

      expect(store.isLoading()).toBe(true);

      isOpen.set(false);
      TestBed.tick();
      answer.next(page('note-1'));

      expect(store.isLoading()).toBe(false);
      expect(store.entities()).toEqual([]);
    });
  });

  describe('with an owner', () => {
    let member: WritableSignal<string | null>;

    const setupOwned = () =>
      setup({ autoLoad: () => () => member() !== null, owner: () => () => member() });

    /**
     * Signs another member in.
     * @param {string | null} id The new member, or null for a guest.
     */
    const enter = (id: string | null) => {
      member.set(id);
      TestBed.tick();
    };

    beforeEach(() => {
      member = signal<string | null>('ana');
    });

    it('asks for the list of the new owner, with the same parameters', () => {
      const store = setupOwned();

      api.getList.mockReturnValue(of(page('note-of-berta')));
      enter('berta');

      expect(api.getList).toHaveBeenCalledTimes(2);
      expect(store.entities()).toEqual([note('note-of-berta')]);
    });

    it('forgets the records at once, while the list of the new owner is on its way', () => {
      const store = setupOwned();

      api.getList.mockReturnValue(new Subject());
      enter('berta');

      expect(store.entities()).toEqual([]);
      expect(store.count()).toBe(0);
      expect(store.isLoading()).toBe(true);
    });

    it('forgets the records when the owner leaves, and asks again when they are back', () => {
      const store = setupOwned();

      enter(null);
      expect(store.entities()).toEqual([]);
      expect(store.isLoading()).toBe(false);
      expect(api.getList).toHaveBeenCalledTimes(1);

      enter('ana');
      expect(api.getList).toHaveBeenCalledTimes(2);
      expect(store.entities()).toEqual([note('note-1')]);
    });

    it('forgets the records with autoLoad false too', () => {
      const store = setup({ autoLoad: false, owner: () => () => member() });

      patchState(store, { count: 7 });
      enter('berta');

      expect(store.count()).toBe(0);
      expect(api.getList).not.toHaveBeenCalled();
    });

    it('keeps the records while the owner is the same', () => {
      const record = signal({ id: 'ana', name: 'Ana' });
      const store = setup({ owner: () => () => record().id });

      record.set({ id: 'ana', name: 'Ana Maria' });
      TestBed.tick();

      expect(api.getList).toHaveBeenCalledTimes(1);
      expect(store.entities()).toEqual([note('note-1')]);
    });

    it('drops a list that answers in the session of another owner', () => {
      const answer = new Subject<ListResult<Note>>();

      api.getList.mockReturnValueOnce(answer);
      const store = setupOwned();

      // The answer comes before any effect has seen the change.
      member.set('berta');
      answer.next(page('note-of-ana'));

      expect(store.entities()).toEqual([]);
    });

    it('says nothing when a list fails in the session of another owner', () => {
      const answer = new Subject<ListResult<Note>>();

      api.getList.mockReturnValueOnce(answer);
      const store = setupOwned();

      member.set('berta');
      answer.error({ message: 'broken' });

      expect(store.error()).toBeNull();
      expect(createNotification).not.toHaveBeenCalled();
    });

    describe.each(['berta', null])('when the session is now of %s', next => {
      it.each([
        [
          'getOne',
          (store: ReturnType<typeof setupOwned>) => store.getOne('note-of-ana'),
          undefined,
        ],
        [
          'create',
          (store: ReturnType<typeof setupOwned>) => store.create({ text: 'x' }),
          undefined,
        ],
        [
          'update',
          (store: ReturnType<typeof setupOwned>) => store.update('note-1', { text: 'x' }),
          undefined,
        ],
        ['delete', (store: ReturnType<typeof setupOwned>) => store.delete('note-1'), false],
      ] as const)('%s drops its answer', async (method, call, result) => {
        const answer = new Subject<unknown>();
        const store = setupOwned();

        api[method].mockReturnValue(answer);
        const pending = call(store);

        member.set(next);
        answer.next(note('note-of-ana'));
        answer.complete();

        expect(await pending).toBe(result);
        expect(store.entities()).toEqual([]);
        expect(store.count()).toBe(0);
        expect(store.selectedItemId()).toBeNull();
        expect(createNotification).not.toHaveBeenCalled();
      });

      it('getOne says nothing when it fails', async () => {
        const answer = new Subject<unknown>();
        const store = setupOwned();

        api.getOne.mockReturnValue(answer);
        const pending = store.getOne('note-1');

        member.set(next);
        answer.error({ message: 'broken' });
        await pending;

        expect(createNotification).not.toHaveBeenCalled();
      });
    });

    it.each([
      ['create', (store: ReturnType<typeof setupOwned>) => store.create({ text: 'x' })],
      ['update', (store: ReturnType<typeof setupOwned>) => store.update('note-1', { text: 'x' })],
      ['delete', (store: ReturnType<typeof setupOwned>) => store.delete('note-1')],
    ] as const)(
      '%s reports its failure to its author, and to nobody else',
      async (method, call) => {
        const store = setupOwned();

        const failWith = async (next: string | null) => {
          const answer = new Subject<unknown>();

          enter('ana');
          createNotification.mockClear();
          api[method].mockReturnValue(answer);
          const pending = call(store);

          member.set(next);
          answer.error({ message: 'broken' });
          await pending;
        };

        await failWith('berta');
        expect(createNotification).not.toHaveBeenCalled();

        // The session of Ana expires with the request.
        await failWith(null);
        expect(createNotification).toHaveBeenCalledWith('broken', 'error', {
          groupKey: `notes:${method}`,
        });
      }
    );
  });
});
