import { STATUS_VARIANTS } from '@plastik/core/entities';

/**
 * The types of the shared chip: the status variants, the base vocabulary of the components with
 * a state, and three more that the chip and the select with icons draw. `primary` and `tertiary`
 * are the brand emphasis of Material's roles (an order ready to collect, a product unit),
 * `inverse` the dark neutral of the design system (a closed cycle). All eight are bound to their
 * colors in the same place as the variants: the status binding of the application's token source.
 */
export const SHARED_CHIP_TYPES = [...STATUS_VARIANTS, 'primary', 'tertiary', 'inverse'] as const;

/** One of {@link SHARED_CHIP_TYPES}. */
export type SharedChipType = (typeof SHARED_CHIP_TYPES)[number];
