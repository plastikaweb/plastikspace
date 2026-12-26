import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  Injector,
  runInInjectionContext,
  signal,
  untracked,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';
import { TranslatePipe } from '@ngx-translate/core';
import { pocketBaseUserProfileStore } from '@plastik/auth/pocketbase/data-access';
import { EcoStoreCartState, ecoStoreCartStore } from '@plastik/eco-store/cart/data-access';
import { EcoStoreHeroHeaderComponent } from '@plastik/eco-store/hero-header';
import { ecoStoreTenantStore } from '@plastik/eco-store/tenant';
import { SharedFormFeatureModule } from '@plastik/shared/form';

import { AddressSelectorFormlyModule } from '@plastik/shared/form/address-selector';
import { CustomLabelFormlyModule } from '@plastik/shared/form/custom-label';
import { ShippingMethodSelectorFormlyModule } from '@plastik/shared/form/shipping-method-selector';
import { TextFormlyModule } from '@plastik/shared/form/text';
import { CartAddressesService } from '../../cart-addresses/cart-addresses.service';
import { CartOrderPriceSlotsComponent } from '../../ui/cart-order-price-slots/cart-order-price-slots.component';
import { EcoStorePriceSummaryComponent } from '@plastik/eco-store/price-summary';
import { getCartShippingFormConfig } from './form/cart-shipping-form.config';

@Component({
  selector: 'eco-cart-shipping',
  imports: [
    MatRadioModule,
    MatIconModule,
    MatButtonModule,
    MatInputModule,
    MatSelectModule,
    SharedFormFeatureModule,
    ShippingMethodSelectorFormlyModule,
    TextFormlyModule,
    CustomLabelFormlyModule,
    AddressSelectorFormlyModule,
    EcoStorePriceSummaryComponent,
    EcoStoreHeroHeaderComponent,
    CartOrderPriceSlotsComponent,
    TranslatePipe,
  ],
  templateUrl: './cart-shipping.component.html',
  styleUrl: './cart-shipping.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CartShippingComponent {
  readonly #injector = inject(Injector);
  readonly #addresses = inject(CartAddressesService);
  protected readonly cartStore = inject(ecoStoreCartStore);
  protected readonly userProfileStore = inject(pocketBaseUserProfileStore);
  protected readonly tenantStore = inject(ecoStoreTenantStore);
  protected readonly formValid = signal(false);

  /** Whether the form has nothing to show yet, and its skeleton stands in for it. */
  protected readonly isFormLoading = computed(
    () => this.cartStore.isAwaitingFirstSync() || this.#addresses.arePending()
  );

  /** The fields read the addresses when they are built, so they are built again once these load. */
  protected readonly formConfig = computed(() =>
    this.#addresses.areReady()
      ? untracked(() => runInInjectionContext(this.#injector, getCartShippingFormConfig))
      : null
  );

  protected readonly isSubmitAvailable = computed(
    () => this.cartStore.canOrder() && this.#addresses.areReady() && this.formValid()
  );

  protected readonly model = computed(() => {
    return {
      method: this.cartStore.method(),
      address: this.cartStore.address(),
      day: this.cartStore.day(),
      time: this.cartStore.time(),
    } as Partial<EcoStoreCartState>;
  });

  onChange(event: Partial<EcoStoreCartState>): void {
    this.cartStore.updateLogistics(event);
  }

  onFormValidChange(isValid: boolean): void {
    this.formValid.set(isValid);
  }
}
