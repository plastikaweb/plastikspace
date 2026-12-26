import {
  updateState,
  withDevtools,
  withDevToolsStub,
  withImmutableState,
} from '@angular-architects/ngrx-toolkit';
import { computed, effect, inject, isDevMode } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { signalStore, withComputed, withHooks, withMethods, withProps } from '@ngrx/signals';
import { TranslateService } from '@ngx-translate/core';
import { isAbortedRequest } from '@plastik/core/api-pocketbase';
import { FormSelectOption, LocalizedFields } from '@plastik/core/entities';
import {
  EcoStoreTenant,
  EcoStoreTenantAddress,
  EcoStoreTenantLogisticsDeliveryOption,
  EcoStoreTenantLogisticsDeliveryType,
  SlotDays,
  TimeRange,
} from '@plastik/eco-store/entities';
import { CountdownService } from '@plastik/shared/countdown/util';
import { isEmpty, isNil } from '@plastik/shared/objects';
import { lastValueFrom, timer } from 'rxjs';
import { map } from 'rxjs/operators';
import { injectIsBuildTimeRender } from './eco-store-build-time-render';
import { deliveryCost } from './eco-store-delivery-cost';
import { EcoStoreTenantAddressService } from './eco-store-tenant-address.service';
import { EcoStoreTenantBaseService } from './eco-store-tenant-base.service';
import { getTenantNextOpenDate, getTenantWindowStatus } from '@plastik/eco/util';
import { formatTenantAddresses, isShippingMethodConfigured } from './eco-store-tenant.utils';

export interface EcoStoreTenantState {
  tenant: EcoStoreTenant | null;
  loaded: boolean;
  addresses: EcoStoreTenantAddress[];
  addressesLoaded: boolean;
  /** The last request of the addresses failed, and no other has started since. */
  hasAddressesError: boolean;
}

const initialState: EcoStoreTenantState = {
  tenant: null,
  loaded: false,
  addresses: [],
  addressesLoaded: false,
  hasAddressesError: false,
};

