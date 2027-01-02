# @plastik/tracker/util

`@plastik/tracker/util` (`scope:tracker`, `type:util`): the rules of the expenses and the tags of plastikTracker, as pure functions, and what its sheets share.

What would serve another app is in `@plastik/shared/calendar-day`, `@plastik/shared/capitalize`, `@plastik/shared/cents` and `@plastik/shared/trend-line`.

| Function                                    | Gives                                                                                                    |
| ------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `isPlannedExpense(expense, today)`          | Whether its day is still to come. One dated today is not planned                                         |
| `totalExpenseCents(expenses, today)`        | What they add up to, each one once and without the planned ones                                          |
| `breakDownVat(amountCents, entries)`        | The base and the VAT of each rate, what is not broken down, and how far the lines go past it             |
| `closedMonths(period, today)`               | The months that lie whole inside a period and are over                                                   |
| `averageExpense(expenses, period, today)`   | The average by month or, with no closed month, by day                                                    |
| `averageOfDays(expenses, days, today)`      | The same for days with an open end: it closes with the oldest expense, or with today                     |
| `filterFromParams(params, today)`           | The filter of the expenses that an address asks for                                                      |
| `filterToParams(filter, today)`             | The address of a filter, with nothing in it that goes without saying                                     |
| `periodToParams(period, today)`             | The address of a period alone                                                                            |
| `filterQuery(filter, today)`                | What to ask the store of the expenses for                                                                |
| `periodDays(period, today)`                 | The first and the last day of a period                                                                   |
| `movePeriod(period, count, today)`          | The period of the same length before or after another one, or null with an open end                      |
| `periodTitle(period, locale)`               | The name of a period, as a key of the texts of the app and what goes in it                               |
| `summarizeYears(totals, firstMonth, today)` | The total, the average and the trend of each year, the latest first                                      |
| `cleanTagName(text)`                        | What was typed, as the name a tag is kept with                                                           |
| `tagNameKey(name)`                          | What makes the name of a tag unique: its letters, whatever their case and accents                        |
| `tagOptions(typed, tags, chosen)`           | What to offer to somebody typing a tag: the ones there are, the archived one to bring back, or a new one |
| `tagColor(color)`, `tagIcon(icon)`          | The color and the icon of a tag, or empty when the application does not know them                        |
| `tagInitial(name)`                          | What stands for a tag with no icon                                                                       |

- **VAT.** The last rate with no base takes what is left. The lines plus what remains, less the excess, always add up to the amount. No line is not the same as a line at 0 %.
- **Averages.** Only closed months count, and one with no expenses counts as zero. The current month adds to the total of its year, not to its average or its trend. Planned expenses count in nothing.
- **Periods.** The last 12 months move with today. A range with their same dates does not, so that its address opens the same days tomorrow.
- **The bin.** No function looks at `deletedAt`: the caller passes the expenses that are not in it.
- **Tags almost the same.** An option with `isSimilar` is the singular or the plural of what was typed, or a letter or two away. Enter picks the first option: «rosa» creates «rosa», and «roba» goes behind it.
- **Refunds.** They subtract, and round as their purchase does. No function gives −0.

## The filter in the address

| Parameter                             | Is                                                                 |
| ------------------------------------- | ------------------------------------------------------------------ |
| `month=2026-11`                       | A month. The current one is not written                            |
| `year=2026`                           | A year                                                             |
| `period=last-12-months`, `period=all` | The last 12 months, or everything                                  |
| `from=2026-11-03`, `to=2026-12-15`    | Some days, both included. Either can be missing                    |
| `tags`, `withoutTags`                 | The ids of the tags to look for, or to leave out, joined by commas |
| `tagsMode=all`                        | The expenses with all the `tags`. Without it, with any of them     |
| `min=1000`, `max=2500`                | The amounts, in cents                                              |

- With several periods in an address, the dates go first, then `period`, `year` and `month`.
- **What makes no sense is ignored**, and the rest still counts. A range that ends before it starts loses both ends.
- With more than `TRACKER_MAX_FILTER_TAGS` tags in the two lists, both are dropped: the server would refuse the query, and with only some of them the total would be wrong.

## The sheets

- `TrackerSheetHistoryService` gives an open sheet an entry of its own in the history of the browser.
  The back button takes that entry and closes the sheet, and the screen under it stays. The sheets of an expense and of a tag use it.
- `ignoreSecondClick(event)` drops the second click of a double click outside the sheet, which would press what is under it.

## The history of the browser

`TrackerPlatformLocation` stands between the history of the browser and Angular. `keepMoves()` sets who looks at each move first, and the router and the dialogs do not hear those it keeps.

`TrackerSheetHistoryService` uses it, so that closing a sheet does not load the screen again.

It works only where the app provides it as `PlatformLocation`, which `app.config.ts` of the tracker does.

It has an entry of its own, `@plastik/tracker/util/platform-location`: through the index, the first load would take the other functions too, with 13 kB that only later screens need.

## Which day is today

Every function that needs it takes `today` as `YYYY-MM-DD`. The month views of the tracker's PocketBase leave out the planned expenses by the UTC date.

In Spain the local date changes one or two hours before the UTC one. In that time an expense of the new day is not planned here, and is not in the views yet.

Whoever puts both on one screen passes the UTC date to match the views, or accepts the difference.

## Running unit tests

Run `yarn nx test tracker-util` to execute the unit tests.
