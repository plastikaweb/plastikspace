/**
 * The text of an element, without its icons and with its spaces collapsed.
 * @param {Element | null} element The element.
 * @returns {string} The text, empty when there is no element.
 */
export function cleanText(element: Element | null): string {
  const copy = element?.cloneNode(true) as Element | undefined;

  copy?.querySelectorAll('mat-icon').forEach(icon => icon.remove());

  return (copy?.textContent ?? '').replace(/\s+/g, ' ').trim();
}
