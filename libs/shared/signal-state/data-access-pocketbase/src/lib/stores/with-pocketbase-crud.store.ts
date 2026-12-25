import { updateState, withDevtools, withDevToolsStub } from '@angular-architects/ngrx-toolkit';
import { isDevMode, Type } from '@angular/core';
import { signalStoreFeature, SignalStoreFeature, withMethods } from '@ngrx/signals';
import { EntityState, removeEntity, updateEntity } from '@ngrx/signals/entities';
import { DataCrud } from '@plastik/core/api-base';
import { BasePocketBaseEntity, IdType } from '@plastik/core/entities';
import { ClientResponseError, ListResult, RecordOptions } from 'pocketbase';
import { firstValueFrom } from 'rxjs';
import { PocketBaseGetListState, PocketBaseListParams } from '../pocketbase-store.types';
import { withPocketBaseGetOneFeature, withPocketBaseListFeature } from '../pocketbase.features';

/**
 * @description Store feature for full CRUD operations with PocketBase. Use this when you need complete create, read, update, delete functionality.
 * @template {BasePocketBaseEntity<IdType<T>>} T - The entity type.
 * @template {DataCrud<T, ListResult<T>, PocketBaseListParams>} S - The service type.
 * @param {object} root0 - Configuration object.
 * @param {string} root0.featureName - The name of the feature for DevTools.
 * @param {Type<S>} root0.dataServiceType - The service type for data operations.
 * @param {Partial<PocketBaseGetListState>} root0.customInitialState - Custom initial state for the store.
 * @param {boolean | ((store: unknown) => boolean | (() => boolean))} root0.autoLoad - Whether to auto load the data.
 * @param {() => () => string | null} root0.owner - A factory (it may inject) of the reader of whose records these are. When its value changes the store forgets them.
 * @returns {SignalStoreFeature} A signal store feature with CRUD operations.
 */
export function withPocketBaseCrud<
  T extends BasePocketBaseEntity,
  S extends DataCrud<T, ListResult<T>, PocketBaseListParams>,
