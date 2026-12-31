# @plastik/tracker/expenses/feature

The sheet that adds, edits and copies an expense, over whatever screen is open.

`TrackerExpenseEditorService` is all it gives, and it needs no provider: it brings the ones of its form with it.

- **`add()`** opens an empty sheet with the date of today.
- **`edit(expense)`** opens it with that expense.
- **`duplicate(expense)`** opens a copy with the date of today, out of the import of the original.

It weighs about as much as the rest of the first load, so nothing imports it statically: the app loads it with `import()` (`ExpenseEditorLoaderService`, in `apps/tracker/src/app/shell`).

What to know before changing it:

- Its form has a group for each `formly-form`. Formly clears the validators of the group it is given, so two of them over one group would leave it with none.
- A new tag is created when the expense is saved. If the expense then fails, the tag stays for the next try. It is deleted when the expense is given up or undone, unless something else uses it by then.
- Closing it half written closes it, with a notice that brings it back as it was.
- While it is open it has an entry of its own in the history of the browser (`TrackerSheetHistoryService` of `@plastik/tracker/util`).
  The back button takes that entry and closes the sheet, and the screen under it stays.

Project `tracker-expenses-feature`, tags `scope:tracker` + `type:feature`.

## Running unit tests

Run `yarn nx test tracker-expenses-feature` to execute the unit tests.
