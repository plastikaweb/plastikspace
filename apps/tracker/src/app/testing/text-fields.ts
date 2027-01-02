const ENTER = 13;

/**
 * Finds a text box of the page.
 * @param {string} label The text of its label.
 * @returns {HTMLInputElement} The box.
 */
export function textField(label: string): HTMLInputElement {
  const field = [...document.querySelectorAll('mat-form-field')]
    .find(element => element.querySelector('mat-label')?.textContent?.trim() === label)
    ?.querySelector('input');

  if (!field) throw new Error(`No field ${label}`);

  return field;
}

/**
 * Writes in a text box, and stays in it.
 * @param {string} label The text of its label.
 * @param {string} text What to write.
 */
export function writeIn(label: string, text: string): void {
  const field = textField(label);

  field.focus();
  field.value = text;
  field.dispatchEvent(new Event('input', { bubbles: true }));
}

/**
 * Leaves a text box after writing in it, as the browser says it.
 * @param {string} label The text of its label.
 */
export function leaveField(label: string): void {
  textField(label).dispatchEvent(new Event('change', { bubbles: true }));
  textField(label).blur();
}

/**
 * Presses Enter in a text box.
 * @param {string} label The text of its label.
 */
export function pressEnterIn(label: string): void {
  const event = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });

  // Material reads the code of the key, and the constructor leaves it at 0.
  Object.defineProperty(event, 'keyCode', { value: ENTER });
  textField(label).dispatchEvent(event);
}
