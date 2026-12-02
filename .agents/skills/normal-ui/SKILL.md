---
name: normal-ui
description: Decide, before generating or changing a UI workflow, which steps get their own screen (page or modal) and which stay on the current one, with Tony Alicea's Normal UI method — two metrics (how often users run the workflow, how many kinds of action one screen offers) plus overrides for irreversible actions, dense screens and custom widgets. Use when designing a new screen, form, flow, settings area, filter, bulk or destructive action, when choosing wizard vs single page or modal vs inline, or when asked to normalize or denormalize a workflow. Not the `normalize` skill, which aligns visuals with the design system.
---

# Normal UI — screen or frame

Source: Tony Alicea, _Normal UI_ v1.3 (normalui.com). This file is a working summary of its decision method. Its numbers are rules of thumb, not measurements.

This skill makes one decision per workflow: which steps are a separate screen and which stay as a change on the current screen. It does not choose components, colours or layout; in this repo those come from the rules under [In this repo](#in-this-repo).

## Terms

- **Screen**: a page, or anything modal (a dialog, a sheet with a scrim). It blocks the rest of the UI and leaves the user only its own elements.
- **Frame**: what the user can reach at one moment without revealing anything. An action that keeps the user on the same screen (an accordion opens, an inline error appears, a non-modal side panel slides in, a row enters edit mode) produces a new frame, not a screen.
- **The test**: while it is open, can the user still use the rest of the page? Yes → frame. No → screen.
- **Workflow**: one sequence of actions towards one task. A feature holds several. When a diagram becomes hard to follow, it is two workflows; draw them apart and link them by name.

To **normalize** is to add screens: split one screen into several, or turn a frame into a screen. To **denormalize** is the reverse: merge screens, or turn a screen into a frame.

Normalized does not mean wizard. Back/Next steps are one outcome; others are an index of links leading to one focused page per topic (settings), a dedicated error screen, a success screen, or a single-purpose dialog (a two-level sort).

## Step 1 — Measure two things

**Frequency**: how often one user runs this workflow. At least every few days is high; less is low. The code cannot tell you. Take it from the requirement or the owner, and ask when neither says: it is the input that most often flips the answer. Never infer it from how important the feature looks.

**Complexity**: count the distinct _kinds_ of action available on the busiest screen without leaving it. One "open a question" covers every question; one "fix a field error" covers every field. More than 10 is complex, more than 5 probably is. A second test: if you cannot state the screen's purpose in one or two bullets, it is complex.

With nothing built yet, or with a flow that is already split, sketch the everything-on-one-screen version until the count is obvious. The sketch is the measurement; do not finish it.

## Step 2 — Overrides, checked first, in this order

1. **Dangerous**: the workflow ends in something costly to get wrong or hard to undo (a mass send, a bulk delete, publishing, charging). Normalize it even when it is frequent. A plain "Are you sure?" dialog does not count: people click through them once they have seen a few. Give the decision room to state the concrete impact (how many records, who receives it, what cannot be undone), and name the button after the consequence. When the stakes are higher, add a summary step before the final one. See [In this repo](#in-this-repo) for the eco-admin pattern.
2. **The one-screen version needs custom widgets**: if keeping it on one screen means building interactive controls the component library does not offer (a custom multi-column sort, a drag-and-drop builder), normalize so each screen can use standard components.
3. **Dense screen**: even at low complexity, a long screen the user has to scan (settings that keep growing) gets sections with headings in the user's words first. When that is not enough, turn it into an index of links leading to one focused page per group, which also leaves room to explain each setting.

## Step 3 — The four quadrants

|                    | Low complexity                                            | High complexity                                  |
| ------------------ | --------------------------------------------------------- | ------------------------------------------------ |
| **Low frequency**  | Optional: normalize if the screen is dense (override 3)   | **Normalize**                                    |
| **High frequency** | **Denormalize**, unless that needs custom UI (override 2) | **Denormalize**, then shorten the most used path |

- Infrequent users never build expertise, so each visit costs first-time effort: give each step its own screen and the room to explain it.
- Frequent users value speed and learn the layout, so bouncing between screens slows them down. A frequent workflow still has to make sense; "they will get used to it" adds load on every visit.
- Inside a denormalized workflow, make the most used paths the shortest: show the common options (or the ones the user picked) directly and put the rest behind one "more" frame.
- Building both a normalized and a denormalized path for the same task is a last resort. It doubles the code and the bugs, and the frequent user still takes the slow path for whatever the fast one leaves out. Choose for the majority.

## Step 4 — What a normalized screen owes the user

- **Context**: repeat from the previous screen only what the current decision needs (the filters already chosen, the record being edited, step 2 of 3).
- **A clear action**: every arrow in the diagram is a visible button or link, labelled with the words the user has in mind for that action. "Send payment reminder", not "Send" or "Automated messaging". Never a database column or a service name. For deeper copy work, use the `clarify` skill.
- **Errors are a step**: every error frame needs an action out of it that helps fix the cause (a link to the record to correct, another way to finish the task). In an already normalized workflow, a dedicated error screen beats an inline message the user may not notice: screens that change in place hide changes from the user.
- **Success is a step**: in a normalized workflow, the success screen can offer the next related workflows. In a high-frequency one, show a short confirmation and keep the user where they were.

## Output when generating or reviewing UI

Before any code or mockup:

1. Name the workflow: one task, not the whole feature.
2. State the frequency and where it came from (or that you asked), and the complexity as the count of action kinds on the busiest screen.
3. Name the override that applied, if any, and the quadrant.
4. Draw the workflow in Mermaid with the book's notation: square nodes are screens, circle nodes are frames, edge labels are actions.

   ```mermaid
   flowchart LR
     A[Invoices list] -->|Add filters| B((Filter panel open))
     B -->|Apply| A
     A -->|Send payment reminders| C[Review reminders]
     C -->|Send 42 reminders| D[Reminders sent]
   ```

5. Then the design. If the split differs from what exists or from what was asked, say which nodes changed shape and why.

When the user asks to "normalize X" or "denormalize X", the direction is already chosen: skip steps 1 and 3, but still check override 1 (if asked to denormalize a dangerous workflow, say so before building it) and still apply step 4.

## In this repo

- **Standard controls are the repo's components, not bare HTML.** The book argues for native browser controls; here that means Angular Material and the existing shared and eco libraries, with forms in `@ngx-formly` inside `mat-form-field` (`.claude/CLAUDE.md`). Override 2 applies when the one-screen version needs a component that neither Material nor those libraries provide.
- **The app's design rules choose the component.** For eco-admin, `apps/eco-admin/DESIGN-BRIEF.md` decides which component realises a screen or a frame (dialog, side sheet, bottom sheet, the shell's rail and drawer); for eco-store, the design context in the root `CLAUDE.md` and `apps/eco-store/CLAUDE.md`. This skill only decides whether a step is a screen or a frame. A sheet with a scrim is a screen; one that leaves the page usable is a frame.
- **Destructive actions in eco-admin** already have a pattern in its DESIGN-BRIEF: a confirm dialog with the consequence spelled out and a typed or checkbox acknowledgment for cascade deletes. Use it: it answers override 1's concern. Propose a dedicated page only when the impact does not fit a dialog (a list of recipients, a preview of what gets sent), and flag it as a departure from the brief.
- **Frequency for eco work** comes from the task or requirement, read with `yarn task <ID>`, never from reading a whole TASKS or REQUIREMENTS file. If it does not say, ask the owner.
- **A screen is a route or a dialog.** A normalized step becomes a lazy route in the feature's `*.routes.ts` or a `MatDialog`. That split is also what lets the router load it lazily.
