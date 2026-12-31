/** The longest a double click takes in the usual settings of a system. */
const DOUBLE_CLICK_MS = 500;

/** How far the pointer may move between its two clicks. */
const DOUBLE_CLICK_PX = 8;

/**
 * Drops the second click of a double click whose first one closed what was over the page. Without it,
 * that second click lands on whatever was under, a link of the menu for example.
 * @param {MouseEvent} first The click that closed it.
 */
export function ignoreSecondClick(first: MouseEvent): void {
  const drop = (event: MouseEvent): void => {
    const distance = Math.hypot(event.clientX - first.clientX, event.clientY - first.clientY);

    // A button pressed with the keyboard gives a click too, with no count and no place.
    if (event !== first && event.detail > 0 && distance <= DOUBLE_CLICK_PX) {
      event.preventDefault();
      event.stopPropagation();
    }
  };

  // `mousedown` too, which would take the focus to what is under.
  for (const type of ['mousedown', 'click'] as const) {
    document.addEventListener(type, drop, { capture: true });
    setTimeout(() => document.removeEventListener(type, drop, { capture: true }), DOUBLE_CLICK_MS);
  }
}
