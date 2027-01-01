import { FocusMonitor, InputModalityDetector } from '@angular/cdk/a11y';
import { DOCUMENT, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

/**
 * The class `core_a11y` reads to draw the single keyboard focus ring.
 */
const KEYBOARD_ACTIVE_CLASS = 'is-keyboard-active';

/**
 * Marks the body while the focus comes from the keyboard, or from the app after a key.
 *
 * Call it in the constructor of the root component of an app that uses the `core_a11y` styles. They
 * hide the native outlines and draw the focus ring only while the body has this class, so without
 * the call a keyboard user sees no focus at all.
 */
export function trackKeyboardFocus(): void {
  const { body } = inject(DOCUMENT);
  const inputModality = inject(InputModalityDetector);

  inject(FocusMonitor)
    .monitor(body, true)
    .pipe(takeUntilDestroyed())
    .subscribe(origin => {
      const isFromKeyboard =
        origin === 'keyboard' ||
        (origin === 'program' && inputModality.mostRecentModality === 'keyboard');

      body.classList.toggle(KEYBOARD_ACTIVE_CLASS, isFromKeyboard);
    });
}
