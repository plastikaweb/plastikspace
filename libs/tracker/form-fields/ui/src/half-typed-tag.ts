import { AbstractControl } from '@angular/forms';

/** The text that somebody left half typed in the tags field of a control, once it has been settled. */
const halfTypedTags = new WeakMap<AbstractControl, string>();
const settlers = new WeakMap<AbstractControl, () => void>();

/**
 * What a control of tags has half typed.
 * @param {AbstractControl} control The control.
 * @returns {string} The text, empty while there is none or nobody has tried to save.
 */
export function halfTypedTag(control: AbstractControl): string {
  return halfTypedTags.get(control) ?? '';
}

/**
 * Notes, or forgets, the text half typed in a control, and validates the control again. It emits,
 * although the value is the same, because Formly writes the error again only when the control does.
 * @param {AbstractControl} control The control.
 * @param {string} text The text, empty to forget it.
 * @returns {void}
 */
export function setHalfTypedTag(control: AbstractControl, text: string): void {
  if (halfTypedTag(control) === text) {
    return;
  }

  halfTypedTags.set(control, text);
  control.updateValueAndValidity();
}

/**
 * Says how a field settles what is typed in it.
 * @param {AbstractControl} control The control of the field.
 * @param {() => void} settle What `settleTypedTag` will call.
 * @returns {void}
 */
export function registerTagSettler(control: AbstractControl, settle: () => void): void {
  settlers.set(control, settle);
}

/**
 * Settles the text left in the tags field. Call it before looking at whether the form is valid: the
 * name of a tag there is goes in, and any other text becomes an error of the control, because no tag is
 * created unless somebody asks for it.
 * @param {AbstractControl | null} control The control of a `tracker-tags` field.
 * @returns {void}
 */
export function settleTypedTag(control: AbstractControl | null): void {
  if (control) {
    settlers.get(control)?.();
  }
}
