# @plastik/tracker/util

`@plastik/tracker/util` (`scope:tracker`, `type:util`): the rules of the expenses of plastikTracker, as pure functions.

What would serve another app is in `@plastik/shared/calendar-day`, `@plastik/shared/cents` and `@plastik/shared/trend-line`.

| Function                                    | Gives                                                                                        |
| ------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `isPlannedExpense(expense, today)`          | Whether its day is still to come. One dated today is not planned                             |
| `totalExpenseCents(expenses, today)`        | What they add up to, each one once and without the planned ones                              |
| `breakDownVat(amountCents, entries)`        | The base and the VAT of each rate, what is not broken down, and how far the lines go past it |
| `closedMonths(period, today)`               | The months that lie whole inside a period and are over                                       |
| `averageExpense(expenses, period, today)`   | The average by month or, with no closed month, by day                                        |
| `summarizeYears(totals, firstMonth, today)` | The total, the average and the trend of each year, the latest first                          |

- **VAT.** The last rate with no base takes what is left. The lines plus what remains, less the excess, always add up to the amount. No line is not the same as a line at 0 %.
- **Averages.** Only closed months count, and one with no expenses counts as zero. The current month adds to the total of its year, not to its average or its trend. Planned expenses count in nothing.
- **The bin.** No function looks at `deletedAt`: the caller passes the expenses that are not in it.
- **Refunds.** They subtract, and round as their purchase does. No function gives −0.

## Which day is today

Every function that needs it takes `today` as `YYYY-MM-DD`. The month views of the tracker's PocketBase leave out the planned expenses by the UTC date.

In Spain the local date changes one or two hours before the UTC one. In that time an expense of the new day is not planned here, and is not in the views yet.

Whoever puts both on one screen passes the UTC date to match the views, or accepts the difference.

## Running unit tests

Run `yarn nx test tracker-util` to execute the unit tests.
