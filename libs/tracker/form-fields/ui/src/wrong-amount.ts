import { AbstractControl } from '@angular/forms';

/** The controls whose field has a text that is not an amount: their value is null, as with no text. */
const wrongAmounts = new WeakSet<AbstractControl>();

/**
 * Whether the field of a control has a text that is not an amount.
 * @param {AbstractControl} control The control.
 * @returns {boolean} False while it is empty.
 */
export function hasWrongAmount(control: AbstractControl): boolean {
  return wrongAmounts.has(control);
}

/**
 * Notes whether the text of a control is not an amount. Call it before the control takes its value, which
 * is what validates it.
 * @param {AbstractControl} control The control.
 * @param {boolean} isWrong Whether it is not.
 * @returns {void}
 */
export function setWrongAmount(control: AbstractControl, isWrong: boolean): void {
  if (isWrong) {
    wrongAmounts.add(control);
  } else {
    wrongAmounts.delete(control);
  }
}
