import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  computed,
  forwardRef,
  inject,
  input,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { BaseEntity } from '@plastik/core/entities';
import { FormattingTypes } from '@plastik/shared/formatters';
import {
  TableColumnFormatting,
  TableControlAction,
  TablePaginationVisibility,
  TableSortingConfig,
} from '@plastik/shared/table/entities';
import { SharedTableUiComponent } from '@plastik/shared/table/ui';

const INPUT_TABLE_ACCESSOR = {
  provide: NG_VALUE_ACCESSOR,
  useExisting: forwardRef(() => InputTableComponent),
  multi: true,
};

@Component({
  selector: 'plastik-input-table',
  imports: [SharedTableUiComponent, MatInputModule],
  templateUrl: './input-table.component.html',
  styleUrl: './input-table.component.scss',
  providers: [INPUT_TABLE_ACCESSOR],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InputTableComponent<T extends BaseEntity> implements ControlValueAccessor {
  protected readonly cdr = inject(ChangeDetectorRef);

  readonly value = signal<T[]>([]);
  readonly disabled = signal<boolean>(false);
  readonly tablePaginationVisibility = signal<TablePaginationVisibility>({
    hideRangeLabel: true,
    hideRangeButtons: true,
  });

  readonly tableData = input<T[]>([]);
  readonly tableCaption = input<string>('');
  readonly tableColumnProperties = input<TableColumnFormatting<T, FormattingTypes>[]>([]);
  readonly tableDataLength = input<number>();
  readonly tableSorting = input<TableSortingConfig>();
  readonly tableActions = input<TableControlAction<T>>();
  readonly tableExtraRowStyles = input<(element: T) => string>();
  readonly tableRowValueConditionFn = input<(element: T) => boolean>();
  readonly tableNoPagination = input<boolean>(false);
  readonly label = input<string>('');

  readonly computedTableData = computed(() => {
    if (!this.tableData() || this.tableData().length === 0) {
      return this.value();
    }
    if (this.value() && this.value().length > 0) {
      return this.tableData().map(
        element =>
          this.value().find(selectedElement => selectedElement.id === element.id) ?? element
      );
    }

    return this.tableData();
  });

  writeValue(value: T[]): void {
    if (!value || value.length === 0) {
      return;
    }
    if (value.length !== this.value().length) {
      this.value.set(value);
    }
  }
  registerOnChange(fn: (value: T[]) => void): void {
    this.#onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.#onTouch = fn;
  }
  setDisabledState?(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
  }

  protected onGetChangedData(changed?: T): void {
    const addOrRemoveElement = changed ? this.tableRowValueConditionFn()?.(changed) : false;

    const currentValue = this.value();
    const isInValue = currentValue.some(element => element.id === changed?.id);

    if (addOrRemoveElement && !isInValue && changed) {
      this.value.set([...currentValue, changed]);
    } else if (!addOrRemoveElement && isInValue) {
      this.value.set(currentValue.filter(element => element.id !== changed?.id));
    } else if (addOrRemoveElement && isInValue && changed) {
      const updatedValue = currentValue.map(element =>
        element.id === changed?.id ? changed : element
      );

      this.value.set(updatedValue);
    } else {
      this.value.set(currentValue);
    }

    this.#onChange(this.value());
    this.#onTouch();
    this.cdr.detectChanges();
  }

  // eslint-disable-next-line @typescript-eslint/no-empty-function, @typescript-eslint/no-explicit-any
  #onChange: (_: any) => void = () => {};
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  #onTouch: () => void = () => {};
}
