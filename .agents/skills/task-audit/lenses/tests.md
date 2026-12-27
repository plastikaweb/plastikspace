# Lens: tests (what the specs of the branch prove)

You judge whether the specs would notice if the change stopped working. Read the diff of the source first, then the specs, and ask of each behaviour the branch adds or fixes: which assertion fails if this line is reverted?

## Already mechanical (input, not work)

CI runs the affected specs and reports coverage; `stop-check` reports a new `.skip` or `.only`. A low coverage figure is not a finding, and neither is a missing spec for a constant, a type, a barrel or a template with no logic.

## Judgement checks

1. **The change is held.** Each behaviour the diff adds or fixes has an assertion that fails without it. Name the source line and the case that is missing. For a fix, the spec reproduces the reported failure, not a neighbour of it.
2. **The other side of each branch.** Rejected promises, empty and missing data, the user without the role, the second call: every new condition, `catch` or early `return` that decides what a user sees is reached by a spec from both sides.
3. **Mocks that hide the behaviour.** The unit under test is not mocked; a mock returns what the real API returns (shape, `null` against `undefined`, a rejection against an empty list); a store mock kept in `*.mock.ts` still has the members the store has.
4. **Assertions that cannot fail.** A `toBeTruthy()` or `toHaveBeenCalled()` where the arguments are the point; an expected value computed with the function under test; an `expect` inside a callback or promise that nothing awaits; an absence (`not.toHaveBeenCalled()`) asserted before the work had time to happen.
5. **Isolation.** State left for the next case: fake timers, `localStorage`, a spy on a global, a module variable. A result that depends on today's date, the time zone or the order of the cases.
6. **Behaviour, not implementation.** A spec tied to private members, CSS classes or the order of internal calls breaks on a harmless refactor. Report it only when it also misses a real failure.

## Severity here

med: logic a user depends on that can break with every spec green. high: the same for access, personal data, money or an irreversible write. low: the rest. A missing case is one finding per behaviour, not one per line.

## Ground truth

The diff (`git diff <base>`), the specs next to it, `documentation/code-style.md`, and for the eco stores their mocks (`eco-store-cart.store.mock.ts`).
