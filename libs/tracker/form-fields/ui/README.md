# @plastik/tracker/form-fields/ui

The fields of an expense that Formly does not have: the amount, the tags and the VAT. The incomes will use them too.

`provideTrackerFormFields()` goes next to a Formly core provider, in whatever opens the form. The fields take their look from Material, so give the outline too:

```typescript
providers: [
  provideFormlyCore([withFormlyFormField()]),
  provideTrackerFormFields(),
  { provide: MAT_FORM_FIELD_DEFAULT_OPTIONS, useValue: { appearance: 'outline' } },
];
```

The three types, with their value and their `props`:

- **`TRACKER_AMOUNT_TYPE`**: whole cents, negative for a refund, and null while the text is not an amount. Zero is an error.
  - `isRefund`: a signal that the field and the form both change.
- **`TRACKER_TAGS_TYPE`**: a list of `TrackerTagValue`, with at least one.
  - `tags`: every tag, the archived ones too, with the most used first.
  - `uses`: how many expenses each one has, or null while it is not known.
  - `starters`: what to propose while no tag has expenses.
- **`TRACKER_VAT_TYPE`**: the VAT lines, or null with no breakdown. Never an empty list, and never an error.
  - `amountCents`: the amount to break down.

What the form has to do:

- **Create the tags.** The fields write nothing. A tag with no `id` in the value is new, or an archived one that comes back, and has to be written when the form is saved.
- **Settle the tags before saving.** Call `settleTypedTag(control)` before looking at whether the form is valid. The name of a tag there is goes in, and any other text becomes an error.
- **Set `amountCents` together with the VAT value.** With the lines of one expense and the amount of another, the lines are worked out again.
- **Reset `isRefund` with the form.** It is not part of the value.

`TrackerTagChipComponent` paints a tag, here and on the «Etiquetes» screen.

The application provides:

- The texts of `fields`, and `tags.uses`.
- The colors of `[data-tag]`, the `--amount-input-*` and `--amount-medium-*` properties, and the icons of the tags and the fields in its icon font.

Project `tracker-form-fields-ui`, tags `scope:tracker` + `type:ui`.

## Running unit tests

Run `yarn nx test tracker-form-fields-ui` to execute the unit tests.
