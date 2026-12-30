# @plastik/tracker/expenses/data-access

The expenses of plastikTracker: the service that reads them by ranges of date and amount, and the store with the ones of a query and their total.

```ts
const store = inject(trackerExpensesStore);

await store.load({ from: '2026-12-01', to: '2026-12-31', minCents: null, maxCents: null });

store.spentExpenses(); // the ones whose day has come
store.plannedExpenses(); // the ones still to come
store.totalCents(); // what the first ones add up to
```

- **The store holds every expense of the query, not a page.** PocketBase adds up nothing over a filter, so a total needs them all. An expense counts once, however many tags it has.
- **Planned expenses** are told by their date alone, against `today()`, the day in the time zone of the browser. With the page open at midnight, an expense of the new day starts to count with no request.
- **The range of amounts ignores the sign**: from 30 to 50 € finds a refund of 39.90 € too.
- **The bin is never read.** Neither are the expenses of someone else: the API rules see to it, and the store empties when the session changes user.
- **A load never rejects**: `status()` says how it ended. One that fails keeps the expenses on screen only when it asked for the same query.
- **A second read cancels the first.** `TrackerExpensesService.getExpenses()` shares its request with the store: whoever reads apart from it, such as an export, needs a request key of its own.

Project `tracker-expenses-data-access`, tags `scope:tracker` + `type:data-access`.

## Running unit tests

Run `yarn nx test tracker-expenses-data-access` to execute the unit tests.
