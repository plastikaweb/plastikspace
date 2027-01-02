# @plastik/tracker/entities

`@plastik/tracker/entities` (`scope:tracker`, `type:entity`): the types of what plastikTracker keeps in its PocketBase and of what it asks for, and the addresses of its screens.

Besides types and addresses, it has only three lists: the payment methods, and the colors and icons of a tag.

| Type                                        | Is                                                                                |
| ------------------------------------------- | --------------------------------------------------------------------------------- |
| `TrackerExpense`                            | A record of `expenses`: whole cents, and a day as `YYYY-MM-DD`                    |
| `TrackerVatLine`                            | The part of an expense that carries one VAT rate, in hundredths of a point        |
| `TrackerExpensesQuery`, `TrackerTagsMode`   | Which expenses to read: the days, the amounts and the tags                        |
| `TrackerPaymentMethod`                      | One of `TRACKER_PAYMENT_METHODS`, the values that the collection accepts          |
| `TrackerTag`                                | A record of `tags`                                                                |
| `TrackerTagColor`, `TrackerTagIcon`         | One of `TRACKER_TAG_COLORS` or `TRACKER_TAG_ICONS`: what the application offers   |
| `TrackerMonthTotal`, `TrackerMonthTagTotal` | A row of the `monthly_totals` and `monthly_tag_totals` views, which are read only |

- An expense with no `vatLines` has an unknown VAT. One at 0 % has a line whose `rate` is 0.
- The collection takes any text as the color or the icon of a tag. Read them with `tagColor` and `tagIcon` of `@plastik/tracker/util`.
- No field says that an expense is planned: its date does, when it is still to come.

## The addresses of the screens

`TRACKER_PATHS` has the path of each screen, as a route declares it, and `TRACKER_URLS` the same ones from the root, for links, guards and tests.

Only `tracker-routes.spec.ts` writes them again, so that changing one by mistake fails.

They are here and not in `@plastik/tracker/util` because the first load needs them, and the index of that library would bring 13 kB more.

## The types follow the schema

`tracker-schema.spec.ts` compares the fields of each type and the payment methods with `apps/tracker-pocketbase/pocketbase/pb_schema.json`. It compares names, not the type of each field.

It also checks that the email of a new password links to `TRACKER_URLS.resetPassword`.

Two settings of this library exist for that spec, and its siblings have neither:

- `project.json` adds the schema to the inputs of `test`. Without it, Nx would answer from its cache after a change to the schema.
- `vite.config.mts` turns on the type checking of Vitest. Without it, renaming a field in a type would pass.

After a change to the schema, change the type and the list of its fields in the spec.

## Running unit tests

Run `yarn nx test tracker-entities` to execute the unit tests.
