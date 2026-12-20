# @plastik/eco-admin/members/feature

The screens of Socis in eco-admin: the section's heading with its two tabs, «Socis» (`/socis`, a
provisional view until AP-1 1.2 builds the members list) and «Llista blanca»
(`/socis/llista-blanca`, AP-1 1.4, AMBR-04). The shell loads `ecoAdminMembersRoutes` with
`loadChildren`, under its tenant-administrator guard.

- `EcoAdminMembersComponent` is the section: the heading (the icon on a tile, the title and a line
  that says what the tab on screen is for) and the two tabs, drawn as pills at the start on
  Material's tab links. The actions that only touch one tab live inside that tab. Its `<h1>` has
  the id
  `ECO_ADMIN_MEMBERS_TITLE_ID`, where the pages send the focus when the control that had it has left
  the screen.
- `EcoAdminAllowlistComponent` is the list. Its first line holds the button that adds to it; an
  empty list shows its own explanation and button instead. The filters sit on a tinted strip,
  which says at its end how many addresses they leave, and the table, its pager and the empty
  states on a card. The
  state filter (`estat`), the order (`ordre`), the page and its size live in the address; the
  search does not. It draws `plastik-shared-table` with two cell templates (the state chip and the
  row's menu), keeps the address and the actions in place while the table is at least 28rem wide,
  and lets every column scroll below that.
- The address, the day it was added and its use order the list, and the server does it. `ordre`
  holds the column's name (`adreca`, `afegida`, `us`), with `-` in front for descending; without
  it the newest address is on top. Those names are also the sort ids of the table, and none is a
  property of a row, so the table leaves the rows as the server sent them. Clearing the filters
  keeps the order; adding addresses goes back to the newest first, where the new ones are.
- The filters are the shared filter bar (`plastik-shared-filter-bar`, `@plastik/shared/filter-bar/ui`)
  with a Formly config of two fields (`ecoAdminAllowlistFiltersFormConfig`): the search, and the
  state as `filter-chips`, whose choices come as a stream with the count of each state after every
  read. The page gives the bar its filters (`{ search, state }`) and hears each change; the bar
  clears them, and is compact by itself below 60rem (one button with the states in a menu, the
  reset as its icon).
- What a row offers follows its state (`ecoAdminAllowlistRow` in `eco-admin-allowlist-view.ts`): a
  pending invitation can be revoked, a revoked one restored, and both deleted or annotated; a used
  one carries a lock while its account exists and can only be deleted once the account is gone.
- `EcoAdminAllowlistActionsService` opens the dialogs and the snackbar that follows. It is provided
  on the section's route, since the dialogs need that route's Formly pieces (`provideEcoAdminMembersFormly()`).
- The dialogs write while open, with no «Desfés»: `EcoAdminAllowlistRowDialogComponent` (revoke,
  restore and delete behind a confirm, and the note) and `EcoAdminAllowlistAddDialogComponent`. Each
  says a refused or unconfirmed write in an alert and keeps what was typed. They decide themselves
  when Escape and the backdrop close them, so they open with `disableClose`.
- After a dialog that opened from a row's menu, the page puts the focus on that row's menu button, on the button now in its place when the row has left, or on the heading.

Project `eco-admin-members-feature`, tags `scope:eco-admin` + `type:feature`.

## Running unit tests

Run `yarn nx test eco-admin-members-feature` to execute the unit tests.
