# shared-address-card-ui

- [shared-address-card-ui](#shared-address-card-ui)
  - [Components](#components)
    - [AddressCardComponent](#addresscardcomponent)
      - [Inputs](#inputs)
      - [Outputs](#outputs)
      - [Content Projection Slots](#content-projection-slots)
      - [Accessibility](#accessibility)

This library was generated to provide a presentational component for displaying user addresses.

## Components

### AddressCardComponent

A presentational component for displaying a user address.

#### Inputs

- `address: UserContact` (required)
- `selected: boolean` (default: `false`)
- `disabled: boolean` (default: `false`)
- `interactive: boolean` (default: `true`): whether a click on the card selects it, with hover effects.
- `detailsId: string` (optional): id for the element with the address lines, to reference from
  `aria-describedby`.

#### Outputs

- `selectionChange: EventEmitter<void>`: a click on an interactive card that is not disabled.

#### Content Projection Slots

- `indicator`: Slot for selection indicators (e.g., radio buttons).
- `actions`: Slot for action buttons (e.g., edit button).

#### Accessibility

The card takes no focus and has no role: a click on it is a shortcut for mouse and touch users. An
interactive card needs a form control in the `indicator` slot that the keyboard and screen readers
use, visually hidden if it should not show:

```html
<plastik-address-card
  [address]="address"
  [detailsId]="`address-details-${address.id}`"
  (selectionChange)="select(address)">
  <mat-radio-button
    indicator
    class="sr-only"
    [aria-label]="address.name"
    [aria-describedby]="`address-details-${address.id}`"
    [value]="address" />
</plastik-address-card>
```

While a radio button inside the card has keyboard focus, the card draws the focus ring
(`make-it-focusable-within`). The default address is also said in words.
