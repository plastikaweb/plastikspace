/**
 * The violations the accessibility suite lets through, each until its own task lands. They live
 * apart from the specs because they judge the work: a change here asks for confirmation
 * (tools/risk-lanes.json, META-48). Take the entry out when the task lands, or the report flags it
 * as «not found».
 */
import type { KnownViolation } from './audit';

// Found when the suite was written (META-40, 2026-11-24).
const HEADER_NAMES: KnownViolation = {
  rule: 'label-content-name-mismatch',
  target: /aria-label="(Tornar a la botiga|Anar a la cistella)|user-pill/,
  reason:
    'A11Y-028, 2.5.3: the desktop header logo, cart and user buttons are named apart from their text',
};

/** The violations of the header, on every screen of eco-store. */
export const STORE_KNOWN = [HEADER_NAMES];

/** The rating link of a product. */
export const RATING_LINK: KnownViolation = {
  rule: 'label-content-name-mismatch',
  target: /aria-label="\(124 valoracions\)"/,
  reason: 'A11Y-028, 2.5.3: the rating link drops «4.8» from its name',
};

/** Material names the button that shows the month after what it does, not after what it shows. */
export const MONTH_BUTTON_NAME: KnownViolation = {
  rule: 'label-content-name-mismatch',
  target: /mat-calendar-period-button/,
  reason: "2.5.3: «DES. 2026» is named «Tria el mes i l'any». A11Y-030.",
};

// Found when the suite learned to tell repeated controls apart (META-66, 2026-12-20). No task
// fixes them yet: the owner picks one.

/** Every product card of the catalogue has an «Afegir» button, with no product in its name. */
export const CATALOGUE_ADD: KnownViolation = {
  rule: 'repeated-name',
  target: /button\.add-button/,
  reason: '2.4.6, 4.1.2: every card adds to the cart with a button named «Afegir». Task to open.',
};

/** Every line of the cart has a remove button with the same name, as A11Y-018 had in llecoop. */
export const CART_REMOVE: KnownViolation = {
  rule: 'repeated-name',
  target: /button\.cart-delete-button/,
  reason:
    '2.4.6, 4.1.2: every cart line is removed by «Eliminar element de la cistella». Task to open.',
};
