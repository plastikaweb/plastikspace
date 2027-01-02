import { ElementRef } from '@angular/core';

/**
 * Keeps the focus near an element that has just gone. It goes to the one in its place, to the last one,
 * or to another element when none is left.
 * @param {readonly ElementRef<HTMLElement>[]} elements The ones left.
 * @param {number} index The position of the one that has gone.
 * @param {ElementRef<HTMLElement> | undefined} fallback Where to go when none is left.
 * @returns {void}
 */
export function focusNear(
  elements: readonly ElementRef<HTMLElement>[],
  index: number,
  fallback: ElementRef<HTMLElement> | undefined
): void {
  const target = elements[index] ?? elements.at(-1) ?? fallback;

  target?.nativeElement.focus({ preventScroll: true });
}
