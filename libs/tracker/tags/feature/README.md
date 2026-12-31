# @plastik/tracker/tags/feature

The «Etiquetes» screen of plastikTracker (`/etiquetes`), exported as `trackerTagsFeatureRoutes`.

It lists the tags of `trackerTagsStore` with how many expenses each one has, the archived ones apart, and searches them by name with no regard for case or accents.

A row opens a sheet that changes the name, the color and the icon. It also archives the tag, brings it back, or deletes it when no expense has it.
Each of those can be undone for a few seconds. Tags are created from an expense, so nothing here does it.

The back button closes the sheet and stays on the screen. If a write was still out, a notice says how it ended.

The application provides:

- `TrackerPlatformLocation` as `PlatformLocation`, for the back button.
- The texts of `tags`, `error.load`, `common.close` and `common.undo`. Each color and icon of `@plastik/tracker/entities` has its own under `tags.color` and `tags.icon`.
- The colors of `[data-tag]`, and the styles of `.tracker-sheet`, `.tracker-look` and `.tracker-search`.
- An element with the id `mainContent`, where the focus goes when its row is gone.

Project `tracker-tags-feature`, tags `scope:tracker` + `type:feature`.

## Running unit tests

Run `yarn nx test tracker-tags-feature` to execute the unit tests.
