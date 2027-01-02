# shared-form-ui-datepicker

The `datepicker` field type of Formly on date-fns, with the buttons of its calendar translated.

`provideDatepickerFormly(locale)` goes in the providers of the route that has the form, next to a
Formly core provider with `withFormlyFormField()`, the wrapper of the field:

```typescript
import { ca } from 'date-fns/locale';

providers: [provideFormlyCore([withFormlyFormField()]), provideDatepickerFormly(ca)];
```

- The value of the field is a `Date`. `locale` says how it is written and read, and does not follow the
  language of the interface.
- `type: 'named-datepicker'` is the same field for a form with more than one date: its button says which
  one it opens («Obre el calendari: Des de»), so that a screen reader can tell them apart. Of the
  `datepickerOptions` it reads `min`, `max` and `dateChange`.
- Material names the buttons in English only. The application needs these keys under `common.datepicker`:
  `calendar`, `open`, `close`, `previousMonth`, `nextMonth`, `previousYear`, `nextYear`,
  `previousYears`, `nextYears`, `chooseDate` and `chooseMonthAndYear`.
- The button of the period starts its name with the text it shows («GEN. 2027. Tria el mes i l'any», WCAG 2.5.3), which
  Material's own header leaves out. `CalendarHeaderComponent` is a copy of that header, and differs from it in the name
  of this button, in having no `aria-describedby` (the name already says the period) nor the `id` it pointed to, and in
  having no `<ng-content />`. When Material changes its header, bring the change here.

## Running unit tests

Run `yarn nx test shared-form-ui-datepicker` to execute the unit tests.
