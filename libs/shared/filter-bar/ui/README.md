# shared-filter-bar-ui

The filter bar of a list, and the Formly field type for a filter with a few exclusive choices.
Alias `@plastik/shared/filter-bar/ui`, project `shared-filter-bar-ui`, tags `scope:shared` +
`type:ui`.

- [SharedFilterBarComponent (`<plastik-shared-filter-bar>`)](#sharedfilterbarcomponent-plastik-shared-filter-bar)
- [The `filter-chips` field type](#the-filter-chips-field-type)
- [Usage](#usage)
- [Running unit tests](#running-unit-tests)

## SharedFilterBarComponent (`<plastik-shared-filter-bar>`)

A tinted strip with the filters of a list on one line while they fit. Its end says, in a few
words, what the filters leave, and holds a button that clears them while one is set. Every filter is a field of a Formly config: a search
(`input-search`, `@plastik/shared/form/input-search`), `filter-chips` below, or any other type.

The page owns the filters. It gives them in `model`, hears every change in `changeFilters` and
decides what they mean (a query parameter, a signal, a read). The bar never touches the address.

| Input             | Type                  | Default  | Description                                                              |
| :---------------- | :-------------------- | :------- | :----------------------------------------------------------------------- |
| `fields`          | `FormlyFieldConfig[]` | required | The filters. Each field's `key` is a property of the model.              |
| `model`           | `T`                   | required | What the list is filtered by now.                                        |
| `emptyModel`      | `T`                   | required | The filters of a list with none set: what the clear button goes back to. |
| `clearLabel`      | `string`              | required | The text of the clear button, and its name when it is only an icon.      |
| `summary`         | `string`              | none     | What the filters leave («3 addresses»): a quiet line before that button. |
| `compactBelowRem` | `number`              | `60`     | The width of the bar, in rem, below which it is compact.                 |

| Output          | Payload | Description                                        |
| :-------------- | :------ | :------------------------------------------------- |
| `changeFilters` | `T`     | The filters after each change, the clear included. |

| Member        | Description                                                                                  |
| :------------ | :------------------------------------------------------------------------------------------- |
| `clear()`     | Clears every filter, tells the page and moves the focus to the first field.                  |
| `isCompact()` | Whether the bar is narrower than `compactBelowRem`. A field type inside the bar may read it. |

Behavior worth knowing:

- **The clear button** shows while `model` differs from `emptyModel`; nothing, an empty text and a
  text of spaces count as the same. When it clears, it leaves, and the focus goes to the first
  field.
- **The summary** sits where its figure comes from, between the filters and the list they change.
  It is plain text, never a live region: the page that reads the list announces the result. A bar
  narrower than 24rem (a phone) drops it, so the filters keep to two lines.
- **The page tells back what it hears** (it sets its own state from `changeFilters`, and `model`
  follows). The bar keeps its fields when the filters that come back are the ones it holds, so a
  debounced search is never rewritten under what is being typed. Filters the page changes by
  itself (the back button, a link) replace what the fields hold.
- **Compact** follows the width of the bar itself, not of the window (a `ResizeObserver` on its
  host): a side navigation that opens makes the bar compact with the window as wide. The clear
  button is then its icon, named and with a tooltip, and the host carries `is-compact`.
- **Focus across the change of form.** A control that has the focus when the bar changes form is
  destroyed with that form. Both forms of one control carry the same `data-filter-bar-focus`
  value (`FILTER_BAR_FOCUS_ATTRIBUTE`), and the bar moves the focus to the new one: the element
  that carries it, or its first focusable part. A field type with two forms marks both; the clear
  button and `filter-chips` already do.
- **Layout.** The fields are the flex items of the strip. A field with
  `className: 'plastik-filter-bar-grow'` takes the room the others leave: up to 300px while the bar
  is wide, all of it when compact. The stylesheet is unscoped (the fields are drawn by Formly), and
  every rule starts at `plastik-shared-filter-bar`.
- **Density** is the page's: put Material's `form-field-density` on the bar's host from the page's
  stylesheet. The bar draws no skeleton either; the view that loads owns its own.
- **Icons**: `filter_alt_off`, plus `arrow_drop_down` and `check` for `filter-chips`. An app that
  ships a subset of Material Symbols lists them.

## The `filter-chips` field type

`provideFilterBarFormly()` registers it (`FILTER_CHIPS_TYPE`). A filter with a few exclusive
choices, one of them always chosen: a row of pills, the chosen one filled. A click on the chosen
pill changes nothing. In a compact filter bar it is one tonal button that says the choice
(`<label>: <choice>` as its accessible name) and opens the choices in a menu named after the
group, of `menuitemradio` items. The focus goes from the chosen pill to the button, and back. Outside a filter bar it is always the row of pills.

| Prop      | Type                                      | Description                                      |
| :-------- | :---------------------------------------- | :----------------------------------------------- |
| `label`   | `string`                                  | The name of the group, for assistive technology. |
| `options` | `FilterChipsOption[]` or a stream of them | The choices: `{ value, label, count? }`.         |

A choice with a `count` reads «label · count», a zero included; without one, or with `null`, only
its label. When the counts change with each read, give `options` as an observable: with
`translate: true`, the translate extension of `@plastik/shared/form/util` turns it into the
`props.options` expression and translates each `label`; without it, add
`expressions: { 'props.options': options$ }` yourself. Until the stream answers, the field draws
no choice.

## Usage

```ts
// The route of the page.
providers: [provideInputSearchFormly(), provideFilterBarFormly() /* + the translate extension */];
```

```ts
// The config, next to the component.
const fields: FormlyFieldConfig[] = [
  {
    key: 'search',
    type: 'input-search',
    className: 'plastik-filter-bar-grow',
    props: { label: 'orders.search', translate: true, noButton: true, resetSearch: true },
    modelOptions: { debounce: { default: 300 } },
  },
  {
    key: 'state',
    type: FILTER_CHIPS_TYPE,
    props: { label: 'orders.filter.label', translate: true, options: states$ },
  },
];
```

```html
<plastik-shared-filter-bar
  [clearLabel]="'orders.filter.clear' | translate"
  [emptyModel]="{ search: '', state: 'ALL' }"
  [fields]="fields"
  [model]="filters()"
  [summary]="'orders.count' | translate: { count: total() }"
  (changeFilters)="onFilters($event)" />
```

The first consumer is the member allowlist of eco-admin
(`libs/eco-admin/members/feature/src/eco-admin-allowlist-form.config.ts`).

## Running unit tests

Run `yarn nx test shared-filter-bar-ui` to execute the unit tests.
