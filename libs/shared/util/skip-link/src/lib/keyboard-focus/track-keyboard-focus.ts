import { FocusMonitor } from '@angular/cdk/a11y';
import { DOCUMENT, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

/**
 * The class `core_a11y` reads to draw the single keyboard focus ring.
 */
const KEYBOARD_ACTIVE_CLASS = 'is-keyboard-active';

/**
 * Marks the body while the focus comes from the keyboard. Call it in the constructor of the root
 * component of an app that uses the `core_a11y` styles: they hide every native outline and draw one
 * ring on the focused element, but only while the body carries this class. Without the call, a
 * keyboard user sees no focus at all.
 */
export function trackKeyboardFocus(): void {
  const { body } = inject(DOCUMENT);

  inject(FocusMonitor)
    .monitor(body, true)
    .pipe(takeUntilDestroyed())
    .subscribe(origin => {
      body.classList.toggle(KEYBOARD_ACTIVE_CLASS, origin === 'keyboard');
    });
}
