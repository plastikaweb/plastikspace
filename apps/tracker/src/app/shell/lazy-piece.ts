import { inject, signal, Signal } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TranslateService } from '@ngx-translate/core';
import { trackerSessionStore } from '@plastik/tracker/auth/data-access';

/**
 * How long the notice of a failed load stays.
 */
const FAILURE_DURATION_MS = 8000;

/**
 * A piece of the application whose file loads apart.
 */
export interface LazyPiece<T> {
  /** Whether somebody asked for the piece and its file is still on its way. */
  readonly isOpening: Signal<boolean>;
  /** Loads it without telling anybody. It rejects when its file does not arrive. */
  load: () => Promise<void>;
  /**
   * Uses the piece, before returning when its file is already here. While the file is on its way, a second
   * call does nothing. When the session ends meanwhile, the piece is not used.
   */
  use: (use: (piece: T) => void, failureKey: string) => Promise<void>;
}

/**
 * Loads a piece apart, once, and says so when its file does not arrive.
 * @template T
 * @param {() => Promise<() => T>} load Brings its file, and returns what makes the piece. It is made once.
 * @returns {LazyPiece<T>} The piece.
 */
export function injectLazyPiece<T extends object>(load: () => Promise<() => T>): LazyPiece<T> {
  const snackBar = inject(MatSnackBar);
  const translate = inject(TranslateService);
  const session = inject(trackerSessionStore);
  const isOpening = signal(false);
  let piece: T | undefined;

  const loadOnce = async (): Promise<T> => {
    const create = await load();

    return (piece ??= create());
  };

  return {
    isOpening: isOpening.asReadonly(),
    load: async () => {
      await loadOnce();
    },
    use: async (use, failureKey) => {
      if (piece) {
        use(piece);

        return;
      }

      if (isOpening()) {
        return;
      }

      const userId = session.user()?.id;

      isOpening.set(true);

      try {
        const loaded = await loadOnce();

        if (session.user()?.id === userId) {
          use(loaded);
        }
      } catch {
        snackBar.open(translate.instant(failureKey), undefined, {
          duration: FAILURE_DURATION_MS,
          politeness: 'assertive',
        });
      } finally {
        isOpening.set(false);
      }
    },
  };
}
