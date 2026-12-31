# @plastik/tracker/tags/data-access

The tags of plastikTracker: the service that reads and changes them, and the store that holds them with how much each one is used.

```ts
const store = inject(trackerTagsStore);

await store.load();

tagOptions(typed, store.tagsByUse(), chosen); // what to offer, from @plastik/tracker/util
await store.create('Menjar'); // the tag with that name, new or not
await store.update(tag.id, { name: 'àpats' }); // 'saved', 'taken' or 'failed'
await store.remove(tag.id); // 'removed', 'in-use' or 'failed'
```

- **A name is one tag, whatever its case and accents.** The store checks it, because the database only does so for letters with no accent.
  `create` gives the tag that has the name, archived or not. `obtain` does the same and says whether it had to create it or restore it, for who may have to undo that.
- **One thing at a time.** Loads and changes wait for the ones before them. Two tags created at once do not cancel each other, and a load does not undo a change.
- **`uses()` is not «has expenses».** It leaves out the planned expenses and the bin, and is null when the counts could not be read.
  Before you offer to delete a tag, ask `hasExpenses`: one that has any can only be archived.
- **No method rejects**: `status()` says how a load ended, and each change answers how it did. The store empties when the session changes user.

Project `tracker-tags-data-access`, tags `scope:tracker` + `type:data-access`.

## Running unit tests

Run `yarn nx test tracker-tags-data-access` to execute the unit tests.
