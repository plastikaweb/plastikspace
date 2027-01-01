/**
 * Whether the focus is nowhere, or in something about to go. That is a notice, or the button of an
 * expense that its list has already lost.
 * @param {Document} document The document.
 * @param {(id: string) => boolean} isListed Whether the list still has an expense.
 * @returns {boolean} False when somebody has put it in another place.
 */
export function isFocusLost(document: Document, isListed: (id: string) => boolean): boolean {
  const focused = document.activeElement;

  if (!focused || focused === document.body) {
    return true;
  }

  const id = focused.getAttribute('data-expense-id');

  return focused.closest('mat-snack-bar-container') !== null || (id !== null && !isListed(id));
}
