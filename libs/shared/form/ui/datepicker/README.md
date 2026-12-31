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
- Material names the buttons in English only. The application needs these keys under `common.datepicker`:
  `calendar`, `open`, `close`, `previousMonth`, `nextMonth`, `previousYear`, `nextYear`,
  `previousYears`, `nextYears`, `chooseDate` and `chooseMonthAndYear`.

## Running unit tests

Run `yarn nx test shared-form-ui-datepicker` to execute the unit tests.
