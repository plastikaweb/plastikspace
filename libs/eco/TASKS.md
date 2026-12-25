# Eco Shared — TASKS

> **Specifications of the tasks that both eco-store and eco-admin need.**
>
> - Home `eco-shared` in `tools/scripts/task-homes.json`; ClickUp list «Eco Shared» `1200240000011187`.
> - Read one task with `yarn task <ID>`; check the docs with `yarn tasks:check`.
> - ClickUp alone says which tasks exist, their status, priority, order and blocks. This file holds what each task specifies or found, with its ClickUp ID.

---

## How to use this document

- A task goes here when its change serves both eco apps. One app only: that app's `TASKS.md`. Workspace tooling: the root `TASKS.md`.
- Shared tasks specified before 2026-12-25 are still in `apps/eco-store/TASKS.md` and in the eco-admin `TASKS.md` and `REQUIREMENTS.md`. `yarn task <ID>` finds them wherever they are.
- One row per task, with its ClickUp ID and no state. The ID takes the next free number of its family across every home.
- Escape `|` inside cells as `\|`, even inside backticks, and never leave a blank line between table rows.

## Tasks

### Tech debt and tooling

| ID | Description | ClickUp |
| --- | --- | --- |
| **TECH-26** | `eco-page-check` opens an eco page with mocked answers, without the local PocketBase: a mode for eco-store and eco-admin, signed in and out, that reuses `apps/eco-a11y-e2e/src/support/records.ts`. A request with no mocked answer fails and is listed. The real PocketBase stays for API rules and hooks. | `123kjkdug6w` |
| **TECH-27** | Eco type scale and breakpoints: about 47 lines with a hand-written font size, down to 9 px, and seven widths (479, 560, 599, 640 and 960 px, 24 and 60 rem). The owner decides the roles and the breakpoints first; then the cases move, and `yarn eco-conventions:check` gains `font-size-literal` and `width-condition`. | `123kjkdug6x` |
