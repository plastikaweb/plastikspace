import { Directive, inject, input, TemplateRef } from '@angular/core';

/** What a cell template receives: the row, and its zero-based position in the rendered data. */
export interface SharedTableCellContext<T> {
  $implicit: T;
  index: number;
}

/**
 * Replaces the default rendering of one column of `plastik-shared-table`.
 *
 * ```html
 * <plastik-shared-table [data]="rows()" …>
 *   <ng-template let-row plastikTableCell="status" [plastikTableCellOf]="rows()">…</ng-template>
 * </plastik-shared-table>
 * ```
 *
 * The template must be a direct child of the table. The column keeps its `formatting`, which is
 * what the table draws when no template names its key.
 */
@Directive({
  selector: 'ng-template[plastikTableCell]',
})
export class SharedTableCellDirective<T> {
  /** The `key` of the column this template draws. */
  readonly columnKey = input.required<string>({ alias: 'plastikTableCell' });

  /** The rows of the table. Read by the compiler only, to type the template's row. */
  readonly plastikTableCellOf = input<readonly T[]>([]);

  readonly templateRef = inject<TemplateRef<SharedTableCellContext<T>>>(TemplateRef);

  /**
   * Types the template's context from the rows bound to `plastikTableCellOf`.
   * @template T The row type.
   * @param {SharedTableCellDirective<T>} _directive The directive on the template.
   * @param {unknown} context The context the table passes.
   * @returns {boolean} True for any context: the table builds it itself, always as an object.
   */
  static ngTemplateContextGuard<T>(
    _directive: SharedTableCellDirective<T>,
    context: unknown
  ): context is SharedTableCellContext<T> {
    return context !== null;
  }
}
