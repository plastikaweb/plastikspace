import { DOCUMENT } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  Injector,
  input,
  linkedSignal,
  output,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import { FormGroup } from '@angular/forms';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatTooltip } from '@angular/material/tooltip';
import { FormlyFieldConfig, FormlyForm, FormlyFormOptions } from '@ngx-formly/core';
import { deepClone } from '@plastik/shared/objects';

/** The width of the bar, in rem, below which it is compact unless the page says otherwise. */
export const SHARED_FILTER_BAR_COMPACT_BELOW_REM = 60;

/**
 * The attribute that ties the two forms of one control, wide and compact: both carry the same
 * value, and the focus goes from the one that leaves to the one that comes.
 */
export const FILTER_BAR_FOCUS_ATTRIBUTE = 'data-filter-bar-focus';

const FOCUSABLE = 'button, input, select, textarea, [tabindex]:not([tabindex="-1"])';

/**
 * One filter as the bar compares it: nothing, an empty text and a text of spaces are the same.
 * @param {unknown} value The value of one filter.
 * @returns {string} What stands for the value in a comparison.
 */
function comparable(value: unknown): string {
  if (value === null || value === undefined) {
    return '';
  }

  return typeof value === 'string' ? value.trim() : JSON.stringify(value);
}

/**
 * Whether two sets of filters ask for the same list.
 * @param {object} one A set of filters.
 * @param {object} other Another one.
 * @returns {boolean} Whether every filter holds the same in both.
 */
export function areSameFilters(one: object, other: object): boolean {
  const first = one as Record<string, unknown>;
  const second = other as Record<string, unknown>;

  return [...new Set([...Object.keys(first), ...Object.keys(second)])].every(
    key => comparable(first[key]) === comparable(second[key])
  );
}

/**
 * The filter bar of a list: a strip with the filters, which are the fields of a Formly config
 * (a search, the `filter-chips` type of this library, any other type) and, at its end, what they
 * leave in a few words and a button that clears them while one is set.
 *
 * The page owns the filters: it gives them in `model`, hears every change in `changeFilters` and
 * says in `emptyModel` what the list shows with none set. The bar never reads or writes an
 * address.
 *
 * Narrower than `compactBelowRem`, the bar is compact: the clear button is its icon, and a field
 * type that asks the bar (as `filter-chips` does) takes its small form. A control that changes
 * form while it has the focus hands it to its other form (`FILTER_BAR_FOCUS_ATTRIBUTE`).
 */
