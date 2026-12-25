# data-access-pocketbase

- [data-access-pocketbase](#data-access-pocketbase)
  - [📚 Overview](#-overview)
  - [🏗️ Architecture](#️-architecture)
  - [🚀 Usage](#-usage)
    - [1. Available Features](#1-available-features)
    - [2. Create a Store Feature](#2-create-a-store-feature)
    - [3. Use in a Component](#3-use-in-a-component)
    - [4. Available Store Methods](#4-available-store-methods)
    - [5. Entity Selectors](#5-entity-selectors)
  - [🔧 Configuration](#-configuration)
  - [💡 Advanced Usage](#-advanced-usage)
  - [🔗 Related Libraries](#-related-libraries)

## 📚 Overview

`data-access-pocketbase` provides **Signal Store features** that wrap the generic PocketBase CRUD services from `@plastik/core/util/api-pocketbase`.
It connects the **NgRx Signal Store** pattern with reusable PocketBase base services, giving you a ready‑to‑use store for any entity.

**Key Features:**

- **Modular Design**: Composable features for List, GetOne, and CRUD operations.
- **Entity Management**: Uses `withEntities` from `@ngrx/signals/entities` for efficient state management.
- **Built-in Logic**: Pagination, filtering, sorting, and error handling out of the box.
- **Reactive**: Fully signal-based architecture.

## 🏗️ Architecture

The library is built on a modular architecture where specific functionalities are encapsulated in reusable features:

- **`withPocketBaseListFeature`**: Handles list operations (pagination, sorting, filtering) and entity state.
- **`withPocketBaseGetOneFeature`**: Handles single item retrieval and selection state.
- **`withPocketBaseCrud`**: Composes the above features and adds `create`, `update`, and `delete` methods.

```mermaid
graph TD
    A[withPocketBaseCrud] -->|composes| B[withPocketBaseListFeature]
    A -->|composes| C[withPocketBaseGetOneFeature]
    B -->|manages| D[Entities & Pagination]
    C -->|manages| E[Selected Item]
    A -->|adds| F[Create/Update/Delete]
    style A fill:#003600
    style B fill:#333366
    style C fill:#333366
    style D fill:#333333
    style E fill:#333333
    style F fill:#995533
```

## 🚀 Usage

### 1. Available Features

Choose the feature that fits your needs:

- **`withPocketBaseGet`**: Read-only list operations with pagination, filtering, and sorting.
- **`withPocketBaseGetList`**: Read-only list operations (alias for withPocketBaseGet).
- **`withPocketBaseCrud`**: Full CRUD operations (List, GetOne, Create, Update, Delete).
  Ensures newly created entities are automatically inserted into the entity list while maintaining the current sort order.
- **`withPocketBaseGetOneFeature`**: Single item retrieval and selection state.

> [!TIP]
> Use `autoLoad: false` to prevent automatic list loading on store initialization.
> This is useful for detail-first navigation patterns where you want to load the list only when needed.
> It also takes a function that returns a boolean or a signal: the list loads once it is `true`.

**Records that belong to somebody.** A store of the orders of a member, say, outlives the session: without more, the
next member of the same browser sees the records of the one before. Give it the `owner` option of
`withPocketBaseCrud`, a function that returns a signal with the id of that person, or `null` when nobody is signed in.
When the owner changes, the store drops its records and ignores the answers to requests made for the previous owner: a
late `create`, `update` or `delete` returns `undefined` or `false`.

```typescript
owner: () => {
  const profile = inject(pocketBaseUserProfileStore);

  return computed(() => profile.user()?.id ?? null);
},
```

### 2. Create a Store Feature

```typescript
// product-store.feature.ts
import { signalStore } from '@ngrx/signals';
import { withPocketBaseGet } from '@plastik/shared/signal-state/data-access-pocketbase';
import { ProductPocketBaseService } from '@plastik/core/api-pocketbase';
import { Product } from './product.model';

export const ProductStore = signalStore(
  { providedIn: 'root' },
  withPocketBaseGet<Product, ProductPocketBaseService>({
    featureName: 'product',
    dataServiceType: ProductPocketBaseService,
    autoLoad: false, // Disable auto-loading on init
    customInitialState: {
      paginationSizeOptions: [20, 50, 75],
      pagination: { page: 1, perPage: 20 },
      filter: { category: null },
    },
  })
);
```

### 3. Use in a Component

```typescript
@Component({ ... })
export class ProductListComponent {
  readonly store = inject(ProductStore);

  // Entity selectors from withEntities
  products = this.store.entities;        // Signal<Product[]>
  productMap = this.store.entityMap;     // Signal<Record<string, Product>>

  // State selectors
  count = this.store.count;
  isLoaded = this.store.initiallyLoaded;
  selectedId = this.store.selectedItemId;

  ngOnInit() {
    // Automatically loads list on init
  }

  filterProducts(category: string) {
    this.store.setFilter({ category });
  }

  changePage(page: number) {
    this.store.setPagination({ page, perPage: 10 });
  }

  selectProduct(id: string) {
    this.store.getOne(id);
  }
}
```

### 4. Available Store Methods

The store provides the following methods:

- **`getList()`** - Load list with current parameters (auto-called on init if `autoLoad: true`).
- **`setParams(params)`** - Update all parameters (pagination, filter, sort) at once.
- **`setFilter(filter)`** - Update filter parameters and reload list.
- **`setPagination(pagination)`** - Update pagination and reload list.
- **`setSort(sort)`** - Update sorting and reload list.
- **`getOne(id)`** - Load single item (when using Get/Crud features).

> [!NOTE]
> `getList` is reactive to param changes. Use `setParams` to trigger fetches safely as it will now discard redundant calls.

### 5. Entity Selectors

The store uses `withEntities` which provides:

- **`entities()`** - Array of all entities.
- **`entityMap()`** - Dictionary of entities by ID.
- **`ids()`** - Array of entity IDs.
- **`count()`** - Total count from API.
- **`initiallyLoaded()`** - Signal indicating if the first data load has completed successfully. Useful for UI skeletons.
- **`selectedItemId()`** - ID of the currently selected item (if using Get/Crud).

## 🔧 Configuration

- **Environment**: Ensure any required PocketBase configuration (URL, auth) is provided in your app module.
- **Custom Collection Name**: Override `collectionName` in your PocketBase service to point to the correct collection.

## 💡 Advanced Usage

- **Custom Initial State**: Provide custom pagination, filter, or sort defaults via `customInitialState`.
- **Lazy Loading**: Use `autoLoad: false` for detail-first navigation patterns.
- **Composability**: Mix these features with your own custom store features using `withComputed`, `withMethods`, etc.
- **Debounced Requests**: List operations are automatically debounced (300ms) to avoid excessive API calls.
- **Error Handling**: Built-in error notifications via the notification store.
- **DevTools Integration**: All state changes are tracked in Redux DevTools with feature names.

## 🔗 Related Libraries

- `@plastik/core/api-pocketbase` – generic PocketBase CRUD base services.
- `@plastik/shared/signal-state/data-access-pocketbase` – Signal Store wrappers for PocketBase.
- `@plastik/core/api-base` – contract interfaces used by the PocketBase services.
- `@ngrx/signals/entities` – Entity management utilities.
