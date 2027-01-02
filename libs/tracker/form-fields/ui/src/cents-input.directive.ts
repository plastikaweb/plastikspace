import {
  booleanAttribute,
  Directive,
  effect,
  ElementRef,
  forwardRef,
  inject,
  input,
  model,
  output,
  untracked,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { formatCents, parseCents } from '@plastik/shared/cents';

const MINUS = /^\s*[-−]\s*/;

/**
 * Makes a text input hold an amount: its control has whole cents, or null while the text is not one.
 *
 * A refund is negative. `isNegative` says so apart from the text, because the keyboard of a phone may
 * have no minus: only deleting the minus, or changing `isNegative`, makes it a purchase.
 */
@Directive({
  selector: 'input[trackerCentsInput]',
  host: {
    type: 'text',
    inputmode: 'decimal',
    autocomplete: 'off',
    '(input)': 'onInput()',
    '(focus)': 'onFocus()',
    '(blur)': 'onBlur()',
  },
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => TrackerCentsInputDirective),
      multi: true,
    },
  ],
})
export class TrackerCentsInputDirective implements ControlValueAccessor {
  readonly isNegative = model(false);
  /** Leaves the sign out: the amount is never negative, and `isNegative` does nothing. */
  readonly isUnsigned = input(false, { transform: booleanAttribute });
  /** The cents it shows, without the focus, while its control has none. They never reach the control. */
  readonly fallbackCents = input<number | null>(null);
  /** Whether the text is not an amount, each time it changes and before the control has its value. */
  readonly wrongTextChange = output<boolean>();

  readonly #input = inject<ElementRef<HTMLInputElement>>(ElementRef).nativeElement;

  #cents: number | null = null;
  /** The text as it was before the last key. */
  #text = '';
  #isFocused = false;
  #onChange?: (cents: number | null) => void;

  constructor() {
    effect(() => {
      const isNegative = this.isNegative();

      untracked(() => this.#applySign(isNegative));
    });

    effect(() => {
      this.fallbackCents();

      untracked(() => {
        if (!this.#isFocused && this.#cents === null && !this.#isInvalid()) {
          this.#show();
        }
      });
    });
  }

  writeValue(cents: number | null | undefined): void {
    this.#cents = cents ?? null;

    if (this.#cents && !this.isUnsigned()) {
      this.isNegative.set(this.#cents < 0);
    }

    this.#show();
    this.wrongTextChange.emit(false);
  }

  registerOnChange(onChange: (cents: number | null) => void): void {
    this.#onChange = onChange;
  }

  /** Leaving the field does not count as touching it: its error waits until somebody saves. */
  registerOnTouched(): void {
    // Nothing to keep.
  }

  setDisabledState(isDisabled: boolean): void {
    this.#input.disabled = isDisabled;
  }

  protected onInput(): void {
    const text = this.#input.value;

    if (MINUS.test(text)) {
      this.isNegative.set(true);
    } else if (MINUS.test(this.#text) && this.#text.replace(MINUS, '') === text.trim()) {
      this.isNegative.set(false);
    }

    this.#text = text;
    this.#cents = this.#withSign(this.#read(), this.isNegative());
    this.wrongTextChange.emit(this.#isInvalid());
    this.#onChange?.(this.#cents);
  }

  protected onFocus(): void {
    this.#isFocused = true;

    if (!this.#isInvalid()) {
      this.#show();
    }

    this.#input.select();
  }

  protected onBlur(): void {
    this.#isFocused = false;

    if (!this.#isInvalid() || this.fallbackCents() !== null) {
      this.#show();
    }
  }

  // Whether there is a text that is not an amount: it stays as typed.
  #isInvalid(): boolean {
    return this.#cents === null && this.#input.value.trim() !== '' && this.#read() === null;
  }

  // The last comma may still be waiting for the decimals.
  #read(): number | null {
    return parseCents(this.#input.value.trim().replace(/[.,]$/, ''));
  }

  #withSign(cents: number | null, isNegative: boolean): number | null {
    // Never −0.
    if (!cents) {
      return cents;
    }

    return isNegative && !this.isUnsigned() ? -Math.abs(cents) : Math.abs(cents);
  }

  #applySign(isNegative: boolean): void {
    const cents = this.#withSign(this.#cents, isNegative);

    if (this.isUnsigned() || cents === this.#cents) {
      return;
    }

    this.#cents = cents;
    this.#show();
    this.#onChange?.(cents);
  }

  #show(): void {
    const cents = this.#cents ?? this.fallbackCents();

    this.#text = '';

    if (cents !== null) {
      const text = formatCents(this.isUnsigned() ? Math.abs(cents) : cents).replace(/\s*€$/u, '');

      // With thousands points, deleting the end of «1.234» would leave «1.23», which is another amount.
      this.#text = this.#isFocused ? text.replaceAll('.', '') : text;
    }

    this.#input.value = this.#text;
  }
}