@Component({
  selector: 'plastik-shared-filter-bar',
  imports: [FormlyForm, MatButton, MatIcon, MatIconButton, MatTooltip],
  templateUrl: './shared-filter-bar.component.html',
  styleUrl: './shared-filter-bar.component.scss',
  // The fields are drawn by Formly, outside this template: only unscoped rules reach their boxes.
  // Every rule of the stylesheet starts at the bar's own element.
  encapsulation: ViewEncapsulation.None,
  host: { '[class.is-compact]': 'isCompact()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SharedFilterBarComponent<T extends object> {
  /** The filters, as Formly fields. Each field's `key` is a property of the model. */
  readonly fields = input.required<FormlyFieldConfig[]>();
  /** What the list is filtered by now. */
  readonly model = input.required<T>();
  /** The filters of a list with none set: what the clear button goes back to. */
  readonly emptyModel = input.required<T>();
  /** The text of the clear button, and its name when it is only an icon. */
  readonly clearLabel = input.required<string>();
  /**
   * What the filters leave, in a few words («3 addresses»): a quiet line at the end of the bar,
   * before the clear button. Plain text, not a live region: the page announces its own reads.
   */
  readonly summary = input<string>();
  /** The width of the bar, in rem, below which it is compact. */
  readonly compactBelowRem = input(SHARED_FILTER_BAR_COMPACT_BELOW_REM);

  /** The filters after each change, the clear included. */
  readonly changeFilters = output<T>();

  readonly #document = inject(DOCUMENT);
  readonly #host = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly #injector = inject(Injector);

  /**
   * The width the bar has. The window is never narrower than the bar, so its width settles the
   * first paint of a phone; the observer below corrects the rest.
   */
  readonly #width = signal(this.#document.defaultView?.innerWidth ?? Infinity);

  /** Whether the bar is too narrow for the whole of its filters. Field types may read it. */
  readonly isCompact = computed(() => this.#width() < this.compactBelowRem() * this.#rootFontSize);

  /** The filters as last told by the page or by a field. */
  readonly #filters = linkedSignal<T>(() => this.model());

  protected readonly isFiltering = computed(
    () => !areSameFilters(this.#filters(), this.emptyModel())
  );

  protected readonly form = new FormGroup({});
  protected readonly options: FormlyFormOptions = {};

  /**
   * The object Formly reads and writes. It is replaced only when the page asks for filters the
   * fields do not hold: the page tells back every change it hears, and a new object for those
   * would rebuild the fields under what is being typed.
   */
  protected readonly formModel = linkedSignal<T, T>({
    source: this.model,
    computation: (next, previous) =>
      previous && areSameFilters(next, previous.value) ? previous.value : deepClone(next),
  });

  readonly #rootFontSize = parseFloat(
    this.#document.defaultView?.getComputedStyle(this.#document.documentElement).fontSize || '16'
  );

  constructor() {
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(([entry]) => {
        const { width } = entry.contentRect;

        // Hidden, it measures nothing.
        if (width > 0) {
          this.#resize(width);
        }
      });

      observer.observe(this.#host.nativeElement);
      inject(DestroyRef).onDestroy(() => observer.disconnect());
    }
  }

  /**
   * Clears every filter and tells the page. The clear button leaves with the last filter, so the
   * focus goes to the first field of the bar.
   * @returns {void}
   */
  clear(): void {
    const empty = this.emptyModel();

    this.formModel.set(deepClone(empty));
    this.#filters.set(empty);
    this.changeFilters.emit(deepClone(empty));
    this.#host.nativeElement
      .querySelector<HTMLElement>('formly-form :is(input, select, textarea, button)')
      ?.focus();
  }

  /**
   * Takes the bar's new width. When the bar changes form, the control that had the focus is
   * destroyed with its form: the focus goes to the same control in the new one.
   * @param {number} width The width of the bar, in pixels.
   * @returns {void}
   */
  #resize(width: number): void {
    const isCompactBefore = this.isCompact();
    const slot = this.#focusedSlot();

    this.#width.set(width);

    if (slot !== null && this.isCompact() !== isCompactBefore) {
      afterNextRender(() => this.#focusSlot(slot), { injector: this.#injector });
    }
  }

  /**
   * The control of the bar that has the focus, when it has two forms.
   * @returns {string | null} Its `FILTER_BAR_FOCUS_ATTRIBUTE`, or null.
   */
  #focusedSlot(): string | null {
    const active = this.#document.activeElement;

    if (!active || !this.#host.nativeElement.contains(active)) {
      return null;
    }

    return (
      active.closest(`[${FILTER_BAR_FOCUS_ATTRIBUTE}]`)?.getAttribute(FILTER_BAR_FOCUS_ATTRIBUTE) ??
      null
    );
  }

  /**
   * Gives the focus back to a control in its new form.
   *
   * It goes to the element that carries the control's `FILTER_BAR_FOCUS_ATTRIBUTE`, or to its first
   * focusable part; nothing moves when the focus is already in the bar.
   * @param {string} slot The `FILTER_BAR_FOCUS_ATTRIBUTE` of the control.
   * @returns {void}
   */
  #focusSlot(slot: string): void {
    const host = this.#host.nativeElement;

    if (host.contains(this.#document.activeElement)) {
      return;
    }

    const target = Array.from(
      host.querySelectorAll<HTMLElement>(`[${FILTER_BAR_FOCUS_ATTRIBUTE}]`)
    ).find(element => element.getAttribute(FILTER_BAR_FOCUS_ATTRIBUTE) === slot);
    const focusable = target?.matches(FOCUSABLE)
      ? target
      : target?.querySelector<HTMLElement>(FOCUSABLE);

    focusable?.focus();
  }

  /**
   * Tells the page what a field changed.
   * @param {T} model The filters after the change.
   * @returns {void}
   */
  protected onModelChange(model: T): void {
    const filters = deepClone(model);

    this.#filters.set(filters);
    this.changeFilters.emit(filters);
  }
}
