import { updateState, withImmutableState } from '@angular-architects/ngrx-toolkit';
import { computed, effect, inject, Type, untracked } from '@angular/core';
import { tapResponse } from '@ngrx/operators';
import {
  signalStoreFeature,
  SignalStoreFeature,
  type,
  withComputed,
  withHooks,
  withMethods,
  withProps,
} from '@ngrx/signals';
import {
  EntityState,
  removeAllEntities,
  setAllEntities,
  setEntity,
  withEntities,
} from '@ngrx/signals/entities';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { DataGet, DataGetList } from '@plastik/core/api-base';
import { BasePocketBaseEntity, IdType } from '@plastik/core/entities';
import { StoreNotificationService } from '@plastik/shared/notification/data-access';
import { areObjectEntriesEqual } from '@plastik/shared/objects';
import { ClientResponseError, ListResult } from 'pocketbase';
import { distinctUntilChanged, EMPTY, firstValueFrom, map, pipe, skipWhile, switchMap } from 'rxjs';
import {
  initialGetListState,
  PocketBaseGetListState,
  PocketbaseGetOne,
  PocketBaseListParams,
} from './pocketbase-store.types';
import { withPocketBaseParamsFeature } from './stores/with-pocketbase-params.store';

/**
 * @description Store feature for list operations with PocketBase.
 * Use this when you only need to display a list of items.
 * @template T - The entity type.
 * @template S - The service type.
 * @param { object } root0 - Configuration object.
 * @param { string } root0.featureName - The name of the feature for DevTools.
 * @param { Type<S> } root0.dataServiceType - The service type for data operations.
 * @param { Partial<PocketBaseGetListState> } root0.customInitialState - The initial custom state.
 * @param { boolean | ((store: unknown) => boolean | (() => boolean)) } root0.autoLoad - Whether to load the list, or a factory that returns it or a signal of it.
 * @param { () => () => string | null } root0.owner - A factory (it may inject) of the reader of whose records these are. When its value changes the store forgets them.
 * @returns { SignalStoreFeature } A signal store feature with list operations.
 */
export function withPocketBaseListFeature<
  T extends BasePocketBaseEntity,
  S extends DataGetList<T, ListResult<T>>,
