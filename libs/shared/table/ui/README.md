# @plastik/shared/table/ui

![Nx](https://img.shields.io/badge/nx-143055?style=for-the-badge&logo=nx&logoColor=white)
![Angular Material](https://img.shields.io/badge/angular_material-%233f51b5?style=for-the-badge&logo=angular&logoColor=white)

- [@plastik/shared/table/ui](#plastiksharedtableui)
  - [Description](#description)
  - [HTML element](#html-element)
  - [Inputs](#inputs)
  - [Outputs](#outputs)
  - [Column options](#column-options)
  - [Cell templates](#cell-templates)
  - [Sideways scroll](#sideways-scroll)
  - [Example](#example)
    - [How to style](#how-to-style)
    - [Set global values for paginator](#set-global-values-for-paginator)
  - [Running unit tests](#running-unit-tests)
  - [Resources](#resources)

## Description

A container component to inject a configuration object and a data object to create a table automatically. It uses internally **Material Table**.

**Server-side pagination (PocketBase).** The built-in paginator paginates in the browser: the table
hands it to its `MatTableDataSource`, which slices the rows it received and overwrites the total
with their count.
A list paged by the server sets `[noPagination]="true"` and puts `<plastik-pagination plastikPocketbasePaginationNavigation>` under the table.
The paginator (`@plastik/pagination/ui`, `@plastik/pagination/util`) reads the store's `getPagination()`, as in eco-store's product and order lists.

## HTML element

`<plastik-shared-table>`

## Inputs

| Name                      | Type                                                     | Description                                                            | Default                                      |
| :------------------------ | :------------------------------------------------------- | :--------------------------------------------------------------------- | :------------------------------------------- |
| `rows`                    | `<T[]>`                                                  | The rows to fill the table with a generic type annotation.             | `[]`                                         |
| `columnProperties`        | `TableColumnFormatting<T, FormattingTypes>[]`            | Table structure skeleton.                                              | Required                                     |
| `resultsLength`           | `number`                                                 | The total number of items available for the current table data fields. | Required                                     |
| `sort`                    | `TableSortingConfig`                                     | The sorting configuration as an `[active, direction]` tuple.           |                                              |
| `sortTexts`               | `TableSortTexts`                                         | The texts of sorting; see [Sorting texts](#sorting-texts).             |                                              |
| `controlTexts`            | `TableControlTexts`                                      | Keys of the table's controls; see [Control texts](#control-texts).     | `common.*`                                   |
| `pagination`              | `PageEventConfig`                                        | The table pagination configuration.                                    |                                              |
| `noPagination`            | `boolean`                                                | Remove pagination component to the table.                              | `false`                                      |
| `paginationVisibility`    | `Partial<TablePaginationVisibility>`                     | Pagination visibility configuration.                                   | All properties are set to `false` by default |
| `caption`                 | `string`                                                 | Main title of the table.                                               |                                              |
| `actions`                 | `TableControlAction<T>`                                  | Table actions. configuration.                                          |                                              |
| `filterCriteria`          | `Record<string, string>`                                 | Table filter criteria configuration.                                   |                                              |
| `filterCriteriaPredicate` | `(data: T, criteria: Record<string, string>) => boolean` | Table filter criteria predicate.                                       |                                              |
| `extraRowStyles`          | `(element: T) => string`                                 | Table extra row styles configuration.                                  |                                              |
| `actionsColStyles`        | `string`                                                 | Table actions column styles configuration.                             | `''`                                         |
| `rowHeight`               | `string`                                                 | Table row height configuration.                                        | `'unset'`                                    |
| `expandable`              | `boolean`                                                | Table has expandable row behavior.                                     | `false`                                      |
| `expandableElementId`     | `EntityId\string\null`                                   | Table expandable element id.                                           | `null`                                       |
| `expandedDetailTpl`       | `TemplateRef<unknown>\null`                              | Table expandable element reference.                                    | `null`                                       |
| `loadingText`             | `string`                                                 | Text shown until the deferred table renders.                           | `'Carregant les dades...'`                   |
| `scrollRegionLabel`       | `string`                                                 | Name of the scroll container; see [Sideways scroll](#sideways-scroll). | `''`                                         |

## Outputs

| Name               | Type                            | Description                               |
| :----------------- | :------------------------------ | :---------------------------------------- |
| `changePagination` | `EventEmitter<PageEventConfig>` | Emits the pagination table configuration. |
| `changeSorting`    | `EventEmitter<SortConfig>`      | Emits the sorting configuration.          |
| `delete`           | `EventEmitter<T>`               | Emits the delete action for a row.        |
| `getChangedData`   | `T/undefined`                   | Emits the changed data for a row.         |

## Column options

Each entry of `columnProperties` is a `TableColumnFormatting` (`@plastik/shared/table/entities`). Besides its key, title and formatting, a column can set:

| Name                    | Type       | Description                                                                                     |
| :---------------------- | :--------- | :---------------------------------------------------------------------------------------------- |
| `cssClasses`            | `string[]` | Classes of the cell (and of its header), then of the element inside it.                         |
| `sticky`                | `boolean`  | Keeps the column in place at the start while the table scrolls sideways.                        |
| `stickyEnd`             | `boolean`  | Keeps the column in place at the end while the table scrolls sideways.                          |
| `isTitleVisuallyHidden` | `boolean`  | Renders the title for screen readers only: a column of actions still needs a header to be read. |

## Cell templates

A column renders its cells through its `formatting` unless the consumer projects a template for it:
an `<ng-template>` with `plastikTableCell` set to the column's key. The template receives the row as
its implicit value and the row's `index`. `plastikTableCellOf` takes the same rows as `rows` and
only gives the row its type in the template.

```html
<plastik-shared-table [rows]="rows()" [columnProperties]="columns" [resultsLength]="total()">
  <ng-template let-row plastikTableCell="status" [plastikTableCellOf]="rows()">
    <plastik-shared-chip [label]="row.status" />
  </ng-template>
</plastik-shared-table>
```

Import `SharedTableCellDirective` next to `SharedTableUiComponent`. A column still needs a
`formatting`: it is what the cell shows without a template. Text a user typed goes through the
`TEXT` formatting, which escapes it, or through a template; `CUSTOM` writes its result as HTML.

## Sorting texts

A column with `sorting` gets a header that sorts. The table describes that header's button and
announces each sort in Catalan, naming the column by its title. An interface in another language
passes `sortTexts`: two functions that write both texts from that title.

Material shows the arrow of a column that sorts, but is not the sorted one, only under the pointer
or the focus. `--plastik-mdc-table-sort-hint-opacity` (0 by default) shows it all the time, faint:

```scss
plastik-shared-table {
  --plastik-mdc-table-sort-hint-opacity: 0.4;
}
```

```ts
readonly sortTexts: TableSortTexts = {
  action: title => `Sort by ${title}`,
  announcement: (title, direction) => `Sorted by ${title}, ${direction}`,
};
```

A table that pages on its server orders there too: it passes the order as `sort` and reads the new
one from `changeSorting`. The table also sorts the rows it holds by the active sort id, read as a
path into the row, so give such a column a sort id that is not a property of the row: the rows then
stay as the server sent them.

## Control texts

The header of the actions column, the header of the expand column (read by screen readers only) and
the name of each expand button come from translation keys: `common.actions`, `common.details`,
`common.a11y.expandRow` and `common.a11y.collapseRow`. An app that draws those controls has them
in its translation files; the two button keys get the row's `name` as `name`, empty when it has
none. Write the placeholder as the app's parser reads it: `{name}` with the message format
compiler, `{{name}}` without it.

Other keys go in `controlTexts`:

```ts
readonly controlTexts: TableControlTexts = {
  actions: 'people.actions',
  details: 'people.details',
  expand: 'people.expand',
  collapse: 'people.collapse',
};
```

## Header fill

Material has no token for the background of the header row.
`--plastik-mdc-table-header-bg-color`, set on the table's host or above it, fills it (its sticky
cells inherit the fill); unset, the row keeps the table's background.

## Sideways scroll

The table scrolls sideways inside its own container once it is narrower than
`--plastik-mdc-table-min-width` (default `100%`, so it never scrolls). Set it to the sum of the
columns' minimum widths and give those widths to the columns through `cssClasses`; `sticky` and
`stickyEnd` then keep a column on each side in place.

With `scrollRegionLabel` set, and only while the table is clipped, the container becomes a named
region (`role="region"`, `tabindex="0"`, `aria-label`) that the keyboard can reach and scroll (WCAG
2.1.1), and the sticky columns get a hairline on their inner edge. Left empty, the table observes
nothing and renders as it always did.

## Example

```typescript
// table model

interface Data {
  id: string;
  title: string;
  startTime: string;
  percentage: number;
  parent: {
    approved: boolean;
    child: {
      title: string;
    };
  }
}

// data from API server

data: Data[] = [
  {
    id: '1',
    title: 'one',
    startingTime: '2021-10-01T00:00:00+00:00',
    percentage: 82,
    parent: {
      approved: true;
      child: {
        title: 'Row 1',
      }
    }
  },
  {
    id: '2',
    title: 'two',
    startingTime: '2021-11-01T00:00:00+00:00',
    percentage: 55,
    parent: {
      approved: false;
      child: {
        title: 'Row 2',
      }
    }
  }
];

// Table columns formatting configuration

const index: TableColumnFormatting<Data, CUSTOM> = {
  key: 'index',
  title: '',
  pathToKey: '',
  cssClasses: 'max-w-[4rem] lg:max-w-[10rem]',
  formatting: {
    type: CUSTOM,
    execute: (_, __, index) => String(index),
  },
};

const id: TableColumnFormatting<Data, TEXT> = {
  key: 'id',
  title: 'ID',
  pathToKey: 'id',
  formatting: {
    type: TEXT,
  },
};

const date: TableColumnFormatting<Data, DATE> = {
  key: 'startTime',
  title: 'Created',
  pathToKey: 'startTime',
  formatting: {
    type: DATE,
    extras: { numberDigitsInfo: 'longDate' },
  },
};

const columnProperties: TableColumnFormatting<Data, FormattingTypes>[] = [
  index,
  id,
  date,
];

export class DataFeatureSearchTableConfig {
  static getTableDefinition(): TableDefinition<Data> {
    return {
      ...defaultTableConfig,
      columnProperties,
      caption: 'Feature table',
    };
  }
}

resultsLength = 100; # This information normally will come from server

onChangeTablePagination(tablePagination: TablePagination) {
  // do whatever is needed with this data
}
```

```html
<!-- template -->

<plastik-shared-table
  [rows]="data"
  [columnProperties]="tableDefinition.columnProperties"
  [caption]="tableDefinition.caption"
  [sort]="tableDefinition.sort"
  [pagination]="tableDefinition.pagination"
  [resultsLength]="resultsLength"
  [paginationVisibility]="{
        hideRangeButtons: false,
        hideRangeLabel: true,
      }"
  (changePagination)="onChangeTablePagination($event)">
</plastik-shared-table>
```

### How to style

You can overwrite the styles from your main application declaring these CSS variables in your app `styles/_theme.scss` file:

```css
-  --plastik-mdc-table-row-min-height: 120px;
-  --plastik-mdc-table-min-width: 55rem;
```

`--plastik-mdc-table-min-width` can also be set on one table, as a style of its `<plastik-shared-table>` element.

### Set global values for paginator

Provide [MAT_PAGINATOR_DEFAULT_OPTIONS](https://material.angular.io/components/paginator/api#MAT_PAGINATOR_DEFAULT_OPTIONS) token with the desired values.

```typescript
{
  provide: MAT_PAGINATOR_DEFAULT_OPTIONS,
  useValue: {
    pageSize: 10,
    pageSizeOptions: [5, 10, 25],
    showFirstLastButtons: false,
  },
}
```

## Running unit tests

Run `nx test shared-table-ui` to execute the unit tests.

## Resources

- [Material Table](https://material.angular.io/components/table/overview)
- [Material Paginator](https://material.angular.io/components/paginator/overview)
- [Material Paginator Default Options](https://material.angular.io/components/paginator/api#MAT_PAGINATOR_DEFAULT_OPTIONS)
