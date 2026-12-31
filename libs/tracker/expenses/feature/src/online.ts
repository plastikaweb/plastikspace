import { DOCUMENT } from '@angular/common';
import { inject, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { EMPTY, fromEvent, map, merge } from 'rxjs';

/**
 * Follows whether the device has a connection. Call it where `inject()` works.
 * @returns {Signal<boolean>} False only when the browser is sure that it has none.
 */
export function injectIsOnline(): Signal<boolean> {
  const view = inject(DOCUMENT).defaultView;
  const isOnline = (): boolean => view?.navigator.onLine ?? true;

  return toSignal(
    (view ? merge(fromEvent(view, 'online'), fromEvent(view, 'offline')) : EMPTY).pipe(
      map(isOnline)
    ),
    { initialValue: isOnline() }
  );
}