>({
  featureName,
  dataServiceType,
  customInitialState,
  autoLoad = true,
  owner,
}: {
  featureName: string;
  dataServiceType: Type<S>;
  customInitialState?: Partial<PocketBaseGetListState>;
  autoLoad?: boolean | ((store: unknown) => boolean | (() => boolean));
  owner?: () => () => string | null;
}) {
  return signalStoreFeature(
    isDevMode() ? withDevtools(featureName) : withDevToolsStub(featureName),
    withPocketBaseListFeature<T, S>({
      featureName,
      dataServiceType,
      customInitialState,
      autoLoad,
      owner,
    }),
    withPocketBaseGetOneFeature<T, S>({ featureName }),

    withMethods(store => {
      return {
        /**
         * @description Create a new record in PocketBase and update the local entity store.
         * @param {Partial<T>} record - The record data.
         * @param {RecordOptions} options - Optional PocketBase record options.
         * @param { {success: boolean, error: boolean } } showNotification - Whether to show notifications.
         * @returns {Promise<T | void>} The created record, or nothing if it fails or the owner has changed.
         */
        async create(
          record: Partial<T>,
          options?: RecordOptions,
          showNotification = { success: true, error: true }
        ): Promise<T | void> {
          const session = store._syncOwner();

          updateState(store, `[${featureName}] create`);
          try {
            const createdItem = await firstValueFrom(store._apiService.create(record, options));

            if (store._syncOwner() !== session) return;

            updateState(
              store,
              `[${featureName}] create success`,
              (state: EntityState<T> & PocketBaseGetListState) => {
                const newEntityMap = {
                  ...state.entityMap,
                  [createdItem.id as string]: createdItem as T,
                };
                const newIds = [...state.ids, createdItem.id as string] as string[];

                // Re-sort ids based on current sort config to maintain UI consistency
                const { active, direction } = state.sort;

                newIds.sort((id1, id2) => {
                  const entityA = newEntityMap[id1];
                  const entityB = newEntityMap[id2];

                  if (!entityA || !entityB) return 0;

                  const valA = entityA[active as keyof T];
                  const valB = entityB[active as keyof T];

                  if (valA < valB) return direction === 'asc' ? -1 : 1;
                  if (valA > valB) return direction === 'asc' ? 1 : -1;

                  return 0;
                });

                return {
                  ...state,
                  ids: newIds,
                  entityMap: newEntityMap,
                  count: state.count + 1,
                };
              }
            );

            if (showNotification.success) {
              store._notificationService.create(`${featureName}.create.success`, 'success', {
                groupKey: `${featureName}:create`,
              });
            }

            return createdItem;
          } catch (error) {
            if (store._hasAnotherOwner(session)) return;

            const message = (error as ClientResponseError).message ?? `${featureName}.create.error`;

            if (showNotification.error) {
              store._notificationService.create(message, 'error', {
                groupKey: `${featureName}:create`,
              });
            }
          }
        },

        /**
         * @description Update an existing record in PocketBase and update the local entity store.
         * @param {IdType<T>} id - The record ID.
         * @param {Partial<T>} record - The record data.
         * @param {RecordOptions} options - Optional PocketBase record options.
         * @param { {success: boolean, error: boolean } } showNotification - Whether to show notifications.
         * @returns {Promise<T | void>} The updated record, or nothing if it fails or the owner has changed.
         */
        async update(
          id: IdType<T>,
          record: Partial<T>,
          options?: RecordOptions,
          showNotification = { success: true, error: true }
        ): Promise<T | void> {
          const session = store._syncOwner();

          updateState(store, `[${featureName}] update`);
          try {
            const updatedItem = await firstValueFrom(store._apiService.update(id, record, options));

            if (store._syncOwner() !== session) return;

            if (updatedItem) {
              updateState(
                store,
                `[${featureName}] update success`,
                updateEntity({
                  id: updatedItem.id || id,
                  changes: updatedItem,
                })
              );
            }
            if (showNotification.success) {
              store._notificationService.create(`${featureName}.update.success`, 'success', {
                groupKey: `${featureName}:update`,
              });
            }

            return updatedItem as T;
          } catch (error) {
            if (store._hasAnotherOwner(session)) return;

            const message = (error as ClientResponseError).message ?? `${featureName}.update.error`;

            if (showNotification.error) {
              store._notificationService.create(message, 'error', {
                groupKey: `${featureName}:update`,
              });
            }
          }
        },

        /**
         * @description Delete a record from PocketBase and remove it from the local entity store.
         * @param {IdType<T>} id - The record ID.
         * @param { {success: boolean, error: boolean } } showNotification - Whether to show notifications.
         * @returns {Promise<boolean>} True if the record was deleted and the owner is still the same.
         */
        async delete(
          id: IdType<T>,
          showNotification = { success: true, error: true }
        ): Promise<boolean> {
          const session = store._syncOwner();

          updateState(store, `[${featureName}] delete`);
          try {
            await firstValueFrom(store._apiService.delete(id));

            if (store._syncOwner() !== session) return false;

            updateState(store, `[${featureName}] delete success`, removeEntity(id), {
              count: Math.max(0, store.count() - 1),
              selectedItemId: store.selectedItemId() === id ? null : store.selectedItemId(),
            });
            if (showNotification.success) {
              store._notificationService.create(`${featureName}.delete.success`, 'success', {
                groupKey: `${featureName}:delete`,
              });
            }

            return true;
          } catch (error) {
            if (store._hasAnotherOwner(session)) return false;

            const message = (error as ClientResponseError).message ?? `${featureName}.delete.error`;

            if (showNotification.error) {
              store._notificationService.create(message, 'error', {
                groupKey: `${featureName}:delete`,
              });
            }

            return false;
          }
        },
      };
    })
  );
}
