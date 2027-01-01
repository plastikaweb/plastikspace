import type { Locator } from '@playwright/test';

/**
 * Measures how far the focus ring is from the control it goes around.
 * The ring moves with a transition: poll this until it is small.
 * @param { Locator } control - The control with the focus.
 * @returns { Promise<number> } The widest gap between two of their sides, in pixels, or `Infinity`
 * with no ring. The ring of the popover that holds the control counts, since the one of the body
 * stays under it.
 */
export function gapToRing(control: Locator): Promise<number> {
  return control.evaluate(element => {
    const painter = element.closest('[popover]') ?? document.body;
    const ring = getComputedStyle(painter, '::after');
    const box = element.getBoundingClientRect();
    const gaps = [
      parseFloat(ring.top) - box.top,
      parseFloat(ring.left) - box.left,
      parseFloat(ring.width) - box.width,
      parseFloat(ring.height) - box.height,
    ].map(Math.abs);

    return ring.display === 'block' ? Math.max(...gaps) : Infinity;
  });
}
