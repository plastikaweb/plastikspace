import { computed, ElementRef, Signal } from '@angular/core';

import { TrackerRemovableTagChipComponent } from './tracker-removable-tag-chip.component';

/**
 * The buttons that take out the tags shown, for who moves the focus between them.
 * @param {Signal<readonly TrackerRemovableTagChipComponent[]>} chips The tags shown, from `viewChildren`.
 * @returns {Signal<readonly ElementRef<HTMLButtonElement>[]>} Their buttons, in the same order.
 */
export function removeButtonsOf(
  chips: Signal<readonly TrackerRemovableTagChipComponent[]>
): Signal<readonly ElementRef<HTMLButtonElement>[]> {
  return computed(() => chips().map(({ removeButton }) => removeButton()));
}
