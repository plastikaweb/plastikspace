# tracker-pocketbase

The PocketBase of plastikTracker: its schema, its API rules and the scripts to run it locally.

It shares nothing with the one of eco (`apps/eco-pocketbase`): its data, port, installer and pinned PocketOne version are its own.

What each collection holds, and why, is in [`apps/tracker/REQUIREMENTS.md`](../tracker/REQUIREMENTS.md), "Modelo de datos".

## First run

```bash
yarn tracker:pb:setup   # installs PocketOne, writes .env and creates the administrator
yarn tracker:pb:run     # leaves it running on http://127.0.0.1:8091
yarn tracker:pb:sync    # in another terminal: loads the schema
yarn tracker:pb:seed    # and the invented expenses
yarn tracker:pb:mail    # optional: prints the emails it sends, password recovery included
```

`.env` holds the accounts of the administrator (for `http://127.0.0.1:8091/_/`) and of the demo user, with random passwords. It is ignored by Git, like the binary and `pb_data`.

## Commands

| Command                          | What it does                                                                                                            |
| :------------------------------- | :---------------------------------------------------------------------------------------------------------------------- |
| `yarn tracker:pb:setup`          | Installs the pinned PocketOne and creates what is missing. Safe to repeat                                               |
| `yarn tracker:pb:setup:test`     | Tests the installer, with no network. `yarn check` and CI run it too                                                    |
| `yarn tracker:pb:run`            | Starts it, or says that one is already running. In a worktree that has none, it starts the one of the main checkout     |
| `yarn tracker:pb:run:test`       | Tests the previous command, with a stub for PocketBase. `yarn check` and CI run it too                                  |
| `yarn tracker:pb:sync`           | Loads `pb_schema.json` into it. It deletes nothing but the default `users.avatar`, and names what only the instance has |
| `yarn tracker:pb:export`         | Writes `pb_schema.json` from it                                                                                         |
| `yarn tracker:pb:seed`           | Deletes the demo user with its records, and creates them again around the current month                                 |
| `yarn tracker:pb:mail`           | Receives the emails of the local instance and prints their links. No email leaves the computer                          |
| `yarn tracker:pb:isolation`      | Checks, with two users on a throwaway instance, that nobody reads or changes what is not theirs                         |
| `yarn tracker:pb:isolation:test` | Breaks the rules on copies of the schema, and checks that the previous command reports it                               |
| `yarn tracker:pb:schema:test`    | Loads `pb_schema.json` into a throwaway instance, and checks that its export gives the same file back                   |
| `yarn tracker:pb:filter:test`    | Checks, on a throwaway instance, that the filter of the expenses finds what it says, and that the app agrees            |

The address is fixed in the code, so no command can write to another instance.

## Changing the schema

1. Change it in the admin panel, at `http://127.0.0.1:8091/_/`.
2. `yarn tracker:pb:export`, and read the diff. `pb_schema.json` is not edited by hand.
3. `yarn tracker:pb:isolation`. A new collection fails there until `tools/scripts/tracker-pb-isolation.mjs` describes it.

The "Tracker schema and isolation" step of `ci.yml` runs the two isolation commands, `yarn tracker:pb:schema:test` and `yarn tracker:pb:filter:test`.
It does when this folder, its scripts or `tracker-expenses-filter.ts` change.
A pull request that fails them cannot merge. No hook runs them.

## What to know

- **To have both backends up, start eco's first**: `yarn eco-store:local` and `yarn eco-store:pocketbase:stop` stop every PocketBase, this one too.
- **`sync` also sets the emails**: the name and address of the app, the sender and the local inbox on port 8092.
  - These are settings of the instance, so the published one needs its own (PUB-03).
  - The text of the recovery email is in `pb_schema.json`.
- **A recovery email is sent once every two minutes** to the same address, and its link is valid for 30 minutes.
- **The worktrees use the instance of the main checkout**, with its data and its schema. Only one runs at a time.
  - `sync`, `export` and `seed` need the `.env` of their own checkout, so in a worktree with none they stop.
  - A branch that changes the schema takes an instance of its own: stop the one that is running, then `yarn tracker:pb:setup`, `run`, `sync` and `seed` in the worktree. From then on `run` starts that one there.
- **An expense points only at tags and imports of its owner.** The rules check it on create and on update, so a new relation between records needs the same clause.
- **A tag or an import in use cannot be deleted**, by an expense in the trash included. PocketBase would take it off the expense with no warning.
- **`users` has no avatar.** Every new PocketBase brings one whose files anyone with the address can open. An instance that gets the schema in another way than `yarn tracker:pb:sync` keeps it: delete it there.
- **A new PocketOne version** goes in `scripts/pocketone-release.json`, with the SHA-256 of its files. Setup does not install it over existing data: move `pb_data` away first, then run setup, sync and seed.
- **No real data**: the repository is public. `scripts/seed-data.json` comes from the design mock, with invented shops and amounts.
