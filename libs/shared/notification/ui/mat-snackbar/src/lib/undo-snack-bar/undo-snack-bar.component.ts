import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { MatButton } from '@angular/material/button';
import {
  MatSnackBarAction,
  MatSnackBarActions,
  MatSnackBarLabel,
  MatSnackBarRef,
} from '@angular/material/snack-bar';
import { TranslatePipe } from '@ngx-translate/core';

/** How long «Desfés» stays on screen in milliseconds. */
export const UNDO_SNACK_BAR_DURATION = 6000;

/**
 * Tells a key pressed in a field the person is typing in.
 * There the undo shortcut undoes the typing, and the snackbar leaves it alone.
 * @param {EventTarget | null} target Where the key was pressed.
 * @returns {boolean} True for a text field, a select or editable content.
 */
function isTyping(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || target.matches('input, textarea, select'))
  );
}

/**
 * A snackbar that says what was done and offers to undo it.
 *
 * It looks like Material's own, and adds what a notice with a deadline needs to be usable without
 * a pointer (WCAG 2.1.1, 2.2.1). The countdown stops while the pointer is over the snackbar or the
 * focus is inside it, so reaching the button is not a race. Control+Z, or Command+Z, undoes from
 * wherever the focus is, except in a field being typed in: the snackbar sits at the end of the
 * page, too far to reach with Tab in six seconds. A screen reader hears the shortcut with the
 * message.
 *
 * It closes itself when the time is up; whoever opened it learns how from `afterDismissed()`. Open it
 * with no `duration`: it counts its own. The application needs the texts of `common.undo`.
 */
@Component({
  selector: 'plastik-undo-snack-bar',
  imports: [MatButton, MatSnackBarAction, MatSnackBarActions, MatSnackBarLabel, TranslatePipe],
  template: `
    <div matSnackBarLabel>
      {{ messageKey() | translate: messageParams() }}
      <span class="cdk-visually-hidden">{{ shortcutKey() | translate }}</span>
    </div>
    <div matSnackBarActions>
      <button
        matButton
        matSnackBarAction
        type="button"
        aria-keyshortcuts="Control+Z Meta+Z"
        (click)="undo()">
        {{ actionKey() | translate }}
      </button>
    </div>
  `,
  // The label and the action side by side, as in Material's own snackbar.
  styles: ':host { display: flex; }',
  host: {
    '(mouseenter)': 'onHover(true)',
    '(mouseleave)': 'onHover(false)',
    '(focusin)': 'onFocus(true)',
    '(focusout)': 'onFocus(false)',
    '(document:keydown)': 'onKeydown($event)',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UndoSnackBarComponent {
  readonly #snackBarRef = inject<MatSnackBarRef<UndoSnackBarComponent>>(MatSnackBarRef);

  /** The translation key of what the snackbar says; set by whoever opens it. */
  readonly messageKey = signal('');
  /** The values the text of `messageKey` takes, when it has any. */
  readonly messageParams = signal<Record<string, unknown>>({});
  /** The translation key of the button, for a notice that undoes something with a name of its own. */
  readonly actionKey = signal('common.undo.action');

  /** The translation keys of what a screen reader hears about the shortcut, for a button with another text. */
  readonly shortcutKeys = signal({
    control: 'common.undo.shortcut',
    command: 'common.undo.shortcutMac',
  });

  readonly #isMac = /Mac|iPhone|iPad/.test(inject(DOCUMENT).defaultView?.navigator.userAgent ?? '');
  /** The shortcut as this keyboard names it: Command on a Mac, Control anywhere else. */
  protected readonly shortcutKey = computed(() => {
    const { control, command } = this.shortcutKeys();

    return this.#isMac ? command : control;
  });

  #remaining = UNDO_SNACK_BAR_DURATION;
  #startedAt = 0;
  #timer: ReturnType<typeof setTimeout> | null = null;
  #isHovered = false;
  #hasFocus = false;

  constructor() {
    this.#resume();
    inject(DestroyRef).onDestroy(() => this.#pause());
  }

  /** Closes the snackbar as undone. */
  protected undo(): void {
    this.#snackBarRef.dismissWithAction();
  }

  /**
   * Stops the countdown while the pointer is over the snackbar.
   * @param {boolean} isHovered Whether the pointer is over it.
   */
  protected onHover(isHovered: boolean): void {
    this.#isHovered = isHovered;
    this.#sync();
  }

  /**
   * Stops the countdown while the focus is inside the snackbar.
   * @param {boolean} hasFocus Whether the focus is inside it.
   */
  protected onFocus(hasFocus: boolean): void {
    this.#hasFocus = hasFocus;
    this.#sync();
  }

  /**
   * Undoes on Control+Z or Command+Z, unless the person is typing in a field.
   * @param {KeyboardEvent} event The key press, anywhere in the page.
   */
  protected onKeydown(event: KeyboardEvent): void {
    const isUndoShortcut =
      (event.ctrlKey || event.metaKey) &&
      !event.altKey &&
      !event.shiftKey &&
      event.key.toLowerCase() === 'z';

    if (isUndoShortcut && !isTyping(event.target)) {
      event.preventDefault();
      this.undo();
    }
  }

  #sync(): void {
    if (this.#isHovered || this.#hasFocus) {
      this.#pause();
    } else {
      this.#resume();
    }
  }

  /** Starts the countdown again with the time that was left. */
  #resume(): void {
    if (this.#timer === null) {
      this.#startedAt = Date.now();
      this.#timer = setTimeout(() => this.#snackBarRef.dismiss(), this.#remaining);
    }
  }

  /** Stops the countdown and keeps the time that is left. */
  #pause(): void {
    if (this.#timer !== null) {
      clearTimeout(this.#timer);
      this.#timer = null;
      this.#remaining = Math.max(0, this.#remaining - (Date.now() - this.#startedAt));
    }
  }
}
