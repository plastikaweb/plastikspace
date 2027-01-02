import { DOCUMENT } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  input,
  LOCALE_ID,
  output,
  viewChildren,
} from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { capitalize } from '@plastik/shared/capitalize';
import { TrackerTagChipComponent } from '@plastik/tracker/ui';
import { focusNear, onlyPeriod, TrackerExpensesFilter } from '@plastik/tracker/util';

import { describeAmount } from './describe-filter';
import { TagLook } from './inject-tag-of';
import { isFocusLost } from './lost-focus';

/** One of the filters in use, and the filter without it. */
interface ActiveFilter {
  id: string;
  tag: TagLook;
  without: TrackerExpensesFilter;
}

/**
 * The filters that a list has besides its period, each one with a button that takes it out.
 */
@Component({
  selector: 'tracker-active-filters',
  imports: [MatButton, MatIcon, TrackerTagChipComponent, TranslatePipe],
  templateUrl: './tracker-active-filters.component.html',
  host: {
    role: 'group',
    class: 'mb-5 flex flex-wrap items-center gap-2',
    '[attr.aria-label]': 'label()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrackerActiveFiltersComponent {
  readonly filter = input.required<TrackerExpensesFilter>();
  /** The name of the group, already translated. */
  readonly label = input.required<string>();
  /** Gives the look of a tag by its id, also of one that is not there any more. */
  readonly tagOf = input.required<(id: string) => TagLook>();
  /** False where something else on the screen already clears them all. */
  readonly canClear = input(true);
  /** What takes the focus when no filter is left. */
  readonly fallback = input<ElementRef<HTMLElement>>();
  /** The filter to show now. */
  readonly changed = output<TrackerExpensesFilter>();

  readonly #document = inject(DOCUMENT);
  readonly #injector = inject(Injector);
  readonly #locale = inject(LOCALE_ID);
  readonly #translate = inject(TranslateService);

  private readonly removeButtons = viewChildren<unknown, ElementRef<HTMLElement>>('removeButton', {
    read: ElementRef,
  });

  protected readonly active = computed<ActiveFilter[]>(() => {
    const filter = this.filter();
    const tagOf = this.tagOf();
    const amount = describeAmount(filter, (key, params) => this.#translate.instant(key, params));

    return [
      ...filter.tags.map(id => ({ id, tag: tagOf(id), without: withoutWanted(filter, id) })),
      ...filter.withoutTags.map(id => ({
        id,
        tag: {
          ...tagOf(id),
          name: this.#translate.instant('expenses.filter.chips.without', { name: tagOf(id).name }),
        },
        without: { ...filter, withoutTags: filter.withoutTags.filter(one => one !== id) },
      })),
      ...(amount
        ? [
            {
              id: 'amount',
              tag: {
                name: capitalize(amount, this.#locale),
                color: '' as const,
                icon: '' as const,
              },
              without: { ...filter, minCents: null, maxCents: null },
            },
          ]
        : []),
    ];
  });

  protected remove(index: number): void {
    const { without } = this.active()[index];

    if (this.active().length === 1) {
      this.#leave();
    }

    this.changed.emit(without);
    this.#keepFocus(index);
  }

  protected clear(): void {
    this.#leave();
    this.changed.emit(onlyPeriod(this.filter().period));
  }

  protected toggleMode(): void {
    const filter = this.filter();

    this.changed.emit({ ...filter, tagsMode: filter.tagsMode === 'all' ? 'any' : 'all' });
  }

  /** Gives the focus away before the last filter goes: this component goes with it. */
  #leave(): void {
    this.fallback()?.nativeElement.focus({ preventScroll: true });
  }

  /**
   * Keeps the focus near the button that has just been pressed, which goes with its filter.
   * @param {number} index Its position.
   */
  #keepFocus(index: number): void {
    const fallback = this.fallback();

    afterNextRender(
      () => {
        if (isFocusLost(this.#document, () => true)) {
          focusNear(this.removeButtons(), index, fallback);
        }
      },
      { injector: this.#injector }
    );
  }
}

/**
 * Takes a tag out of the ones that a filter asks for.
 * @param {TrackerExpensesFilter} filter The filter.
 * @param {string} id The id of the tag.
 * @returns {TrackerExpensesFilter} The filter without it. One tag alone has no way to combine.
 */
function withoutWanted(filter: TrackerExpensesFilter, id: string): TrackerExpensesFilter {
  const tags = filter.tags.filter(one => one !== id);

  return { ...filter, tags, tagsMode: tags.length > 1 ? filter.tagsMode : 'any' };
}
