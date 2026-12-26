import { computed, inject, Injectable } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { pocketBaseUserProfileStore } from '@plastik/auth/pocketbase/data-access';
import { ecoStoreTenantStore } from '@plastik/eco-store/tenant';
import { filter, firstValueFrom } from 'rxjs';

/**
 * The addresses that the cart needs, as one: those of the member, for a delivery, and those of the
 * cooperative, for a pickup. Each store says how its own ended; what the two mean together is here.
 */
@Injectable({ providedIn: 'root' })
export class CartAddressesService {
  readonly #memberStore = inject(pocketBaseUserProfileStore);
  readonly #tenantStore = inject(ecoStoreTenantStore);
  readonly #isTenantLoaded$ = toObservable(this.#tenantStore.loaded);

  /** The request of those of the cooperative that is on its way, if there is one. */
  #tenantRequest: Promise<void> | null = null;

  /** Those of a member who signed in with the cart open may never have been asked for: that is no wait. */
  readonly #isWaitingForMember = computed(
    () => !this.#memberStore.addressesLoaded() && this.#memberStore.isLoading()
  );

  /** Whether the addresses of the member or those of the cooperative failed to load. */
  readonly hasFailed = computed(
    () => this.#memberStore.hasAddressesError() || this.#tenantStore.hasAddressesError()
  );

  /** Whether both requests have ended, loaded or failed: a failure ends the wait too. */
  readonly areSettled = computed(
    () => this.#memberStore.areAddressesSettled() && this.#tenantStore.areAddressesSettled()
  );

  /** Whether a form can offer them. */
  readonly areReady = computed(
    () => this.#tenantStore.addressesLoaded() && !this.hasFailed() && !this.#isWaitingForMember()
  );

  /** Whether they are still on their way. */
  readonly arePending = computed(() => !this.areReady() && !this.hasFailed());

  /** Asks for both. `areSettled` says when they have ended. */
  load(): void {
    this.#memberStore.getUserAddresses();
    this.#requestTenantAddresses();
  }

  /**
   * Waits for the cooperative and its addresses, and asks for these when nobody has. A guard needs
   * it: guards run before the resolver of the cart, which is what loads the addresses.
   * @returns {Promise<void>} Resolves once they have ended, loaded or failed.
   */
  async whenTenantSettled(): Promise<void> {
    await firstValueFrom(this.#isTenantLoaded$.pipe(filter(Boolean)));

    if (!this.#tenantStore.areAddressesSettled()) await this.#requestTenantAddresses();
  }

  /**
   * Asks again for the ones that failed, and only for those.
   * @returns {Promise<void>} Resolves once they have ended, loaded or failed again.
   */
  async retryFailed(): Promise<void> {
    const requests: Promise<void>[] = [];

    if (this.#memberStore.hasAddressesError()) requests.push(this.#memberStore.getUserAddresses());
    if (this.#tenantStore.hasAddressesError()) requests.push(this.#requestTenantAddresses());

    await Promise.all(requests);
  }

  /**
   * Asks for those of the cooperative, or joins the request on its way.
   * A second one would cancel the first, and whoever waits for it would go on without the addresses.
   * @returns {Promise<void>} Resolves once the request has ended, loaded or failed.
   */
  #requestTenantAddresses(): Promise<void> {
    this.#tenantRequest ??= this.#tenantStore.getTenantAddresses().finally(() => {
      this.#tenantRequest = null;
    });

    return this.#tenantRequest;
  }
}
