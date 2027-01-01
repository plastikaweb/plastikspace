# @plastik/tracker/ui

The pieces that more than one screen of plastikTracker shows. None of them needs Formly, so a screen with no form can use them.

- **`TrackerStateBlockComponent`**: what goes in place of the records when there are none or they could not be read. Its content is the button, if it has one.
- **`TrackerStaleNoticeComponent`**: says that what is on screen is old, because the last read failed. `retried` asks to read it again.
- **`TrackerTagChipComponent`**: a tag, with its name and its icon on its color. Its content goes at its end.

The first two announce nothing by themselves. Put an error inside an element with `role="alert"` that the screen always has: a region born with its text is often not announced.

The application provides:

- The text `error.load.retry`. The other texts come as inputs, already translated.
- The colors of `[data-tag]` and `[data-status]`, and the icons in its icon font.

Project `tracker-ui`, tags `scope:tracker` + `type:ui`.

## Running unit tests

Run `yarn nx test tracker-ui` to execute the unit tests.
