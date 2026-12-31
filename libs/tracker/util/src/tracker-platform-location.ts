import { BrowserPlatformLocation, LocationChangeEvent } from '@angular/common';
import { Injectable } from '@angular/core';

/**
 * The history of the browser as Angular hears it, minus the moves that somebody keeps for themselves.
 * The router and the dialogs of Material hear them all through here.
 *
 * It is here because a listener on the window cannot be ahead of theirs: Chrome calls them in the order
 * they were added, captured or not.
 */
@Injectable({ providedIn: 'root' })
export class TrackerPlatformLocation extends BrowserPlatformLocation {
  #isKept: (event: LocationChangeEvent) => boolean = () => false;

  /**
   * Sets who looks at each move of the history before Angular does.
   * @param {(event: LocationChangeEvent) => boolean} isKept Gets every move once, and says whether Angular
   * must not hear it.
   */
  keepMoves(isKept: (event: LocationChangeEvent) => boolean): void {
    this.#isKept = isKept;
  }

  /**
   * Listens to the moves that nobody keeps. `Location` is the only one that calls it, once.
   * @param {(event: LocationChangeEvent) => void} listener Gets each move.
   * @returns {() => void} Stops listening.
   */
  override onPopState(listener: (event: LocationChangeEvent) => void): () => void {
    return super.onPopState(event => {
      if (!this.#isKept(event)) {
        listener(event);
      }
    });
  }
}
