# NgRx Signal Store

How a store of this workspace is built: what it says about a load, what it does with an answer that arrives late, whose records it holds, and when it splits. Each convention names a store that
follows it, to read next to the rule.

## Table of Contents

- [Shared Feature or Own Methods](#shared-feature-or-own-methods)
- [The Parts of a Store](#the-parts-of-a-store)
- [Loading and Errors](#loading-and-errors)
- [Writes](#writes)
- [Overlapping Reads](#overlapping-reads)
- [State and the Session](#state-and-the-session)
- [When to Split a Store](#when-to-split-a-store)
- [Not Covered Yet](#not-covered-yet)

## Shared Feature or Own Methods

A store that lists, reads and writes one PocketBase collection starts from a feature of `@plastik/signal-state/pocketbase`, which brings the list, its parameters, the notifications and the guards
against late answers. `ecoStoreOrdersStore` is `withPocketBaseCrud` plus three methods of its own.

Write the methods by hand when the screen needs what the feature does not have: several reads that settle together, a write that has to say how it ended, or a queue with rows held for undo.
`ecoAdminAllowlistStore` and `ecoAdminRequestsStore` do.

HTTP and Firebase have their own features in `libs/shared/signal-state/`.

## The Parts of a Store

`ecoAdminTenantContextStore` has them all, in this order:

1. `{ providedIn: 'root' }`
2. `isDevMode() ? withDevtools('<name>') : withDevToolsStub('<name>')`
3. `withImmutableState<State>(initialState)`, with `State` an interface and `initialState` a constant of the file, so that a reset can use it. `withEntities` goes next, as in `ecoStoreCartStore`
4. `withProps` for what the store injects
5. `withComputed`, and a second one when a computed signal reads another
6. `withMethods`
7. `withHooks`

A store built on a shared feature has the feature in the place of 2 and 3. `withProps` goes before it only in `ecoStoreOrdersStore`, and after it in `ecoStoreProductsStore`.

- **`_` marks what is private to the store**: `_pb`, `_tenantContext`, `_syncOwner()`. Signal Store hides those members from whoever injects it.
- **What no screen reads is not state.** Run counters, the promise of a read in flight and helper functions are variables inside `withMethods`: `loadRun` in `ecoAdminAllowlistStore`, `running` in
  `ecoAdminTenantContextStore`.
- **Every `updateState` has a name**, `[allowlist] load success`: it is what the Redux DevTools show.

## Loading and Errors

**One `status` for each read**, `'idle' | 'loading' | 'loaded' | 'error'`, in a store with its own methods. Separate flags allow states that make no sense, such as loading and failed at once. A
store with two reads has two: `pendingStatus` and `resolvedStatus` in `ecoAdminRequestsStore`.

The stores on the PocketBase features have `isLoading` and `error` instead. Their state also has a `loaded` field that the features never set: do not wait for it.

- **A load never rejects.** It settles the store, and the screen reads the status (`load` in `ecoAdminTenantContextStore`).
- **A failed reload keeps the rows on screen**, as long as they are of the same owner, and sets the status to `error`: `fetchTenant` in `ecoAdminTenantContextStore`.
- **A secondary figure that fails is `null`, never 0**, and does not fail the page: the counts of `ecoAdminAllowlistStore`, `inFlightOrders` in `ecoAdminRequestsStore`.
- **The screen says that a read failed, with a button to retry**, and then the store raises no notification: `getUserAddresses` in `pocketBaseUserProfileStore`. The list of the PocketBase
  features does raise one, so its screen does not repeat it.
- **A guard or a resolver waits for the read to settle, not to succeed**, or a failure leaves the page closed: `areAddressesSettled` in `pocketBaseUserProfileStore`.

## Writes

- **A write with several ends returns which one**, as a union, and the caller shows it: `EcoAdminAllowlistWriteResult` tells a conflict from a write that nobody could confirm.
- **A write that only lands or fails** raises its own notification and returns whether it landed: `delete` in `withPocketBaseCrud`.
- **A write with no answer may have landed.** Read the record before saying that it failed: `write` and `readRow` in `ecoAdminAllowlistStore`, `settleUnanswered` in `ecoAdminRequestsStore`.
- **Read the list again before the write resolves**, so that whoever awaits it finds the new rows: `write` in both stores.

## Overlapping Reads

A second read can start before the first one ends, and the answers can arrive in any order. Only the newest may write. Choose by what the caller needs:

| Case                                                         | Technique                                                         | Example                                  |
| ------------------------------------------------------------ | ----------------------------------------------------------------- | ---------------------------------------- |
| The parameters change and only the last answer counts        | A run counter                                                     | `load` in `ecoAdminAllowlistStore`       |
| The same, with a service that returns an observable          | `rxMethod` with `switchMap`                                       | `getList` in `withPocketBaseListFeature` |
| Whoever awaits an overtaken read still needs a settled store | The running entry, whose promise follows the one that replaced it | `start` in `ecoAdminTenantContextStore`  |
| Several callers ask for the same thing at once               | Join the read in flight                                           | `refresh` in `ecoAdminRequestsStore`     |

The run counter, in short:

```typescript
const load = async (query: Query): Promise<void> => {
  const run = ++loadRun;

  updateState(store, '[things] load', { status: 'loading', query });

  try {
    const page = await read(query);

    if (run === loadRun) {
      updateState(store, '[things] load success', { rows: page.items, status: 'loaded' });
    }
  } catch {
    if (run === loadRun) {
      updateState(store, '[things] load failure', { status: 'error' });
    }
  }
};
```

- **Check in the `catch` too.** The failure of an old read must not mark the new one as failed.
- **Whatever empties the store takes a new run**, or an answer on its way fills it again: `clear` in `ecoAdminAllowlistStore`.
- **Do not join a read that started before a write.** It may not have the change: `refresh` compares the `writes` counter.

**The PocketBase SDK also cancels requests by itself.** When a request starts with the `requestKey` of one in flight, the first is cancelled, and by default the key is the method and the path.

- A store that calls the SDK directly passes `requestKey: null`, and drops late answers itself. Without it, the page and the counts of `ecoAdminAllowlistStore`, the same `GET` with other filters,
  would cancel each other.
- The services on `PocketBaseCrudService` set a key per collection and operation, and `null` does not turn it off. There, a cancelled read is not a failure: return early with
  `isAbortedRequest(error)`, as `getUserAddresses` in `pocketBaseUserProfileStore` does.

## State and the Session

A root store lives until the page is reloaded, and a session does not. **A store that holds records of somebody empties when that somebody changes**: by a sign-out, by another sign-in, or from another tab.

First, decide whose the records are. In the eco-admin stores they belong to the cooperative (`tenantId` of `ecoAdminTenantContextStore`); the orders, the cart and the profile belong to the member.

- **On `withPocketBaseCrud`**, pass `owner`, a factory of the function that says whose the records are: `ecoStoreOrdersStore`. `withPocketBaseGet` and `withPocketBaseGetList` do not take it.
- **In a store with its own methods**, an `effect` in `onInit` reads the id, a primitive, and reloads or empties inside `untracked`: `ecoAdminTenantContextStore`. An effect on the whole user
  object would run on every edit of the profile.
- **Emptying also disowns every read in flight**, and a new owner never sees the records of the last one while theirs load: `clear` and `fetchTenant` in `ecoAdminTenantContextStore`.

**The effect alone is not enough.** It runs after guards, resolvers and answers that were on their way. So:

- **Compare the session after each `await`**, in the success and in the failure. `_syncOwner()` of the features and `_syncMember()` of `ecoStoreCartStore` return a number that changes with the
  session; `_isCurrentUser(userId)` of `pocketBaseUserProfileStore` compares the id.
- **A method that a guard or a resolver calls checks the owner before it reads**: `findOrder` in `ecoStoreOrdersStore`, instead of `entityMap`.
- **The next person hears nothing about the request of the previous one.** Whoever made it, and has only lost the session, does: `_notifyFailure` in `pocketBaseUserProfileStore`,
  `_hasAnotherOwner` in the features.
- **Reset to the whole `initialState`**, not to a list of fields that the next field will be missing from: the `logout` of `pocketBaseUserProfileStore`.
- **A write that waits, such as one with undo, goes out as whoever confirmed it**: `hold` and `asSession` in `ecoAdminRequestsStore`.

Personal data that a single screen needs leaves with the screen: the component of the allowlist calls `clear()` when it is destroyed.

## When to Split a Store

The signs: a method that can only be tested through a fake backend although it only computes, two groups of state that no method touches together, or a block that a second store is about to copy.
`documentation/code-style.md` "Lint rules" lists what ESLint checks.

| What to take out                                      | Where to                                | Example                                                              |
| ----------------------------------------------------- | --------------------------------------- | -------------------------------------------------------------------- |
| Logic that computes and injects nothing               | A file next to the store, with its spec | `cart-amounts.ts`, `eco-admin-request-outcome.ts`                    |
| Methods and state that several stores repeat          | A `signalStoreFeature`                  | `withPocketBaseListFeature`, shared by the three PocketBase features |
| State with a life of its own, which other stores read | Its own store, injected in `withProps`  | `ecoAdminTenantContextStore`, read by the requests and the allowlist |

Start with the first: it changes nothing for whoever uses the store. A feature with a single user only moves the code to another file.

## Not Covered Yet

- **A write asked for while another one runs.** No store queues it yet, so there is no example to follow. `ecoStoreCartStore` is the case to solve (BUG-032).
- **The session that the PocketBase SDK keeps.** The guards above protect what a store holds. `PocketBaseAuthService` writes the session itself, outside them (BUG-050).
