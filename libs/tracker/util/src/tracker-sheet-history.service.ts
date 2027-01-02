import { DOCUMENT, Location, LocationChangeEvent } from '@angular/common';
import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';

import { TrackerPlatformLocation } from './tracker-platform-location';

/** Where an entry of the history says which sheet it belongs to. */
const SHEET_KEY = 'trackerSheet';

/**
 * Gives an open sheet an entry of its own in the history of the browser, with the URL of the screen
 * under it. The back button then takes that entry and closes the sheet, instead of leaving the screen.
 *
 * The router must not hear those moves: it would load again the screen that is already there, from its
 * top. `TrackerPlatformLocation` keeps them from it. One sheet at a time.
 */
@Injectable({ providedIn: 'root' })
export class TrackerSheetHistoryService {
  readonly #window = inject(DOCUMENT).defaultView;
  readonly #location = inject(Location);
  readonly #router = inject(Router);

  /** Closes the sheet that is open. */
  #onBack?: () => void;
  /** Which entry is the last one that was added. */
  #sheetId?: number;
  /** Whether the browser is still on its way back from an entry that is no longer needed. */
  #isRemoving = false;
  /** Who waits for that entry to be out. */
  readonly #onRemoved: (() => void)[] = [];

  constructor() {
    inject(TrackerPlatformLocation).keepMoves(event => this.#isKept(event));
  }

  /**
   * Adds the entry of a sheet that opens.
   * @param {() => void} onBack Closes the sheet. The back button calls it.
   */
  enter(onBack: () => void): void {
    this.#onBack = onBack;

    // Added now, the entry on its way out would take this one with it.
    if (!this.#isRemoving) {
      this.#addEntry();
    }
  }

  /**
   * Takes the entry out when the sheet closes by any other way.
   * @returns {Promise<void>} Resolves when it is out. Wait for it before changing the address: going back
   * lands later, and would undo the change.
   */
  leave(): Promise<void> {
    this.#onBack = undefined;

    if (!this.#isRemoving && this.#isEntry(this.#window?.history.state)) {
      this.#removeEntry();
    }

    return this.#isRemoving
      ? new Promise(resolve => this.#onRemoved.push(resolve))
      : Promise.resolve();
  }

  /**
   * Forgets the sheet and leaves its entry. For when the router is about to go elsewhere: going back
   * at the same time would undo it.
   */
  forget(): void {
    this.#onBack = undefined;
    this.#sheetId = undefined;
  }

  /**
   * Answers to a move of the history.
   * @param {LocationChangeEvent} event The move.
   * @returns {boolean} Whether it was of a sheet, and the router must not hear it.
   */
  #isKept(event: LocationChangeEvent): boolean {
    const isRemoval = this.#isRemoving;

    this.#isRemoving = false;
    this.#onRemoved.splice(0).forEach(resolve => resolve());

    // Several steps at once end in another screen, and that is for the router.
    if (!this.#isSameScreen()) {
      return false;
    }

    if (this.#isEntry(event.state)) {
      // The forward button, with the sheet already closed.
      if (!this.#onBack) {
        this.#removeEntry();
      }

      return true;
    }

    if (isRemoval) {
      if (this.#onBack) {
        this.#addEntry();
      }

      return true;
    }

    const onBack = this.#onBack;

    onBack?.();

    // With no sheet open, it is a move of the router.
    return onBack !== undefined;
  }

  #addEntry(): void {
    const history = this.#window?.history;

    this.#sheetId = Math.random();
    history?.pushState({ ...history.state, [SHEET_KEY]: this.#sheetId }, '');
  }

  #removeEntry(): void {
    this.#isRemoving = true;
    this.#window?.history.back();
  }

  #isEntry(state: Record<string, unknown> | null | undefined): boolean {
    return this.#sheetId !== undefined && state?.[SHEET_KEY] === this.#sheetId;
  }

  #isSameScreen(): boolean {
    const url = this.#router.parseUrl(this.#location.path(true));

    return this.#router.serializeUrl(url) === this.#router.url;
  }
}
