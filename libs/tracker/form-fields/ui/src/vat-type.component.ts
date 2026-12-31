import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  Injector,
  linkedSignal,
  OnInit,
  Signal,
  signal,
  untracked,
  viewChild,
  viewChildren,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import { ErrorStateMatcher } from '@angular/material/core';
import { MatError, MatFormField, MatLabel, MatSuffix } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { TranslatePipe } from '@ngx-translate/core';
import { formatCents, parsePercentage } from '@plastik/shared/cents';
import { TrackerVatLine } from '@plastik/tracker/entities';
import { TrackerVatBreakdown, TrackerVatEntry } from '@plastik/tracker/util';

import { TrackerCentsInputDirective } from './cents-input.directive';
import { TrackerFieldType } from './field-type';
import {
  COMMON_VAT_RATES,
  formatVatRate,
  isSameVat,
  shareVat,
  vatEntriesOf,
  vatLinesToSave,
} from './vat-entries';

export interface TrackerVatProps {
  /**
   * The amount to break down, VAT included. Set it together with the value of the field: with the lines
   * of one expense and the amount of another, the lines would be worked out again.
   */
  amountCents: Signal<number | null>;
}

interface VatState {
  readonly entries: readonly TrackerVatEntry[];
  /** The lines as they were given, with their amount, until somebody changes them here. */
  readonly saved: {
    readonly amountCents: number | null;
    readonly lines: readonly TrackerVatLine[];
  } | null;
}

/** What the field says under the rows. */
interface VatNote {
  readonly key: string;
  readonly kind: 'hint' | 'remaining' | 'warning';
  readonly amount?: string;
}

/**
 * The VAT of an expense (`tracker-vat`), which is always optional. Somebody picks the rates of the
 * receipt, and the field works out the base and the VAT; with several rates they type the bases and the
 * last one is worked out.
 *
 * Its value is a list of lines, or null when the VAT is not broken down. It never has an error: lines
 * that go past the amount give a warning, and the value is null.
 */
