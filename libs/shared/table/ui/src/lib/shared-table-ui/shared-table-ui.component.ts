import { LiveAnnouncer } from '@angular/cdk/a11y';
import { CdkTableModule } from '@angular/cdk/table';
import { CdkTextareaAutosize } from '@angular/cdk/text-field';
import {
  KeyValuePipe,
  NgComponentOutlet,
  NgOptimizedImage,
  NgTemplateOutlet,
} from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  effect,
  ElementRef,
  inject,
  input,
  output,
  signal,
  TemplateRef,
  viewChild,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxChange, MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatRadioChange, MatRadioModule } from '@angular/material/radio';
import { MatSelectChange, MatSelectModule } from '@angular/material/select';
import { MatSlideToggleChange, MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSort, MatSortModule, Sort } from '@angular/material/sort';
import { MatTable, MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';
import { EntityId } from '@ngrx/signals/entities';
import { TranslatePipe } from '@ngx-translate/core';
import { BaseEntity, SortConfig } from '@plastik/core/entities';
import {
  FormattingTypes,
  SafeFormattedPipe,
  SharedUtilFormattersModule,
} from '@plastik/shared/formatters';
import { isEmpty } from '@plastik/shared/objects';
import {
  EditableAttributeBase,
  isCheckboxTypeGuard,
  isDynamicComponentTypeGuard,
  isNumberTypeGuard,
  isRadioTypeGuard,
  isSelectTypeGuard,
  isTextareaTypeGuard,
  isTextTypeGuard,
  isToggleTypeGuard,
  PageEventConfig,
  TableColumnFormatting,
  TableControlTexts,
  TableDefinition,
  TablePaginationVisibility,
  TableSortingConfig,
  TableSortTexts,
} from '@plastik/shared/table/entities';

import { OrderTableActionsElementsPipe } from '../utils/order-table-actions-elements.pipe';
import { SharedTableCellDirective } from '../utils/shared-table-cell.directive';

const DEFAULT_CONTROL_TEXTS: TableControlTexts = {
  actions: 'common.actions',
  details: 'common.details',
  expand: 'common.a11y.expandRow',
  collapse: 'common.a11y.collapseRow',
};

@Component({
  selector: 'plastik-shared-table',
  imports: [
    RouterLink,
    KeyValuePipe,
    NgComponentOutlet,
    NgTemplateOutlet,
    CdkTableModule,
    CdkTextareaAutosize,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatTooltipModule,
    MatIconModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatCheckboxModule,
    MatRadioModule,
    MatSlideToggleModule,
    NgOptimizedImage,
    SharedUtilFormattersModule,
    OrderTableActionsElementsPipe,
    SafeFormattedPipe,
    TranslatePipe,
  ],
  templateUrl: './shared-table-ui.component.html',
  styleUrl: './shared-table-ui.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SharedTableUiComponent<T extends BaseEntity & { [key: string]: unknown }> {
  /**
   * Rows that will populate the table.
   */
  readonly rows = input.required<T[]>();

  /**
   * Table columns structure.
   */
  readonly columnProperties = input.required<TableColumnFormatting<T, FormattingTypes>[]>();

  /**
   * The total number of items available for the current table data request.
   * Used for pagination and to show the total number of items.
   */
  readonly resultsLength = input.required<number>();

  /**
   * Pagination configuration.
   */
  readonly pagination = input<PageEventConfig>();

  /**
   * Remove pagination component to the table. Present by default.
   */
  readonly noPagination = input<boolean>(false);

  /**
   * Sets the pagination elements visibility configuration.
   */
  readonly paginationVisibility = input<Partial<TablePaginationVisibility> | undefined>({
    hideRangeButtons: false,
    hideRangeLabel: false,
  });

  /**
   * Main title of the table.
   */
  readonly caption = input<TableDefinition<T>['caption']>('');

  /**
   * Table sorting configuration.
   */
  readonly sort = input<TableSortingConfig>();

  /**
   * The texts of sorting, for a translated interface. Without them the table keeps its own.
   */
  readonly sortTexts = input<TableSortTexts>();

  /**
   * Translation keys of the headers and buttons the table writes itself.
   */
  readonly controlTexts = input<TableControlTexts>(DEFAULT_CONTROL_TEXTS);

  /**
   * Table actions configuration.
   */
  readonly actions = input<TableDefinition<T>['actions']>();

  readonly filterCriteria = input<Record<string, string>>({});

  readonly filterPredicate = input<(row: T, criteria: Record<string, string>) => boolean>();

  readonly extraRowStyles = input<TableDefinition<T>['extraRowStyles']>();

  readonly actionsColStyles = input<TableDefinition<T>['actionsColStyles']>();

  readonly rowHeight = input<TableDefinition<T>['rowHeight']>('unset');

  readonly expandable = input<boolean>(false);

  readonly expandedElementId = input<EntityId | null>(null);

  readonly expandedDetailTpl = input<TemplateRef<unknown> | null>(null);

  /**
   * Text shown until the deferred table renders.
   */
  readonly loadingText = input<string>('Carregant les dades...');

  /**
   * Name of the scroll container. When set, and only while the table is clipped sideways, the
   * container becomes a named region that the keyboard can reach and scroll. Empty turns it off.
   */
  readonly scrollRegionLabel = input<string>('');

  /**
   * An Output emitter to send table pagination changes.
   */
  readonly changePagination = output<PageEventConfig>();

  /**
   * An Output emitter to send table sorting changes.
   */
  readonly changeSorting = output<SortConfig>();

  /**
   * An Output emitter to send table delete action.
   */
  readonly delete = output<T>();

  readonly getChangedData = output<T | undefined>();

  protected readonly matSort = viewChild<MatSort | null>(MatSort);
  protected readonly matPaginator = viewChild<MatPaginator | null>(MatPaginator);

  /** The cell templates projected into the table, by the column key each one draws. */
  protected readonly cellDefs =
    contentChildren<SharedTableCellDirective<T>>(SharedTableCellDirective);
  protected readonly cellTemplates = computed(
    () => new Map(this.cellDefs().map(cellDef => [cellDef.columnKey(), cellDef.templateRef]))
  );

  protected readonly scroller = viewChild<ElementRef<HTMLElement>>('scroller');
  protected readonly tableElement = viewChild(MatTable, { read: ElementRef });
  protected readonly isClipped = signal(false);
  protected readonly isScrollRegion = computed(
    () => this.scrollRegionLabel() !== '' && this.isClipped()
  );

  protected dataSource = new MatTableDataSource<T>();
  protected readonly columnsToDisplay = computed(() => {
    const actions = this.actions();
    const cols = this.columnProperties().map(property => property.key) || [];

    return [
      ...(this.expandable() ? ['expand'] : []),
      ...cols,
      ...(!!actions && !isEmpty(actions) ? ['actions'] : []),
    ];
  });

  protected isNumber = isNumberTypeGuard;
  protected isText = isTextTypeGuard;
  protected isTextarea = isTextareaTypeGuard;
  protected isSelect = isSelectTypeGuard;
  protected isCheckBox = isCheckboxTypeGuard;
  protected isRadio = isRadioTypeGuard;
  protected isToggle = isToggleTypeGuard;
  protected isDynamicComponent = isDynamicComponentTypeGuard;

  protected readonly expandedElement = signal<T | null>(null);
  readonly #liveAnnouncer = inject(LiveAnnouncer);

  constructor() {
    this.dataSource.sortingDataAccessor = (row: T, sortHeaderId: string): string | number => {
      const value = sortHeaderId.split('.').reduce((obj, key) => {
        return obj && typeof obj === 'object' ? (obj as Record<string, unknown>)[key] : obj;
      }, row as unknown) as unknown;

      if (value === null || value === undefined) return '';
      if (typeof value === 'number') return value;
      if (typeof value === 'boolean') return value ? 1 : 0;
      if (value instanceof Date) return value.getTime();

      return String(value).toLowerCase();
    };

    /**
     * Synchronize the data source with the rows input signal.
     */
    // eslint-disable-next-line id-denylist -- `data` is MatTableDataSource's own property.
    effect(() => (this.dataSource.data = this.rows()));

    /**
     * Synchronize the data source filter with the filter criteria and predicate input signals.
     */
    effect(() => {
      const criteria = this.filterCriteria();
      const predicate = this.filterPredicate();

      if (criteria && predicate) {
        this.dataSource.filterPredicate = (row: T) => {
          return predicate(row, criteria);
        };
        this.dataSource.filter = JSON.stringify(criteria);
      } else {
        this.dataSource.filter = '';
      }
    });

    /**
     * Synchronize the data source sort with the sort input and matSort viewChild signals.
     */
    effect(() => {
      const matSortInstance = this.matSort();
      const sortConfig = this.sort();

      if (matSortInstance && sortConfig) {
        matSortInstance.active = sortConfig[0] || '';
        matSortInstance.direction = sortConfig[1] || 'asc';
        this.dataSource.sort = matSortInstance;
      }
    });

    /**
     * Watch whether the table is wider than its container, only when a scroll region is asked for.
     * The table exists once its deferred block has rendered: the effect runs again then. Only the
     * observer writes `isClipped`; without a label `isScrollRegion` does not read it.
     */
    effect(onCleanup => {
      const scroller = this.scroller()?.nativeElement;
      const table = this.tableElement()?.nativeElement as HTMLElement | undefined;

      if (!scroller || this.scrollRegionLabel() === '' || typeof ResizeObserver === 'undefined') {
        return;
      }

      const observer = new ResizeObserver(() =>
        this.isClipped.set(scroller.scrollWidth - scroller.clientWidth > 1)
      );

      observer.observe(scroller);
      if (table) {
        observer.observe(table);
      }
      onCleanup(() => observer.disconnect());
    });

    /**
     * Synchronize the data source paginator with the matPaginator viewChild signal.
     */
    effect(() => {
      const paginator = this.matPaginator();

      if (paginator) {
        this.dataSource.paginator = paginator;
      }
    });
  }

  onChangePagination({ previousPageIndex, pageIndex, pageSize }: PageEventConfig) {
    if (pageSize !== this.pagination()?.pageSize) {
      pageIndex = 0;
    }
    this.changePagination.emit({
      previousPageIndex,
      pageIndex,
      pageSize,
    });
  }

  protected onChangeSorting({ active, direction }: SortConfig): void {
    this.changeSorting.emit({
      active,
      direction,
    });
    this.#announceSortChange({ active, direction });
  }

  /**
   * The description of a column's sort button.
   * @param {string} title The title of the column.
   * @returns {string} The description.
   */
  protected sortActionDescription(title: string): string {
    return this.sortTexts()?.action(title) ?? `Ordenar per ${title}`;
  }

  /**
   * The name that tells a row's expand button from the others.
   * @param {T} element The row.
   * @returns {string} The row's `name`, or an empty string when it has none.
   */
  protected rowName(element: T): string {
    return typeof element['name'] === 'string' ? element['name'] : '';
  }

  protected onDelete(event: Event, element: T): void {
    event.stopPropagation();
    this.delete.emit(element as T);
  }

  protected onInputChange(
    event: Event | MatSelectChange | MatCheckboxChange | MatRadioChange | MatSlideToggleChange,
    element: T,
    editableAttr: EditableAttributeBase<T>
  ): void {
    let value: string | number | boolean;

    if (event instanceof MatSelectChange || event instanceof MatRadioChange) {
      value = event.value;
    } else if (event instanceof MatCheckboxChange || event instanceof MatSlideToggleChange) {
      value = event.checked;
    } else {
      value = (event.target as HTMLInputElement).value;
    }
    const result = editableAttr.onChanges?.(value, element);

    this.getChangedData.emit(result);
  }

  protected updateExpandedElement(element: T | null): void {
    requestAnimationFrame(() => {
      this.expandedElement.set(this.expandedElement()?.id === element?.id ? null : element);
    });
  }

  #announceSortChange(sortState: Sort) {
    const texts = this.sortTexts();
    const column = this.columnProperties().find(({ sorting }) => sorting === sortState.active);
    const title = column?.title ?? sortState.active;

    if (texts) {
      this.#liveAnnouncer.announce(
        texts.announcement(title, sortState.direction),
        'assertive',
        1000
      );

      return;
    }

    if (sortState.direction) {
      this.#liveAnnouncer.announce(
        `Ordenant columna ${title} ${sortState.direction === 'asc' ? 'de forma ascendent' : 'de forma descendent'}`,
        'assertive',
        1000
      );
    } else {
      this.#liveAnnouncer.announce('Ordenació cancel·lada');
    }
  }
}
