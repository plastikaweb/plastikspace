# @plastik/tracker/expenses/data-access

The expenses of plastikTracker: the service that reads them by tags and by ranges of date and amount, and the store with the ones of a query, their total and the bin, which also adds, changes and deletes them.

```ts
const store = inject(trackerExpensesStore);

await store.load({
  from: '2026-12-01',
  to: '2026-12-31',
  minCents: null,
  maxCents: null,
  tags: [foodId, giftsId],
  tagsMode: 'any', // or 'all'
  withoutTags: [restaurantsId],
});

store.spentExpenses(); // the ones whose day has come
store.plannedExpenses(); // the ones still to come
store.totalCents(); // what the first ones add up to
```

- **The store holds every expense of the query, not a page.** PocketBase adds up nothing over a filter, so a total needs them all. An expense counts once, however many tags it has.
- **Planned expenses** are told by their date alone, against `today()`, the day in the time zone of the browser. With the page open at midnight, an expense of the new day starts to count with no request.
- **The range of amounts ignores the sign**: from 30 to 50 € finds a refund of 39.90 € too.
- **Two queries for the same tags are the same one**, whatever their order: `load()` sorts them, and `query()` has them sorted. With fewer than two tags, `tagsMode` is always `any`.
- **The tags go by their whole id.** PocketBase looks for them as a piece of text, so check what comes from outside, such as a URL: an empty id would match every expense in the server and none in the app.
- **`isInTrackerExpensesQuery()` has to answer as the server does.** `yarn tracker:pb:filter:test` compares both on a real PocketBase.
  A new condition goes in the two functions of `tracker-expenses-filter.ts` and in its cases.
- **`countExpenses()` counts the planned expenses too**, as the list shows them, although `totalCents()` leaves them out.
- **A query never brings what is in the bin.** Neither does it bring the expenses of someone else: the API rules see to it, and the store empties when the session changes user.
- **The bin is read apart**, with `loadBin()`, `binnedExpenses()` and `binStatus()`. An expense goes in and out with a change of `deletedAt`.
- **An expense can be recovered for `TRACKER_BIN_DAYS` days**: `daysLeftInBin()` is 0 on the last one. After it the expense never shows, deleted or not.
- **`emptyBin(ids)` deletes for good only the expenses it is given**, and reads the bin before, so that one recovered in another device stays. It says how many are gone and how many could not be deleted.
- **`purgeExpired()` deletes for good what has been in the bin for too long**, once for each user who signs in. It trusts the clock of the device.
- **The shell of the app calls it**: an expense that nobody sees would keep its tags from being deleted.
- **A load never rejects**: `status()` says how it ended. One that fails keeps the expenses on screen only when it asked for the same query.
- **Neither does a change**: `create()` and `update()` give the saved expense, or null when it was not saved, and `remove()` says whether it deleted it.
  Changes go one at a time, because the SDK cancels a request when another of the same kind starts, and each one that is saved reads the last query again.
- **`remove()` deletes for good.** It undoes an expense just added.
- **`getExpenses()` is only for the store for now**: a second call cancels the first, whoever makes it. An export would first add a parameter for a request key of its own.

Project `tracker-expenses-data-access`, tags `scope:tracker` + `type:data-access`.

## Running unit tests

Run `yarn nx test tracker-expenses-data-access` to execute the unit tests.
