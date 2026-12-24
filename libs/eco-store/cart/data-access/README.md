# eco-store-cart-data-access

![Nx](https://img.shields.io/badge/nx-143055?style=for-the-badge&logo=nx&logoColor=white)
![Angular](https://img.shields.io/badge/angular-%23DD0031.svg?style=for-the-badge&logo=angular&logoColor=white)
![NgRx Signals](https://img.shields.io/badge/ngrx%20signals-%23270341.svg?style=for-the-badge&logo=ngrx&logoColor=white)

## Table of Contents

- [eco-store-cart-data-access](#eco-store-cart-data-access)
  - [Table of Contents](#table-of-contents)
  - [Description](#description)
  - [Features](#features)
  - [Installation](#installation)
  - [Usage](#usage)
    - [Store Usage](#store-usage)
    - [SignalStore Features](#signalstore-features)
      - [State Signals](#state-signals)
      - [Computed Signals](#computed-signals)
      - [Amounts](#amounts)
      - [Methods](#methods)
  - [API Reference](#api-reference)
    - [State Interface](#state-interface)

## Description

This library manages the shopping cart state for the [**Eco Store application**](../../../../apps/eco-store/README.md).
It uses **NgRx Signals** for reactive state management and **ngrx-toolkit** for the Redux DevTools and the immutable state.
It features **dynamic synchronization**: it automatically syncs with `localStorage` for guest users but disables persistence once the user is authenticated, prioritizing server-side sync with PocketBase.
In addition to the cart line items, it also stores **shipping configuration** such as address (as a `UserContact`), delivery method and slot day/time,
as well as **order lifecycle metadata** including status, expiration date, order cycle reference, and customer notes.

## Features

- **Reactive State**: Built with `signalStore` for performant, signal-based state management
- **Dynamic Local Storage Persistence**: An effect of the store saves the products of the cart to `localStorage` under the key `<tenant>-cart-v1`.
  This is **dynamically enabled for guest users** and disabled after authentication to avoid session conflicts and prioritize PocketBase sync.

- **Computed Signals**: Reactive derivations for:
  - `subtotal`, `tax`, `itemsTotal`, `shipping` and `total`: The [amounts](#amounts) of the cart
  - `itemsCount`: Number of different products in the cart
  - `isEmpty`: Boolean check for cart status
  - `itemsGroupedByCategory`: Returns items grouped by category name
  - `itemsDictionary`: Returns entity map for quick lookups
- **Server Sync Ready**: Includes state for background synchronization with PocketBase:
  - `remoteCartId`: Reference to the persisted cart in the server
  - `isSyncing`: Indicator of active synchronization process
  - `isSynced`: Whether the cart has been synced with the remote
- **Silent Synchronization**: Synchronization requests leave out the `require-global-loading` header, so they run without the global loading indicator.
- **Atomic Updates**: Uses `updateState` and batch operations (`setAllEntities`) to ensure UI consistency and prevent flickering during cart merges.
- **Smart Cart Operations**:
  - `addToCart`: Adds a product, or sets its quantity to the one given when it is already in the cart; 0 or less removes it
  - `removeFromCart`: Removes items by ID
  - `clearCart`: Clears all items from the cart
  - `updateLogistics`: Updates shipping-related state (method, address, day and time)
  - `getItemCount`: Returns a computed signal with the quantity of a specific product

## Installation

```ts
import { ecoStoreCartStore } from '@plastik/eco-store/cart/data-access';
```

## Usage

### Store Usage

Inject the store in your components to access cart state and methods.

```typescript
@Component({ ... })
export class CartComponent {
  readonly cartStore = inject(ecoStoreCartStore);

  // Access signals
  items = this.cartStore.items;
  count = this.cartStore.itemsCount;
  total = this.cartStore.total;

  addItem(product: EcoStoreProductWithCategoryName, quantity: number) {
    this.cartStore.addToCart(product, quantity);
  }

  clear() {
    this.cartStore.clearCart();
  }
}
```

### SignalStore Features

The store exposes the following signals and methods:

#### State Signals

- `items()`: Array of `EcoStoreCartItem` objects
- `address()`: Shipping address as `UserContact` or null
- `method()`: Delivery method or null
- `day()`: Selected delivery day or null
- `time()`: Selected delivery time or null
- `status()`: Order status ('ACTIVE', 'DONE', or 'EXPIRED')
- `expiresAt()`: Order expiration date or null
- `orderCycle()`: Reference to the order cycle or null
- `notes()`: Customer notes or null
- `priceHasChanged()`: Whether a product of the saved cart has a new price
- `remoteCartId()`: ID of the cart in PocketBase
- `isSyncing()`: Boolean for sync status
- `isSynced()`: Whether the cart has been synced with the remote

#### Computed Signals

- `itemsCount()`: Number of different products, whatever their quantities
- `isEmpty()`: True if the cart has no items
- `itemsGroupedByCategory()`: Returns an array of objects where each object contains a `category` name and an `items` array of `EcoStoreCartItem` objects.
- `itemsDictionary()`: Returns entity map for quick product lookups

#### Amounts

Computed together by `cartAmounts()` from the products, the delivery method and the settings of the cooperative, so they never show an old delivery cost, nor the one saved with a remote cart.
They add up to the cent, as printed: each line is rounded (`cartLineTotal()`) before it is added to `itemsTotal()`, and `subtotal() + tax() + shipping()` is `total()`.

- `subtotal()`: Products without IVA
- `tax()`: IVA of the products
- `itemsTotal()`: Products with IVA and without the delivery cost, the amount that decides the delivery tier
- `shipping()`: Delivery cost, from `deliveryCost()` in `@plastik/eco-store/tenant`
- `total()`: What the customer pays

#### Methods

- `addToCart(product, quantity?)`: Add or update item. Uses `product.id` as the entity identifier.
- `removeFromCart(productId)`: Remove item by product ID.
- `clearCart()`: Empty the cart.
- `updateLogistics(logistics)`: Update shipping configuration.
- `getItemCount(productId)`: Returns a computed signal with the quantity of the product.
- `toOrder()`: Converts the current cart state to a `NewEcoStoreOrder` object for checkout.
- `reset()`: Resets the cart to its initial state while keeping `isSynced: true` to prevent unnecessary re-syncing.
- `loadAndMergeUserCart()`: Loads the remote cart from PocketBase and merges it with the local cart (called automatically via effect on login).

## API Reference

### State Interface

```typescript
import { EcoStoreCartItem } from '@plastik/eco-store/entities';

// EcoStoreCartItem structure:
// {
//   product: EcoStoreProductWithCategoryName;
//   quantity: number;
// }

interface EcoStoreCartState {
  address: UserContact | null;
  method: EcoStoreTenantLogisticsDeliveryType | null;
  day: SlotDays | null;
  time: TimeRange | null;
  status: EcoStoreCartStatus;
  expiresAt: Date | null;
  orderCycle: string | null;
  notes: string | null;
  priceHasChanged: boolean;
  remoteCartId: string | null;
  isSyncing: boolean;
  isSynced: boolean;
}
```

The amounts are not part of the state: see [Amounts](#amounts).

## Loading Strategy

The cart data-access layer uses **Strategy 5** — a pair of dedicated `isSyncing` / `isSynced` state signals
that manage the remote sync lifecycle **without interfering with the global loading overlay**.
Sync HTTP requests deliberately omit the `require-global-loading` header.

See [Eco Store Loading Strategies](../../../../apps/eco-store/LOADING_STRATEGIES.md) for a full overview.

## Running unit tests

Run `nx test eco-store-cart-data-access` to execute the unit tests via Vitest.
