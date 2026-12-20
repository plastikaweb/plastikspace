import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatChipListbox, MatChipListboxChange, MatChipOption } from '@angular/material/chips';
import { MatIcon } from '@angular/material/icon';
import { MatMenu, MatMenuItem, MatMenuTrigger } from '@angular/material/menu';
import { FieldType, FieldTypeConfig } from '@ngx-formly/core';
import { Observable } from 'rxjs';

import { SharedFilterBarComponent } from './shared-filter-bar.component';

/** The name the type is registered under: the `type` of a field that uses it. */
export const FILTER_CHIPS_TYPE = 'filter-chips';

/** One choice of the filter. */
export interface FilterChipsOption<T = unknown> {
  readonly value: T;
  readonly label: string;
  /** How many rows the choice would show, said after its label. Left out, or null: no figure. */
  readonly count?: number | null;
}

export type FilterChipsProps = FieldTypeConfig['props'] & {
  options?: readonly FilterChipsOption[] | Observable<readonly FilterChipsOption[]>;
};

/**
 * A filter with a few exclusive choices, one of them always chosen (`filter-chips`): a row of
 * pills, the chosen one filled. In a compact filter bar it is one button that says the choice
 * and opens the others in a menu.
 *
 * `props.label` names the group; `props.options` holds the choices, as a list or as a stream
 * when their figures change with each read.
 */
@Component({
  selector: 'plastik-filter-chips-type',
  imports: [
    MatButton,
    MatChipListbox,
    MatChipOption,
    MatIcon,
    MatMenu,
    MatMenuItem,
    MatMenuTrigger,
  ],
  templateUrl: './filter-chips-type.component.html',
  styleUrl: './filter-chips-type.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FilterChipsTypeComponent extends FieldType<FieldTypeConfig<FilterChipsProps>> {
  readonly #filterBar = inject(SharedFilterBarComponent, { optional: true });

  /** Whether the bar around the field, when there is one, is compact. */
  protected readonly isCompact = computed(() => this.#filterBar?.isCompact() ?? false);

  /**
   * The choices. A stream that has not answered yet gives none.
   * @returns {readonly FilterChipsOption[]} The choices.
   */
  protected get choices(): readonly FilterChipsOption[] {
    const { options } = this.props;

    return Array.isArray(options) ? (options as readonly FilterChipsOption[]) : [];
  }

  /**
   * The chosen one: the first while the field holds no value.
   * @returns {FilterChipsOption | undefined} The choice, or none while there are no choices.
   */
  protected get chosen(): FilterChipsOption | undefined {
    return this.choices.find(({ value }) => value === this.formControl.value) ?? this.choices[0];
  }

  /**
   * What a choice reads: its label, and its figure when it has one.
   * @param {FilterChipsOption} [option] The choice.
   * @returns {string} The text.
   */
  protected textOf(option?: FilterChipsOption): string {
    if (!option) {
      return '';
    }

    return option.count === null || option.count === undefined
      ? option.label
      : `${option.label} · ${option.count}`;
  }

  /**
   * Takes the chip the user clicked.
   *
   * A click on the chosen chip deselects it, and the listbox then reports no value. The filter
   * always has a choice, so the chip is chosen again and nothing else happens.
   * @param {MatChipListboxChange} change The listbox's change.
   * @returns {void}
   */
  protected onChipChange(change: MatChipListboxChange): void {
    if (change.value === undefined) {
      change.source.value = this.chosen?.value;

      return;
    }

    this.choose(change.value);
  }

  /**
   * Sets the filter to one of its choices.
   * @param {unknown} value The value of the choice.
   * @returns {void}
   */
  protected choose(value: unknown): void {
    if (value !== this.formControl.value) {
      this.formControl.setValue(value);
      this.formControl.markAsDirty();
    }
  }
}
