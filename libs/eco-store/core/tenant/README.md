# @plastik/eco-store/core/tenant

![Nx](https://img.shields.io/badge/nx-143055?style=for-the-badge&logo=nx&logoColor=white)
![Angular](https://img.shields.io/badge/angular-%23DD0031.svg?style=for-the-badge&logo=angular&logoColor=white)

- [@plastik/eco-store/core/tenant](#plastikeco-storecoretenant)
  - [Description](#description)
  - [Architecture](#architecture)
    - [Services](#services)
    - [Delivery cost](#delivery-cost)
    - [Factory](#factory)

## Description

This library handles **multi-tenancy resolution** for the Eco-Store application. It is responsible for identifying the current tenant (client) based on the
execution context (e.g., subdomain, environment) and providing the tenant configuration to the rest of the application.

## Architecture

It uses a strategy pattern to resolve the tenant ID, which is then used to filter data (like products) for the specific storefront.

### Services

- **`ecoStoreTenantStore`**: A signal store that manages the tenant state and provides derived configuration.
  - It handles **fetching the tenant** from the `EcoStoreTenantBaseService`.
  - It manages **tenant-specific addresses** via `getTenantAddresses()`, which loads addresses from `EcoStoreTenantAddressService`.
  - It provides **computed selectors**:
    - `storeStatus`: Calculates the current window status (`OPEN`, `CLOSED`, `OPENING_SOON`, `CLOSING_SOON`, etc) using a timer that ticks every second.
    - `nextOpenDate`: Returns the next opening date or the next closing date (when `CLOSING_SOON` is active) to support urgency countdowns.
    - `isStoreOpen`: Returns `true` if the status is either `OPEN` or `CLOSING_SOON`.
    - `isShippingAvailable`: Checks if at least one shipping method (pickup or delivery) is fully configured and enabled.
    - `tenantLegalAddress`: Returns the tenant's legal/registered address.
    - `tenantAddressesContacts`: Returns tenant addresses formatted as `UserContact[]`, sorted with default address first.
  - It provides **helper methods** for logistics configuration:
    - `getTenantAvailableShippingMethods()`: Returns an array of fully configured and enabled shipping method types (`pickup`, `delivery`).
    - `getTenantDeliveryOptionSlotsDays()` and `getTenantDeliveryOptionSlotsTimes()`: Support both delivery and pickup slots (pickup requires `addressId`).
    - `getTenantDeliveryOptionCost()`: Delivery cost of an amount with VAT, worked out by `deliveryCost()` (see [Delivery cost](#delivery-cost)).
    - `getTenantDeliveryPriceTiers()`: Returns delivery price tiers for progress indicators.
    - `getTiersOrInstructions()`: Returns the applicable logistics configuration (slots or instructions) for a given method and address.
- **`EcoStoreTenantBaseService`**: Abstract base class defining the contract for tenant resolution.
  - It provides the core logic for **resolving the tenant slug** and loading it from the backend.
- **`EcoStoreTenantService`**: Standard implementation that resolves the tenant slug from the **URL subdomain**
  (e.g., `tenant-name.eco-store.com` -> `tenant-name`).

### Delivery cost

- **`deliveryCost(option, amount)`**: What a cooperative charges to deliver an order, for the products with VAT rounded to the cent.
  - The highest tier that the amount reaches sets the cost, whatever the order of the list. Below every tier, or without tiers, the `cost` of the option does, and without one it is 0.
  - A setting that cannot be read does not stop the calculation: a tier without a readable `min` is skipped, and a cost that is not a positive number is 0.
    The shipping step, which draws the same settings, does not tolerate one yet (BUG-029).
  - `delivery-cost.cases.json` holds its cases. The PocketBase hook that stores the order has to charge the same.
- **`roundToCents(amount)`**: Rounds an amount to the cent, without the error of adding and multiplying decimals.

### Factory

- **`provideEcoStoreTenant`**: A provider configuration that dynamically injects the correct `EcoStoreTenantBaseService` implementation.
  The service is then typically used within an `APP_INITIALIZER` to load the tenant before app startup.
