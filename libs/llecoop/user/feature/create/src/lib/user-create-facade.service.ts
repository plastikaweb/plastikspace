import { computed, inject, Injectable } from '@angular/core';
import { VIEW_CONFIG } from '@plastik/core/cms-layout/data-access';
import { DetailItemViewFacade } from '@plastik/core/detail-edit-view';
import { LlecoopUser } from '@plastik/llecoop/entities';
import { llecoopUserStore } from '@plastik/llecoop/user/data-access';
import { StoreNotificationService } from '@plastik/shared/notification/data-access';
import { userFeatureCreateFormConfig } from './user-feature-create-form.config';

@Injectable({
  providedIn: 'root',
})
export class LlecoopUserCreateFacadeService implements DetailItemViewFacade<LlecoopUser> {
  readonly #store = inject(llecoopUserStore);
  readonly #view = inject(VIEW_CONFIG)().filter(view => view.name === 'user')[0];
  readonly #storeNotificationService = inject(StoreNotificationService);

  readonly viewConfig = computed(() => ({
    ...this.#view,
    title: 'Afegir usuari',
  }));

  formConfig = userFeatureCreateFormConfig();

  onSubmit(userData: Pick<LlecoopUser, 'email'>): void {
    if (this.#store.entities().some((user: LlecoopUser) => user.email === userData.email)) {
      this.#storeNotificationService.create(
        `El correu electrònic ${userData.email} ja està en la llista d'usuaris`,
        'error'
      );

      return;
    }
    this.#store.create({ item: userData });
  }
}
