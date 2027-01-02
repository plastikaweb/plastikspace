/**
 * @description What a screen reader calls a button. `textOf` gives its parts side by side instead.
 * @param {Element} button The button.
 * @returns {string} Its name.
 */
export const nameOf = (button: Element): string => {
  const copy = button.cloneNode(true) as Element;

  copy.querySelectorAll('[aria-hidden="true"]').forEach(part => part.remove());

  return button.getAttribute('aria-label') ?? copy.textContent?.trim() ?? '';
};