>({
  featureName,
  dataServiceType,
  customInitialState = {},
  autoLoad = true,
  owner,
}: {
  featureName: string;
  dataServiceType: Type<S>;
  customInitialState?: Partial<PocketBaseGetListState>;
  autoLoad?: boolean | ((store: unknown) => boolean | (() => boolean));
  owner?: () => () => string | null;
}) {
  const defaultState = initialGetListState(customInitialState);

  return signalStoreFeature(
    withImmutableState<PocketBaseGetListState>({
      ...defaultState,
    }),
    withPocketBaseParamsFeature({ featureName, customInitialState }),
    withEntities<T>(),
    withProps(() => ({
      _apiService: inject(dataServiceType),
      _notificationService: inject(StoreNotificationService),
      _owner: owner?.() ?? (() => null),
    })),
    withComputed(({ pagination, sort, filter }) => ({
      formattedParams: computed(() => {
        const sortConfig = sort();
        const filterEntries = Object.entries(filter())
          .filter(([, value]) => value != null && value !== '')
          .map(([key, value]) => `${key}='${value}'`);

        return {
          sort: sortConfig.direction === 'desc' ? `-${sortConfig.active}` : sortConfig.active,
          ...pagination(),
          ...(filterEntries.length > 0 ? { filter: filterEntries.join(' && ') } : {}),
        };
      }),
      getPagination: computed<{ page: number; perPage: number }>(() => {
        return {
          page: ((pagination().page ?? defaultState.pagination.page) || 1) - 1,
          perPage: pagination().perPage ?? defaultState.pagination.perPage ?? 20,
        };
      }),
    })),

    withMethods(store => {
      let currentOwner = untracked(store._owner);
      let session = 0;

      return {
        /**
         * @description Forgets the records when they belong to an earlier owner. Effects run too late
         * for a guard, a resolver or a late answer, so whoever reads or writes records calls it first.
         * @returns {number} The number of the session: a request whose number has changed is stale.
         */
        _syncOwner(): number {
          const newOwner = untracked(store._owner);

          if (newOwner !== currentOwner) {
            currentOwner = newOwner;
            session++;
            updateState(store, `[${featureName}] owner changed`, removeAllEntities(), {
              count: 0,
              error: null,
              isLoading: false,
            });
          }

          return session;
        },
      };
    }),

    withMethods(store => ({
      /**
       * @description Whether somebody else is here since a request started. When its owner has only left (an expired
       * session, say) there is nobody else, and they still have to hear that what they asked for has failed.
       * @param {number} session The number that `_syncOwner` gave when the request started.
       * @returns {boolean} True when the records are now of another owner.
       */
      _hasAnotherOwner(session: number): boolean {
        return store._syncOwner() !== session && untracked(store._owner) !== null;
      },
    })),

    withMethods(store => {
      return {
        getItemById: (id: IdType<T>) => store.entityMap()[id],
        getList: rxMethod<{ params: ReturnType<typeof store.formattedParams> } | null>(
          pipe(
            skipWhile(request => request === null),
            map(request => ({ params: request?.params ?? null, session: store._syncOwner() })),
            distinctUntilChanged(
              (prev, curr) =>
                prev.session === curr.session &&
                areObjectEntriesEqual(prev.params ?? {}, curr.params ?? {})
            ),
            switchMap(({ params, session }) => {
              if (!params) {
                // The request on its way, if any, has just been cancelled.
                updateState(store, `[${featureName}] getList off`, { isLoading: false });

                return EMPTY;
              }

              updateState(store, `[${featureName}] getList`, { isLoading: true, error: null });

              return store._apiService.getList(params).pipe(
                tapResponse<ListResult<T>, ClientResponseError>({
                  next: result => {
                    if (store._syncOwner() !== session) return;

                    updateState(
                      store,
                      `[${featureName}] getList success`,
                      setAllEntities(result.items, {
                        selectId: entity => entity.id || '',
                      }),
                      {
                        count: result.totalItems,
                        isLoading: false,
                      }
                    );
                  },
                  error: error => {
                    if (store._syncOwner() !== session) return;

                    const message = error.message ?? `${featureName}.list.error`;

                    updateState(store, `[${featureName}] getList error`, {
                      isLoading: false,
                      error: message,
                    });
                    store._notificationService.create(message, 'error', {
                      groupKey: `${featureName}:list`,
                    });
                  },
                })
              );
            })
          )
        ),
      };
    }),

    withHooks({
      onInit: store => {
        if (owner) {
          effect(() => {
            store._owner();
            untracked(() => store._syncOwner());
          });
        }

        const evalAutoLoad = typeof autoLoad === 'function' ? autoLoad(store) : autoLoad;

        if (evalAutoLoad === false) return;

        store.getList(
          computed(() => {
            // Another owner asks for their own list, with the same parameters.
            store._owner();
            const isOn = typeof evalAutoLoad === 'function' ? evalAutoLoad() : evalAutoLoad;

            return isOn ? { params: store.formattedParams() } : null;
          })
        );
      },
    })
  );
}

/**
 * @description Store feature for single item operations with PocketBase.
 * Use this when you only need to display a single item.
 * @template T - The entity type.
 * @template S - The service type.
 * @param {object} root0 - Configuration object.
 * @param {string} root0.featureName - The name of the feature for DevTools.
 * @returns {SignalStoreFeature} A signal store feature with single item operations.
 */
export function withPocketBaseGetOneFeature<
  T extends BasePocketBaseEntity,
  S extends DataGet<T, ListResult<T>, PocketBaseListParams>,
>({ featureName }: { featureName: string }) {
  return signalStoreFeature(
    {
      props: type<{
        _apiService: S;
        _notificationService: StoreNotificationService;
      }>(),
      state: type<EntityState<T>>(),
      methods: type<{ _syncOwner(): number }>(),
    },
    withImmutableState<PocketbaseGetOne<T>>({ selectedItemId: null as IdType<T> | null }),
    withMethods(store => {
      return {
        async getOne(id: IdType<T>): Promise<void> {
          const session = store._syncOwner();

          updateState(store, `[${featureName}] getOne`);
          const result = await firstValueFrom(store._apiService.getOne(id)).catch(() => null);

          if (store._syncOwner() !== session) return;

          if (!result) {
            store._notificationService.create(`${featureName}.getOne.notFound`, 'error', {
              groupKey: `${featureName}:getOne`,
            });

            return;
          }

          updateState(
            store,
            `[${featureName}] getOne success`,
            setEntity(result, {
              selectId: entity => entity.id || '',
            }),
            {
              selectedItemId: result.id as IdType<T>,
            }
          );
        },
      };
    })
  );
}
