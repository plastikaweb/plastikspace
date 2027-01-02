# calendar-day

`@plastik/shared/calendar-day` (`scope:shared`, `type:util`): days written as `YYYY-MM-DD` and months as `YYYY-MM`, as pure functions.
They are texts with no hour, so no time zone or clock change can move them, and they sort as texts.

```typescript
import { addMonths, calendarDayOf, daysBetween } from '@plastik/shared/calendar-day';

const today = calendarDayOf(new Date(), 'Europe/Madrid'); // '2027-01-31'
const deadline = addMonths(today, 1); // '2027-02-28'
daysBetween(today, deadline); // 28
```

| Function                                | Gives                                                                                     |
| --------------------------------------- | ----------------------------------------------------------------------------------------- |
| `isCalendarDay(text)`                   | Whether the text is a day that exists: `2026-02-30` is not                                |
| `calendarDayOf(instant, timeZone?)`     | The day of an instant, in the local time zone when none is given                          |
| `dateOf(day)`                           | The `Date` a calendar control holds: the first instant of the day, in the local time zone |
| `addDays(day, n)`, `addMonths(day, n)`  | The resulting day. A month too short ends on its last day                                 |
| `monthOf(day)`, `lastDayOfMonth(month)` | The month of a day, the last day of a month                                               |
| `monthsBetween(from, to)`               | Every month the period touches, both ends included; none when it ends before it starts    |
| `daysBetween(from, to)`                 | The days from one to the other, negative when going back                                  |

- No function reads the clock: the caller passes today, and decides in which time zone.
- Arithmetic on a day that does not exist throws a `RangeError`. Check what a person typed with `isCalendarDay` first.

Used by the requests of eco-admin (`@plastik/eco-admin/requests/*`) and by the expenses of the tracker (`@plastik/tracker/*`).

## Running unit tests

Run `yarn nx test calendar-day` to execute the unit tests.
