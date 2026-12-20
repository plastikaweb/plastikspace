# @plastik/eco-store/cart/feature

![Nx](https://img.shields.io/badge/nx-143055?style=for-the-badge&logo=nx&logoColor=white)
![Angular](https://img.shields.io/badge/angular-%23DD0031.svg?style=for-the-badge&logo=angular&logoColor=white)
![Material](https://img.shields.io/badge/material_ui-%233f51b5?style=for-the-badge&logo=angular&logoColor=white)

- [@plastik/eco-store/cart/feature](#plastikeco-storecartfeature)
  - [Description](#description)
  - [Features](#features)
  - [Architecture](#architecture)
  - [Implementation notes](#implementation-notes)
  - [Installation](#installation)
  - [Usage](#usage)
    - [Route Configuration](#route-configuration)
    - [Components](#components)
      - [CartOrderPriceSlotsComponent](#cartorderpriceslotscomponent)
      - [CartOrderSummaryComponent](#cartordersummarycomponent)
      - [CartProductCardComponent](#cartproductcardcomponent)
      - [NewPriceWarningComponent](#newpricewarningcomponent)
  - [Cart Steps](#cart-steps)
    - [Shipping Unavailable Component](#shipping-unavailable-component)
  - [View Transitions](#view-transitions)
  - [Loading Strategy](#loading-strategy)
  - [Running unit tests](#running-unit-tests)

## Description

The **Cart Feature** library provides the complete shopping cart checkout flow for the Eco Store application. It implements a multi-step checkout process using Angular Material Stepper with route-based navigation.

## Features

- **Multi-Step Checkout**: Four-step process (Summary, Shipping, Confirmation, Finish).
- **Route-Based Navigation**: Each step has its own route for direct access and browser history support.
- **Linear Stepper**: Guides users through the checkout process in sequence.
- **Lazy-Loaded Steps**: Each step component is lazy-loaded for optimal performance.
- **Cart Summary**: Displays cart items grouped by category with quantity controls.
- **Material Design**: Uses Angular Material components for a consistent UI.
- **Custom Stepper Icons**: Each step displays a unique Material icon (`shopping_cart`, `box`, `thumb_up`) via `STEPPER_GLOBAL_OPTIONS`.
- **Container Queries**: Cart item cards use CSS container queries (`@container` / `@xl`) for fine-grained responsive layout within the cart summary.
- **Skeleton Loaders**: Shipping and confirmation steps use `linkedSignal` to derive `skeletonItems` from cart store state,
  ensuring skeleton items are always in sync with actual cart content during loading and background sync.

## Architecture

The cart feature uses a routed stepper pattern where:

- **`EcoStoreCartComponent`**: Shell component that renders the `mat-stepper` and syncs it with the router.
- **Child Routes**: Each step is a separate route that loads its component lazily.
- **URL Sync**: The stepper automatically updates when the URL changes and vice versa.

## Implementation notes

This section provides a few developer-focused notes and examples for common integration points.

Example Formly field configuration:

```typescript
{
  key: 'shipping',
  type: 'input',
  props: { type: 'hidden' },
  hooks: {
    onInit: (field) => {
      // compute and set shipping amount on init or when related fields change
      field.formControl?.setValue(computedShippingAmount);
    }
  }
}
```

- Shipping form field naming

  The shipping form uses simplified field names for better code organization:
  - `method`: Shipping delivery method ('pickup' or 'delivery')
  - `address`: Shipping address selection
  - `day`: Delivery day selection
  - `time`: Delivery time slot selection
  - `shipping`: Computed shipping cost

- Custom Label Hooks Pattern

  Custom label sections use a declarative hook pattern where validation and dynamic label updates are defined as separate hook functions with their own linked field keys.
  This allows independent logic reuse across multiple sections.

  Example:

```typescript
type HookFunction = {
  fn: (field: FormlyFieldConfig, linkedFieldKeys: string[]) => void;
  linkedFieldKeys: string[];
};

setCustomLabel('method', 'cart.shipping.method.title', 'counter_1', [
  {
    fn: checkCustomLabelValidation,
    linkedFieldKeys: ['method'],
  },
]);
```

- Stepper / router synchronization

  The cart shell (`EcoStoreCartComponent`) derives the selected step index from router events.
  Before navigating to a step as a response to a user action, the component compares the currently-derived index with the target index and only navigates when they differ.
  This prevents navigation loops and reduces unnecessary router calls.

- Custom stepper icons

  Default numeric step indicators are disabled via `STEPPER_GLOBAL_OPTIONS` (`displayDefaultIndicatorType: false`).
  Each step defines a `state` property (`shopping_cart`, `box`, `thumb_up`) that is rendered as the step's Material icon.

- Formly UI components used by the cart

  The shared Formly UI components used in the shipping step (such as `address-selector` and `shipping-method-selector`) render card-based controls.
  For styling reasons the native radio input may be visually hidden; automated tests should select options by semantic values or data attributes rather than relying on a visible radio element.

- Tenant address integration

  The shipping form integrates with the tenant store to provide pickup location addresses.
  When the shipping method is set to 'pickup', the address selector displays tenant addresses
  (from `tenantStore.tenantAddressesContacts()`). For delivery, it shows user addresses.
  The selected pickup address ID is used to retrieve location-specific time slots via
  `getTenantDeliveryOptionSlotsDays()` and `getTenantDeliveryOptionSlotsTimes()`.

If you need, I can add short code examples showing how to select options in tests or how to compute shipping amount based on tenant configuration.

## Installation

This library is part of the `@plastik/eco-store` scope. Import the routes in your application routing configuration.

## Usage

### Route Configuration

```typescript
import { Route } from '@angular/router';
import { ecoStoreCartRoutes } from '@plastik/eco-store/cart/feature';

export const routes: Route[] = [
  {
    path: 'carret',
    children: ecoStoreCartRoutes,
  },
];
```

### Components

#### CartOrderPriceSlotsComponent

The `CartOrderPriceSlotsComponent` is a presentational component that displays a progress bar and shipping cost information based on a set of pricing tiers.
It shows the user how much they need to add to their cart to reach the next shipping tier or to get free shipping.
The strip under the bar carries a status variant in `data-status`, `info` while an amount is missing and `success` once shipping is free,
and takes its colors from the status binding.

**Inputs:**

- `tiers: EcoStoreTenantLogisticsDeliveryTier[]` (required): An array of shipping tiers. Each tier object must have a `min` (the minimum cart total for that tier) and a `cost` (the shipping cost for that tier).
- `cartTotal: number` (required): The current total of the shopping cart.

**Example Usage:**

```html
<eco-cart-order-price-slots
  [tiers]="tenantStore.getTenantDeliveryPriceTiers()"
  [cartTotal]="cartStore.subtotal() + cartStore.tax()">
</eco-cart-order-price-slots>
```

#### CartOrderSummaryComponent

The `CartOrderSummaryComponent` is a presentational component that displays a summary of the order, including the total cost, shipping cost, and tax.

**Inputs:**

- `submitAvailable: boolean`: Indicates whether the order can be submitted.
- `subtotal: number` (required): The current shopping cart subtotal.
- `taxes: number` (required): The current tax.
- `total: number` (required): The current shopping cart total (subtotal + taxes + shipping).
- `shipping: number`: The shipping cost.
- `nextOpenDate: Date | null`: The next scheduled opening date of the store.
- `actionButtonText: string`: The button label.
- `actionRoute: string[]`: The route to redirect on clicking the action button.
- `deliveryType: EcoStoreTenantLogisticsDeliveryType`: The delivery type for the order.

**Behavior:**

When the store is closed (determined by the checkout flow logic), the component displays an informative banner with a `lock_clock` icon.
If `nextOpenDate` is provided, it shows when the store will reopen; otherwise, it shows a generic "Orders are disabled" message.

**Example Usage:**

```html
<eco-cart-order-summary
  submitAvailable="true"
  subtotal="300"
  total="340"
  taxes="40"
  shipping="5"
  [nextOpenDate]="tenantStore.nextOpenDate()"
  actionButtonText="submit"
  actionRoute="['home']"
  deliveryType="delivery">
</eco-cart-order-summary>
```

#### CartProductCardComponent

The `CartProductCardComponent` is a presentational component that renders a single product card within the cart.
It is used in both the cart summary and confirmation steps, supporting both editable and read-only modes.

**Inputs:**

- `item: EcoStoreCartItem` (required): The cart item containing product details and quantity.
- `isLcpImage: boolean` (optional): Whether the image is the LCP image for performance optimization.
- `editable: boolean` (optional): If true, displays quantity controls and a delete button.

**Outputs:**

- `quantityChange: { quantity: number; product: EcoStoreProductWithCategoryName }`: Emitted when the user changes the product quantity or deletes the item.

**Behavior:**

- In **editable mode**, it provides full interaction for updating cart contents.
- In **read-only mode**, it displays a compact summary of the item, including unit types and pluralized counts.
- Displays a `NewPriceWarningComponent` if the product price has changed since it was added to the cart.

**Example Usage:**

```html
<eco-cart-product-card
  [item]="item"
  [editable]="isStoreOpen()"
  (quantityChange)="onQuantityChange($event)">
</eco-cart-product-card>
```

#### NewPriceWarningComponent

The `NewPriceWarningComponent` is a smart presentational component that displays price change notifications in the cart summary.
It automatically adapts its styling and messaging based on whether the price has increased or decreased, providing clear visual feedback to users.

**Features:**

- **Smart Visual Differentiation**:
  - A price drop shows as a success alert with the `trending_down` icon
  - A price increase shows as a warning alert with the `trending_up` icon
  - The component names no color: the shared alert takes them from the status binding
- **Accessibility-First Design**:
  - The shared alert is the live region: its host carries `role="alert"` and `aria-live="polite"`
  - Color-independent indicators (icons + text)
- **Responsive Layout**: Adapts from vertical to horizontal layout on larger screens
- **Material Design + Tailwind**: Combines Material icons with Tailwind utility classes
- **Internationalized**: Supports Catalan, Spanish, and English

**Inputs:**

- `currentPrice: number` (required): The current price of the product
- `oldPrice: number` (required): The previous price of the product

**Behavior:**

The component uses a computed signal `isPriceDrop()` to determine the price direction:

- When `currentPrice < oldPrice`: Shows the success alert with "Price drop!" message
- When `currentPrice >= oldPrice`: Shows the warning alert with "Price increase!" message

**Translation Keys:**

All text content is internationalized under the `cart.summary` namespace:

- `priceDrop`: Message displayed for price reductions
- `priceIncrease`: Message displayed for price hikes
- `oldPrice`: Label for the previous price

**Example Usage:**

```html
<eco-new-price-warning [currentPrice]="item.product.priceWithIva" [oldPrice]="item.oldPriceWithIva">
</eco-new-price-warning>
```

**Styling:**

- No styles of its own beyond `display: block`: the layout and the icon size are the shared alert's
- The type of the alert follows the `isPriceDrop()` signal; its colors, the icon's included, come from the status binding

## Cart Steps

1. **Summary** (`/cistella/resum`): View cart items grouped by category, adjust quantities, remove items. Uses a `md:grid-cols-3` responsive grid layout with an order summary sidebar.
2. **Shipping** (`/cistella/enviament`): Enter shipping address and delivery preferences. Layout switches to a `md:grid-cols-3` grid at the `md` breakpoint.
   - **Shipping Unavailable** (`/cistella/enviament/no-disponible`): Displayed when shipping is not configured for the store.
3. **Confirmation** (`/cistella/confirmacio`): Review order and confirm purchase.
4. **Finish** (`/cistella/:id`): Order confirmation page displayed after successful checkout. The `:id` parameter contains the created order ID.

### Shipping Unavailable Component

The `ShippingUnavailableComponent` is displayed when the tenant's shipping configuration is incomplete or unavailable.
It provides users with information about the situation and guidance on what they can do while waiting.

**Features:**

- Centered layout with a clean, informative design
- Icon-based visual feedback using Material icons
- Expandable information panel explaining available actions
- Internationalized content in Catalan, Spanish, and English
- Responsive design with proper spacing and typography

**Guard Protection:**

- `shippingUnavailableGuard`: Checks if shipping is unavailable and redirects to the `no-disponible` route if the store has no valid shipping configuration.
- `isStoreOpenGuard`: Ensures that users can only proceed with the checkout process (shipping and confirmation steps) when the store is currently open for orders.
  If the store is closed, it redirects users back to the cart summary.

**Translation Keys:**
All text content is internationalized under the `cart.steps.shipping.unavailable` namespace:

- `title`: Main heading text
- `description.part1`, `part2`, `part3`: Description text split for formatting
- `info.title`: Expandable section heading
- `info.item1`, `item2`, `item3`: List of available actions
- `actions.goToShop`: Button text to return to store

**Styling:**

- Uses Angular Material components (`mat-expansion-panel`, `mat-icon`, `matButton`)
- Tailwind utility classes for layout and spacing in the template
- Material Design theming via SCSS mixins for consistent color application
- Vertically centered in the available container space

**Example Route Configuration:**

```typescript
{
  path: 'enviament',
  canActivate: [pocketBaseIsLoggedGuard, shippingAvailableGuard, isStoreOpenGuard],
  resolve: { addresses: cartShippingResolver },
  loadComponent: () =>
    import('./eco-store-cart-steps/shipping/cart-shipping.component')
      .then(m => m.CartShippingComponent),
},
{
  path: 'no-disponible',
  loadComponent: () =>
    import('./eco-store-cart-steps/shipping/shipping-unavailable/shipping-unavailable.component')
      .then(m => m.ShippingUnavailableComponent),
  canActivate: [shippingUnavailableGuard],
}
```

## View Transitions

This module incorporates smooth CSS view transitions to provide a seamless and visually appealing user experience during interactions and navigation.

## Loading Strategy

The cart confirmation step uses **Strategy 5** from the [Eco Store Loading Strategies](../../../../apps/eco-store/LOADING_STRATEGIES.md):
the `isSyncing` and `isSynced` signals from `ecoStoreCartStore` drive inline skeleton loaders and opacity effects
without triggering the global overlay, preserving a smooth UX during background cart merges.

## Running unit tests

Run `nx test eco-store-cart-feature` to execute the unit tests via Vitest.