export const ecoStoreTenantStore = signalStore(
  { providedIn: 'root' },
  isDevMode() ? withDevtools('tenant') : withDevToolsStub('tenant'),
  withImmutableState<EcoStoreTenantState>(initialState),
  withProps(() => ({
    _tenantAddressService: inject(EcoStoreTenantAddressService),
    _tenantService: inject(EcoStoreTenantBaseService),
    _translateService: inject(TranslateService),
    _countdownService: inject(CountdownService),
    _isBuildTimeRender: injectIsBuildTimeRender(),
  })),
  withComputed(store => {
    const nowSignal = toSignal(timer(0, 1000).pipe(map(() => new Date())), {
      initialValue: new Date(),
    });

    const currentLang = toSignal(
      store._translateService.onLangChange.pipe(map(event => event.lang)),
      {
        initialValue:
          store._translateService.getCurrentLang() ||
          store._translateService.getFallbackLang() ||
          '',
      }
    );

    return {
      _now: nowSignal,
      _currentLang: currentLang,
      closedReasonTranslated: computed(() => {
        const currentTenant = store.tenant();

        if (!currentTenant) {
          return null;
        }

        const { closedReason, closed: isClosed } = currentTenant;

        if (!isClosed) {
          return null;
        }

        const lang = currentLang();

        return closedReason?.[lang] || null;
      }),

      tenantLegalAddress: computed(() => {
        const currentTenant = store.tenant();

        if (!currentTenant) {
          return {} as EcoStoreTenantAddress;
        }

        const { id, name, address, city, zip, phone } = currentTenant;

        return {
          id,
          name,
          address,
          city,
          zip,
          phone,
        };
      }),

      /** Whether the request of the addresses has ended, loaded or failed. */
      areAddressesSettled: computed(() => store.addressesLoaded() || store.hasAddressesError()),

      is24h: computed(() => !store.tenant()?.logisticsConfig?.orderWindow?.enabled),

      tenantAddressesContacts: computed(() => formatTenantAddresses(store.addresses())),
      tenantDescriptionTranslated: computed(() => {
        const currentTenant = store.tenant();

        if (!currentTenant) {
          return null;
        }

        const lang = currentLang();

        return currentTenant.description?.[lang] || null;
      }),
    };
  }),
  withComputed(store => ({
    storeStatus: computed(() => getTenantWindowStatus(store.tenant(), store._now())),
  })),
  withComputed(store => ({
    nextOpenDate: computed(() =>
      getTenantNextOpenDate(store.tenant(), store._now(), store.storeStatus())
    ),

    isStoreOpen: computed(() => {
      const status = store.storeStatus();

      return status === 'OPEN' || status === 'CLOSING_SOON';
    }),
  })),
  withComputed(store => ({
    _nextOpenCountdown: computed(() => {
      return store._countdownService.createCountdown(() => store.nextOpenDate());
    }),
  })),
  withComputed(store => ({
    nextOpenCountdownSegments: computed(() => {
      const text = store._nextOpenCountdown().text();

      return text
        ? text
            .split(/(:)/)
            .filter(Boolean)
            .map(segment => segment.trim())
        : [];
    }),
  })),
  withComputed(store => ({
    /**
     * Checks if shipping is fully available based on tenant configuration.
     * Respects the 'closed' manual override flag on each delivery option.
     * An enabled pickup may have its times in the addresses: when these failed to load it counts as
     * available, because nobody knows that it is not.
     */
    isShippingAvailable: computed(() => {
      const currentTenant = store.tenant();
      const options = currentTenant?.logisticsConfig?.options;

      if (!options) return false;

      if (
        store.hasAddressesError() &&
        options.some(option => option?.type === 'pickup' && option.enabled)
      ) {
        return true;
      }

      return ['pickup' as const, 'delivery' as const].some(type =>
        isShippingMethodConfigured(type, options, store.addresses())
      );
    }),
  })),
  withMethods(store => ({
    async getTenant() {
      updateState(store, `[tenant] get tenant in process`, { loaded: false });

      // At build time the host is `localhost`, no tenant: asking PocketBase tied every build to
      // the hosted instance, and a slow answer timed the prerender out (TECH-18). The tenant stays
      // unloaded, as when that request failed, and the browser loads it.
      if (store._isBuildTimeRender) {
        return;
      }

      try {
        await store._tenantService.loadTenant();
        updateState(store, `[tenant] get tenant success`, {
          tenant: store._tenantService.tenant(),
          loaded: true,
        });
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'eco-store.error.getTenant';

        updateState(store, `[tenant] get tenant failed ${errorMessage}`, {
          tenant: null,
          loaded: false,
        });
      }
    },

    async getTenantAddresses(): Promise<void> {
      try {
        updateState(store, `[tenant] loading addresses`, {
          addressesLoaded: false,
          hasAddressesError: false,
        });

        const addresses = await lastValueFrom(
          store._tenantAddressService.getFullList({
            filter: `tenant ="${store.tenant()?.id}" && active = true`,
          })
        );

        updateState(store, `[tenant] addresses loaded`, {
          addresses: addresses || [],
          addressesLoaded: true,
          loaded: true,
        });
      } catch (error) {
        // A newer request took the place of this one, and it says how the addresses ended.
        if (isAbortedRequest(error)) return;

        // The cooperative stays loaded: the prices and the opening hours do not come from its addresses.
        updateState(store, `[tenant] addresses load failed ${error}`, {
          addressesLoaded: false,
          hasAddressesError: true,
        });
      }
    },

    getTenantDeliveryOption(
      type: EcoStoreTenantLogisticsDeliveryType
    ): EcoStoreTenantLogisticsDeliveryOption | null {
      const tenant = store.tenant();

      if (!tenant) return null;

      // The cart amounts read this on every page, so settings written by hand must not make it throw.
      const options = tenant.logisticsConfig?.options;
      const option = Array.isArray(options) ? options.find(option => option?.type === type) : null;

      return option?.enabled ? option : null;
    },

    _getDeliverySlotsRecord(): Record<SlotDays, TimeRange[]> | null {
      return this.getTenantDeliveryOption('delivery')?.slots || null;
    },

    _getPickupSlotsRecord(addressId: string | null): Record<SlotDays, TimeRange[]> | null {
      const pickupOption = store
        .tenant()
        ?.logisticsConfig?.options?.find(
          (option: EcoStoreTenantLogisticsDeliveryOption) => option.type === 'pickup'
        );

      if (!pickupOption?.enabled) return null;

      let addressSlots = store.addresses().find(address => address.id === addressId)?.slots || null;

      if (isEmpty(addressSlots) || isNil(addressSlots)) {
        addressSlots = pickupOption.slots || null;
      }

      return addressSlots;
    },

    getTenantDeliveryOptionSlotsDays(
      type: EcoStoreTenantLogisticsDeliveryType,
      addressId: string | null = null
    ): FormSelectOption[] {
      const slots =
        type === 'delivery'
          ? this._getDeliverySlotsRecord()
          : this._getPickupSlotsRecord(addressId);

      return slots
        ? Object.keys(slots).map(day => ({
            label: day,
            value: day,
          }))
        : [];
    },

    getTenantDeliveryOptionSlotsTimes(
      type: EcoStoreTenantLogisticsDeliveryType,
      day: SlotDays,
      addressId: string | null = null
    ): FormSelectOption[] {
      const slots =
        type === 'delivery'
          ? this._getDeliverySlotsRecord()
          : this._getPickupSlotsRecord(addressId);

      return slots?.[day]
        ? slots[day].map(slot => ({
            label: slot,
            value: slot,
          }))
        : [];
    },

    getTenantDeliveryOptionCost(type: EcoStoreTenantLogisticsDeliveryType, amount: number): number {
      return deliveryCost(this.getTenantDeliveryOption(type), amount);
    },

    getTenantDeliveryPriceTiers() {
      const deliveryOption = this.getTenantDeliveryOption('delivery');

      return deliveryOption?.tiers || [];
    },

    getTenantDeliveryInstructions(type: EcoStoreTenantLogisticsDeliveryType = 'pickup') {
      const tenant = store.tenant();

      if (!tenant) return '';

      const currentLanguage = store._translateService.getCurrentLang() ?? '';
      const translateInstructions = (instructions: string | LocalizedFields<string>) =>
        typeof instructions === 'string'
          ? instructions
          : store._translateService.instant(
              (instructions as LocalizedFields<string>)[currentLanguage] || ''
            );

      if (type === 'pickup') {
        const instructions =
          tenant.logisticsConfig?.options?.find(option => option.type === type)?.instructions || '';

        return translateInstructions(instructions);
      }

      if (type === 'delivery') {
        const instructions =
          tenant.logisticsConfig?.options?.find(option => option.type === 'delivery')
            ?.instructions || '';

        return translateInstructions(instructions);
      }
    },

    getTiersOrInstructions(
      type: EcoStoreTenantLogisticsDeliveryType = 'pickup',
      addressId: string | null = null
    ) {
      const tenant = store.tenant();

      if (!tenant) return null;

      const deliveryOption = tenant.logisticsConfig?.options?.find(option => option.type === type);

      if (!deliveryOption?.enabled) return null;

      // 1. Max priority: address specific configuration (only Pickup)
      if (type === 'pickup' && addressId) {
        const address = store.addresses().find(addr => addr.id === addressId);

        if (address) {
          if (address.slots && !isEmpty(address.slots)) {
            return { type: 'slots', slots: address.slots };
          }
          // Check address instructions
          if (address.instructions) {
            return {
              type: 'instructions',
              instructions: this.getTenantDeliveryInstructions(type),
            };
          }
        }
      }

      // 2. Fallback: Global configuration (applicable to Delivery and Pickup without own configuration)
      if (deliveryOption.slots && !isEmpty(deliveryOption.slots)) {
        return { type: 'slots', slots: deliveryOption.slots };
      }

      if (deliveryOption.instructions) {
        return {
          type: 'instructions',
          instructions: this.getTenantDeliveryInstructions(type),
        };
      }

      // 3. If nothing is configured
      return null;
    },

    /**
     * Returns only fully configured shipping methods.
     * Filters out enabled methods that lack proper configuration:
     * - Pickup: Must have slots/instructions at tenant level OR in at least one address
     * - Delivery: Must have slots configured (slots are required for delivery scheduling)
     * @returns {EcoStoreTenantLogisticsDeliveryType[]} Array of available, fully configured shipping method types
     */
    getTenantAvailableShippingMethods(): EcoStoreTenantLogisticsDeliveryType[] {
      const tenant = store.tenant();
      const options = tenant?.logisticsConfig?.options;

      if (!options) return [];

      return (['pickup', 'delivery'] as EcoStoreTenantLogisticsDeliveryType[]).filter(type =>
        isShippingMethodConfigured(type, options, store.addresses())
      );
    },
  })),
  withHooks({
    onInit(store) {
      effect(() => {
        const tenant = store._tenantService.tenant();

        if (tenant) {
          updateState(store, '[tenant] service signal updated', {
            tenant,
            loaded: true,
          });
        }
      });
    },
  })
);
