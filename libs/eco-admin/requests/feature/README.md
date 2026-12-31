# @plastik/eco-admin/requests/feature

The screens of Sol·licituds in eco-admin: the inbox (`/sol-licituds`), one request in a side sheet
over it (`/sol-licituds/:id`), and the dialogs that dismiss a request, answer it or discard a
message. The shell loads `ecoAdminRequestsRoutes` with `loadChildren`, under its
tenant-administrator guard.

- A dismissal or a reply is not written at once: `EcoAdminDeferredWrites` holds it while a snackbar
  offers «Desfés», writes it when the snackbar closes, and sends it at once when the page closes
  meanwhile.
- The snackbar is `UndoSnackBarComponent` (`@plastik/shared/notification/ui/mat-snackbar`), not Material's simple one: it counts its own six
  seconds, stops while it has the pointer or the focus, and undoes on Control+Z or Command+Z.
- `EcoAdminRequestReplyService` and `EcoAdminRequestDismissService` keep what the administrator
  wrote (`EcoAdminRequestDrafts`: in memory, by request and by who wrote it) until the write
  succeeds: after «Desfés» or a failed write the text is there again.
- `EcoAdminRequestOutcomes` says what happened to a write that failed, and whether going back to it
  makes sense.
- The reply starts from a template in the language of the requester
  (`eco-admin-request-reply-templates.ts`), which is why the templates are constants and not keys of
  the panel's i18n files.
- The forms are formly fields (`eco-admin-requests-form.config.ts`); their types and the date
  field (`@plastik/shared/form/datepicker`) are provided on the route
  (`provideEcoAdminRequestsFormly()`), so a dialog opened from a root service needs the route's
  injector.

Project `eco-admin-requests-feature`, tags `scope:eco-admin` + `type:feature`.

## Running unit tests

Run `yarn nx test eco-admin-requests-feature` to execute the unit tests.