@Component({
  selector: 'tracker-vat-type',
  imports: [
    FormsModule,
    MatButton,
    MatError,
    MatFormField,
    MatIcon,
    MatInput,
    MatLabel,
    MatSuffix,
    ReactiveFormsModule,
    TrackerCentsInputDirective,
    TranslatePipe,
  ],
  templateUrl: './vat-type.component.html',
  styles: `
    .vat {
      font-size: var(--amount-medium-size);
      font-weight: var(--amount-medium-weight);
      line-height: var(--amount-medium-line-height);
    }
  `,
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrackerVatTypeComponent extends TrackerFieldType<TrackerVatProps> implements OnInit {
  readonly #injector = inject(Injector);
  readonly #destroyRef = inject(DestroyRef);

  private readonly rateButtons = viewChildren<ElementRef<HTMLButtonElement>>('rateButton');
  private readonly otherButton = viewChild.required<ElementRef<HTMLButtonElement>>('otherButton');
  private readonly otherInput = viewChild<ElementRef<HTMLInputElement>>('otherInput');

  protected readonly formatRate = formatVatRate;

  /** What the form last wrote, in an object so that writing null twice counts as two times. */
  readonly #written = signal<{ readonly lines: readonly TrackerVatLine[] }>({ lines: [] });
  readonly #state = linkedSignal<VatState>(() => {
    const { lines } = this.#written();
    const amountCents = untracked(this.props.amountCents);

    return {
      entries: vatEntriesOf(amountCents, lines),
      saved: lines.length ? { amountCents, lines } : null,
    };
  });

  /** The less common rates, which stay on offer after they are taken out. */
  readonly #otherRates = signal<readonly number[]>([]);
  protected readonly rates = computed(() => [
    ...new Set([
      ...COMMON_VAT_RATES,
      ...this.#otherRates(),
      ...this.#state().entries.map(({ rate }) => rate),
    ]),
  ]);
  protected readonly chosenRates = computed(
    () => new Set(this.#state().entries.map(({ rate }) => rate))
  );

  /** Saved lines are shown as they are: working them out again could move a cent. */
  readonly #breakdown = computed<TrackerVatBreakdown>(() => {
    const amountCents = this.props.amountCents();
    const { entries, saved } = this.#state();

    if (!saved || saved.amountCents !== amountCents) {
      return shareVat(amountCents, entries);
    }

    const covered = saved.lines.reduce((sum, line) => sum + line.baseCents + line.vatCents, 0);

    return { lines: saved.lines, remainingCents: (amountCents ?? 0) - covered, excessCents: 0 };
  });

  protected readonly rows = computed(() =>
    this.#state().entries.map(({ rate, baseCents }, index) => {
      const line = this.#breakdown().lines[index];

      return {
        rate,
        typedBase: baseCents,
        shownBase: line && Math.abs(line.baseCents),
        shownVat: line && formatCents(Math.abs(line.vatCents)),
      };
    })
  );

  protected readonly note = computed<VatNote | null>(() => {
    const { lines, excessCents, remainingCents } = this.#breakdown();

    if (!lines.length) {
      return null;
    }

    if (!this.props.amountCents()) {
      return { kind: 'hint', key: 'fields.vat.noAmount' };
    }

    if (excessCents) {
      const amount = formatCents(Math.abs(excessCents));

      return { kind: 'warning', key: 'fields.vat.excess', amount };
    }

    if (lines.includes(null)) {
      return { kind: 'hint', key: 'fields.vat.missingBase' };
    }

    return remainingCents
      ? {
          kind: 'remaining',
          key: 'fields.vat.remaining',
          amount: formatCents(Math.abs(remainingCents)),
        }
      : null;
  });

  protected readonly otherRate = new FormControl('', { nonNullable: true });
  protected readonly isOtherOpen = signal(false);
  readonly #hasOtherError = signal(false);
  protected readonly otherErrorMatcher: ErrorStateMatcher = {
    isErrorState: () => this.#hasOtherError(),
  };

  #isOwnWrite = false;

  constructor() {
    super();

    this.otherRate.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.#hasOtherError.set(false));
  }

  ngOnInit(): void {
    this.#written.set({ lines: this.formControl.value ?? [] });

    this.formControl.valueChanges
      .pipe(takeUntilDestroyed(this.#destroyRef))
      .subscribe((lines: readonly TrackerVatLine[] | null) => {
        if (!this.#isOwnWrite) {
          this.#written.set({ lines: lines ?? [] });
          this.#closeOther();
        }
      });

    // Not in the constructor: it would run before the saved lines are read, and write over them.
    effect(
      () => {
        const lines = vatLinesToSave(this.#breakdown());

        untracked(() => this.#write(lines));
      },
      { injector: this.#injector }
    );
  }

  protected toggleRate(rate: number): void {
    const { entries } = this.#state();

    this.#otherRates.update(rates => [...new Set([...rates, ...this.rates(), rate])]);

    const isChosen = entries.some(entry => entry.rate === rate);
    const order = this.rates();
    const changed = isChosen
      ? entries.filter(entry => entry.rate !== rate)
      : [...entries, { rate, baseCents: null }].sort(
          (one, other) => order.indexOf(one.rate) - order.indexOf(other.rate)
        );

    // A rate that is left alone takes the whole amount again.
    this.#setEntries(
      isChosen && changed.length === 1 ? [{ ...changed[0], baseCents: null }] : changed
    );
  }

  protected setBase(rate: number, baseCents: number | null): void {
    this.#setEntries(
      this.#state().entries.map(entry => (entry.rate === rate ? { rate, baseCents } : entry))
    );
  }

  protected toggleOther(): void {
    if (this.isOtherOpen()) {
      this.#closeOther();

      return;
    }

    this.isOtherOpen.set(true);
    this.#focusAfterRender(() => this.otherInput());
  }

  /**
   * Adds the rate written by hand.
   * @param {Event} event The press, or the Enter, which would submit the form.
   * @returns {void}
   */
  protected addOther(event: Event): void {
    event.preventDefault();

    const rate = parsePercentage(this.otherRate.value);

    if (rate === null) {
      this.#hasOtherError.set(true);
      this.otherInput()?.nativeElement.focus();

      return;
    }

    if (!this.chosenRates().has(rate)) {
      this.toggleRate(rate);
    }

    this.#closeOther();
    this.#focusAfterRender(() => this.rateButtons()[this.rates().indexOf(rate)]);
  }

  /**
   * Closes the rate written by hand, and not the dialog around the form.
   * @param {Event} event The Escape.
   * @returns {void}
   */
  protected cancelOther(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.#closeOther();
    this.otherButton().nativeElement.focus();
  }

  #closeOther(): void {
    this.isOtherOpen.set(false);
    this.otherRate.setValue('');
  }

  #setEntries(entries: readonly TrackerVatEntry[]): void {
    this.#state.set({ entries, saved: null });
  }

  #write(lines: TrackerVatLine[] | null): void {
    if (isSameVat(lines, this.formControl.value)) {
      return;
    }

    this.#isOwnWrite = true;
    this.formControl.setValue(lines);
    this.formControl.markAsDirty();
    this.#isOwnWrite = false;
  }

  #focusAfterRender(find: () => ElementRef<HTMLElement> | undefined): void {
    afterNextRender(() => find()?.nativeElement.focus({ preventScroll: true }), {
      injector: this.#injector,
    });
  }
}
