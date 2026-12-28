#!/bin/bash

###############################################################################
# Task docs ↔ ClickUp Test Suite
#
# Tests tools/scripts/sync-eco-store-tasks.cjs against small fixture docs in a
# temp directory: the task-ID grammar, the shapes that define a task (table
# rows, ID headings, bullets, pair lines), skipped sections, the tickets each
# one needs, cross-home checks, --ref, fixture-backed ClickUp matching and the
# CLI exit codes. It also checks that every TASKS doc in
# tools/scripts/task-homes.json is registered in .prettierrc,
# .markdownlint-cli2.yaml and the TASK_DOCS regex in .husky/pre-commit.
#
# Never calls the ClickUp API: every run uses --offline or --clickup-fixture.
#
# WHEN TO RUN:
#   - After changing sync-eco-store-tasks.cjs, task-homes.json or the task-docs
#     guard of .husky/pre-commit
#   - After adding a task home or a new doc shape
#   - CI runs it on every push to develop
#
# HOW TO RUN:
#   yarn tasks:test
#   OR
#   ./tools/scripts/test-sync-tasks.sh
#
# WHAT IT TESTS:
#   ✓ ID grammar: slash lists, ranges, suffixes, noise
#   ✓ Table rows, headings, bullets and pair lines
#   ✓ Skipped sections and blockquotes define nothing
#   ✓ no-ticket: rows, headings, bullets, decision rows, requirements
#   ✓ pending-ticket: a task written before its ticket is listed and does not fail
#   ✓ Cross-home duplicates and unknown ID families
#   ✓ --ref, missing docs, homes without a TASKS doc
#   ✓ With ClickUp: unknown tickets and open tickets no doc names
#   ✓ Exit codes for a missing token and bad arguments
#   ✓ Registrations of every configured doc
#   ✓ task.cjs: definitions, mentions, suggestions and exit codes
#   ✓ check-task-docs.cjs: table rules, blank rows, workflow state, exit codes
#   ✓ .husky/pre-commit: task docs with code are refused, except in a merge
#
# EXIT CODES:
#   0 = All tests passed
#   1 = One or more tests failed
#
###############################################################################

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Test counters
TESTS_RUN=0
TESTS_PASSED=0
TESTS_FAILED=0

# Temp directory for test files
TEST_DIR=$(mktemp -d "${TMPDIR:-/tmp}/sync-tasks.XXXXXX")
ORIGINAL_DIR=$(pwd)
REPO_ROOT=$(cd "$(dirname "$0")/../.." && pwd)
SYNC="$REPO_ROOT/tools/scripts/sync-eco-store-tasks.cjs"
EXIT=0

# Cleanup function
cleanup() {
  cd "$ORIGINAL_DIR"
  rm -rf "$TEST_DIR"
}

trap cleanup EXIT

###############################################################################
# Test Utilities
###############################################################################

print_header() {
  echo ""
  echo -e "${BLUE}═══════════════════════════════════════════════════════════════${NC}"
  echo -e "${BLUE}$1${NC}"
  echo -e "${BLUE}═══════════════════════════════════════════════════════════════${NC}"
  echo ""
}

print_test() {
  TESTS_RUN=$((TESTS_RUN + 1))
  echo -ne "${YELLOW}Test $TESTS_RUN: $1${NC} ... "
}

test_pass() {
  TESTS_PASSED=$((TESTS_PASSED + 1))
  echo -e "${GREEN}✓ PASS${NC}"
}

test_fail() {
  TESTS_FAILED=$((TESTS_FAILED + 1))
  echo -e "${RED}✗ FAIL${NC}"
  echo -e "${RED}  Error: $1${NC}"
}

###############################################################################
# Test Setup Helpers
###############################################################################

# Writes stdin to $TEST_DIR/<path>.
put() {
  mkdir -p "$(dirname "$TEST_DIR/$1")"
  cat > "$TEST_DIR/$1"
}

reset_docs() {
  rm -rf "$TEST_DIR/apps" "$TEST_DIR/libs" "$TEST_DIR/TASKS.md" "$TEST_DIR/out.json" "$TEST_DIR/out.txt" "$TEST_DIR/err.txt"
}

# Runs the sync against $TEST_DIR; JSON report in out.json, exit code in $EXIT.
run_sync() {
  EXIT=0
  node "$SYNC" --root "$TEST_DIR" --config "$TEST_DIR/task-homes.json" "$@" \
    > "$TEST_DIR/out.json" 2> "$TEST_DIR/err.txt" || EXIT=$?
}

# Evaluates a JS expression against the last report; prints it when false.
check() {
  node "$TEST_DIR/check.cjs" "$TEST_DIR/out.json" "$1"
}

setup_fixtures() {
  # Same homes as the real config, with fake list IDs and no doc in eco-shared.
  node -e '
    const fs = require("fs");
    const config = JSON.parse(fs.readFileSync(process.argv[1], "utf8"));
    const ids = { "eco-store": "100", "eco-admin": "200", "eco-shared": "300", plastikspace: null };
    for (const home of config.homes) home.listId = ids[home.key];
    // One fixture home has no TASKS doc, which the config allows (test 15).
    delete config.homes.find(home => home.key === "eco-shared").tasks;
    fs.writeFileSync(process.argv[2], JSON.stringify(config, null, 2));
  ' "$REPO_ROOT/tools/scripts/task-homes.json" "$TEST_DIR/task-homes.json"

  cat > "$TEST_DIR/check.cjs" << 'EOF'
const fs = require('fs');
const [file, expr] = process.argv.slice(2);
const r = JSON.parse(fs.readFileSync(file, 'utf8'));
const entries = id => r.entries.filter(e => e.taskIds.includes(id));
const entry = id => entries(id)[0];
const ids = () => [...new Set(r.entries.flatMap(e => e.taskIds))].sort();
const problems = type => r.problems.filter(p => p.type === type);
const noTicket = () => problems('no-ticket').map(p => p.ids);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
let ok = false;
try {
  ok = eval(expr);
} catch (err) {
  console.error(`  ${err.message}`);
}
if (!ok) {
  console.error(`  expected: ${expr}`);
  process.exit(1);
}
EOF
}

###############################################################################
# Tests
###############################################################################

print_header "Task docs ↔ ClickUp Test Suite"
setup_fixtures

# ─── 1. Grammar ──────────────────────────────────────────────────────────────
print_test "ID grammar: slash lists, ranges, suffixes and noise"
if node -e '
  const { extractPrdIds } = require(process.argv[1]);
  const cases = [
    ["B-02/03", ["B-02", "B-03"]],
    ["BOT-06a/b/c", ["BOT-06a", "BOT-06b", "BOT-06c"]],
    ["SRC-01..03", ["SRC-01", "SRC-02", "SRC-03"]],
    ["B-20…B-22", ["B-20", "B-21", "B-22"]],
    ["B-30/AQ-02", ["B-30", "AQ-02"]],
    ["PRV-05b-A/B", ["PRV-05b-A", "PRV-05b-B"]],
    ["NOT-02-Bug", ["NOT-02"]],
    ["UTF-8 WK33-2026 AUTH-01 C33-014", []],
    ["OPS-03/2026", ["OPS-03"]],
  ];
  const bad = cases.filter(([text, want]) => JSON.stringify(extractPrdIds(text)) !== JSON.stringify(want));
  bad.forEach(([text, want]) => console.error(`  ${text}: got ${JSON.stringify(extractPrdIds(text))}, want ${JSON.stringify(want)}`));
  process.exit(bad.length ? 1 : 0);
' "$SYNC"; then
  test_pass
else
  test_fail "extractPrdIds returned unexpected IDs"
fi

# ─── 2. Both ClickUp ID formats, two in one row ──────────────────────────────────
print_test "Both ClickUp ID formats, two tickets in one row"
reset_docs
put apps/eco-store/TASKS.md << 'EOF'
## Phase 1

| ID | Description | ClickUp |
| --- | --- | --- |
| BOT-01 | Old format | `86c8cjggk` |
| BOT-02 | New format | `123kjkdp1wa` |
| BOT-03 | Split ticket | `86c8aaaaa` + `123kjkdpbbb` |
EOF
run_sync --offline --json
if check 'same(entry("BOT-01").cuIds, ["86c8cjggk"])' \
  && check 'same(entry("BOT-02").cuIds, ["123kjkdp1wa"])' \
  && check 'same(entry("BOT-03").cuIds, ["86c8aaaaa","123kjkdpbbb"])' \
  && [ "$EXIT" = 0 ]; then
  test_pass
else
  test_fail "ClickUp IDs not read from the ClickUp column"
fi

# ─── 3. Admin AP table with segment rows ─────────────────────────────────────────
print_test "Admin phase table: # label, segments, rows with a ticket and no ID"
reset_docs
put apps/eco-admin/TASKS.md << 'EOF'
## AP-0 — Foundation

| # | Task | MoSCoW | Est. | CU | Notes |
| --- | --- | --- | --- | --- | --- |
| 0.1 | Scaffold the app (deploy deferred) | MUST | 1d | `123kjkdp4kk` | — |
| 1.1 | AREQ-01/02/03 request inbox | MUST | 2d | `123kjkdp4a1` | — |
| 4.1 | ACFG-01 settings shell · ADSH-06 banner | MUST | 1d | `123kjkdp4a2` | Needs (APRD-04) |
EOF
run_sync --offline --json
if check 'r.entries.length === 3 && r.entries[0].taskIds.length === 0' \
  && check 'same(entry("AREQ-02").taskIds, ["AREQ-01","AREQ-02","AREQ-03"])' \
  && check 'entry("AREQ-01").label === "1.1"' \
  && check 'same(entry("ACFG-01").taskIds, ["ACFG-01","ADSH-06"])' \
  && check '!ids().includes("APRD-04")' \
  && [ "$EXIT" = 0 ]; then
  test_pass
else
  test_fail "admin phase rows parsed wrong"
fi

# ─── 4. Gate table ───────────────────────────────────────────────────────────────
print_test "Gate table defines no task"
reset_docs
put apps/eco-admin/TASKS.md << 'EOF'
## Gates

| Gate | What |
| --- | --- |
| G-01 | PRV-05b-A lands first |
| G-02 | tenant_requests collection |
EOF
run_sync --offline --json
if check 'r.entries.length === 0 && r.problems.length === 0'; then
  test_pass
else
  test_fail "gate rows became tasks"
fi

# ─── 5. Pair line ────────────────────────────────────────────────────────────────
print_test "Pair line: two or more ID + ticket pairs"
reset_docs
put apps/eco-admin/TASKS.md << 'EOF'
## Open questions

Tickets: AQ-01 `123kjkdp4q1`, AQ-02 `123kjkdp4q2`.
EOF
run_sync --offline --json
if check 'entry("AQ-01").cuIds[0] === "123kjkdp4q1"' \
  && check 'entry("AQ-02").cuIds[0] === "123kjkdp4q2"'; then
  test_pass
else
  test_fail "pair line not split"
fi

# ─── 6. Skipped sections ─────────────────────────────────────────────────────────
print_test "Schema and changelog sections define nothing; their tickets are mentions"
reset_docs
put apps/eco-store/TASKS.md << 'EOF'
## Schema changes pending

| ID | Collection | Field / Change |
| --- | --- | --- |
| BUG-010 | orders | tax max `86c9aaaab` |

## Phase 1

| ID | Description | ClickUp |
| --- | --- | --- |
| PRV-05b-A | Rules | `123kjkdp22r` |
EOF
run_sync --offline --json
if check 'same(ids(), ["PRV-05b-A"])' \
  && check 'r.problems.length === 0'; then
  test_pass
else
  test_fail "skipped section defined a task"
fi

# ─── 7. A heading covers its row ─────────────────────────────────────────────────
print_test "A task needs its ticket once: a heading with it covers the row without"
reset_docs
put apps/eco-store/TASKS.md << 'EOF'
## Phase 2

| ID | Description |
| --- | --- |
| SRC-04 | Filters |

### SRC-04 Filters `86c9srcf4`

Details live here.
EOF
run_sync --offline --json
if check 'entries("SRC-04").length === 2' \
  && check 'r.problems.length === 0'; then
  test_pass
else
  test_fail "the ticket of the heading was not used"
fi

# ─── 8. no-ticket ────────────────────────────────────────────────────────────────
print_test "A row, a heading and a bullet without a ticket are problems"
reset_docs
put apps/eco-store/TASKS.md << 'EOF'
## Phase 3

| ID | Description | ClickUp |
| --- | --- | --- |
| BOT-01 | Catalogue | `86c9bot01` |
| BOT-02 | Search | — |

### BOT-03 Sorting

- **MKT-01** Promotions `86c9mkt01`
- **MKT-02** Coupons
- **AUTH-01** is not a task
EOF
run_sync --offline --json
if check 'same(noTicket(), ["BOT-02","BOT-03","MKT-02"])' \
  && check 'problems("no-ticket")[0].detail === "apps/eco-store/TASKS.md:6"' \
  && [ "$EXIT" = 1 ]; then
  test_pass
else
  test_fail "missing tickets not reported"
fi

# ─── 8b. Tasks written before their ticket (META-89) ─────────────────────────────
print_test "\`pending-ticket\` lists the task without failing, in its row, heading, bullet and decision row"
reset_docs
put apps/eco-store/TASKS.md << 'EOF'
| ID | Description | ClickUp |
| --- | --- | --- |
| BOT-01 | Catalogue | `pending-ticket` |

### BOT-01 Catalogue

### BOT-03 Sorting `pending-ticket`

- **MKT-02** Coupons `pending-ticket`

| ID | Question | ClickUp |
| --- | --- | --- |
| Q-13 | Who pays shipping? | `pending-ticket` |
EOF
run_sync --offline --json
IS_PENDING_OK=1
check 'same(r.pending.map(p => p.ids), ["BOT-01","BOT-03","MKT-02","Q-13"])' \
  && check 'r.pending[0].detail === "apps/eco-store/TASKS.md:3"' \
  && check 'r.problems.length === 0' \
  && [ "$EXIT" = 0 ] || IS_PENDING_OK=0
run_sync --offline
grep -q '4 task(s) wait for their ClickUp ticket' "$TEST_DIR/out.json" || IS_PENDING_OK=0
grep -q 'every task the docs name has its ticket' "$TEST_DIR/out.json" && IS_PENDING_OK=0
if [ "$IS_PENDING_OK" = 1 ]; then
  test_pass
else
  test_fail "a task written before its ticket is refused or not listed"
fi

print_test "\`pending-ticket\` excuses only its own row, and not from another cell"
reset_docs
put apps/eco-store/TASKS.md << 'EOF'
| ID | Description | ClickUp |
| --- | --- | --- |
| BOT-01 | Catalogue | `pending-ticket` |
| BOT-02 | The `pending-ticket` mark | — |
| BOT-03 | Sorting | pending |
EOF
run_sync --offline --json
if check 'same(noTicket(), ["BOT-02","BOT-03"])' \
  && check 'same(r.pending.map(p => p.ids), ["BOT-01"])' \
  && [ "$EXIT" = 1 ]; then
  test_pass
else
  test_fail "the mark excuses another task"
fi

print_test "\`pending-ticket\` left on a task that has its ticket fails"
reset_docs
put apps/eco-store/TASKS.md << 'EOF'
| ID | Description | ClickUp |
| --- | --- | --- |
| BOT-01 | Catalogue | `86c9bot01` |
| BOT-02 | Search | `86c9bot02` `pending-ticket` |

### BOT-01 Catalogue `pending-ticket`
EOF
run_sync --offline --json
if check 'same(problems("stale-pending").map(p => p.ids), ["BOT-02","BOT-01"])' \
  && check 'r.pending.length === 0' \
  && [ "$EXIT" = 1 ]; then
  test_pass
else
  test_fail "a leftover mark is accepted"
fi

# ─── 9. Decision rows ────────────────────────────────────────────────────────────
print_test "A table with a ClickUp column needs a ticket in every row, excluded families too"
reset_docs
put apps/eco-store/TASKS.md << 'EOF'
## Open decisions

| ID | Question | ClickUp |
| --- | --- | --- |
| Q-13 | Who pays shipping? | — |
| Q-15 | Tax rounding | `86c8cjgj6` |
EOF
run_sync --offline --json
if check 'same(noTicket(), ["Q-13"])' \
  && check 'problems("unrecognized-family").length === 0'; then
  test_pass
else
  test_fail "decision row without a ticket accepted"
fi

# ─── 10. Requirements ────────────────────────────────────────────────────────────
print_test "A requirement needs a row or a ticket, unless it is resolved or a WON'T"
reset_docs
put apps/eco-admin/REQUIREMENTS.md << 'EOF'
## 4. Requirements

| ID | Requirement | MoSCoW | Notes |
| --- | --- | --- | --- |
| AREQ-01 | Inbox | MUST | — |
| AREQ-02 | Reply | MUST | — |
| AREQ-03 | Export | COULD | — |
| AREQ-04 | Archive | COULD | Ticket `123kjkdp4a4` |
| ATNT-05 | Tenant delete | WON'T v1 | Console only |

### 9.1 Resolved decisions

| ID | Decision |
| --- | --- |
| AQ-03 | Ruled |
EOF
put apps/eco-admin/TASKS.md << 'EOF'
## AP-1

| # | Task | MoSCoW | Est. | CU | Notes |
| --- | --- | --- | --- | --- | --- |
| 1.1 | AREQ-01 inbox (with AREQ-02) | MUST | 1d | `123kjkdp4a1` | — |
EOF
run_sync --offline --json
if check 'same(noTicket(), ["AREQ-03"])' \
  && [ "$EXIT" = 1 ]; then
  test_pass
else
  test_fail "requirement coverage wrong"
fi

# ─── 11. Blockquote ──────────────────────────────────────────────────────────────
print_test "A blockquote defines nothing"
reset_docs
put apps/eco-store/TASKS.md << 'EOF'
## Phase 3

> SRC-01..09 shipped together `86c9blk01`.

- **SRC-10** Saved searches `86c9src10`
EOF
run_sync --offline --json
if check 'same(ids(), ["SRC-10"])'; then
  test_pass
else
  test_fail "blockquote defined tasks"
fi

# ─── 12. Escaped pipe ────────────────────────────────────────────────────────────
print_test "Escaped \\| inside a cell does not shift columns"
reset_docs
put apps/eco-store/TASKS.md << 'EOF'
## Phase 4

| ID | Description | ClickUp |
| --- | --- | --- |
| TRL-01 | Type `string \| LocalizedField` | `86c9trl01` |
EOF
run_sync --offline --json
if check 'same(entry("TRL-01").cuIds, ["86c9trl01"])'; then
  test_pass
else
  test_fail "escaped pipe split the row"
fi

# ─── 13. Cross-home duplicate ────────────────────────────────────────────────────
print_test "Same ID in the TASKS docs of two homes is a problem"
reset_docs
put apps/eco-store/TASKS.md << 'EOF'
## Bugs

| ID | Title | ClickUp |
| --- | --- | --- |
| BUG-010 | orders.tax max | `123kjkdp1wa` |
EOF
put TASKS.md << 'EOF'
## Shared

| ID | Description | ClickUp |
| --- | --- | --- |
| BUG-010 | orders.tax max | `123kjkdp1wa` |
EOF
run_sync --offline --json
if check 'problems("cross-home-duplicate").some(p => p.ids === "BUG-010" && p.detail.includes("apps/eco-store/TASKS.md:5"))' \
  && [ "$EXIT" = 1 ]; then
  test_pass
else
  test_fail "cross-home duplicate not reported"
fi

# ─── 14. Unknown family ──────────────────────────────────────────────────────────
print_test "An ID family that is not configured is a problem"
reset_docs
put apps/eco-store/TASKS.md << 'EOF'
## Phase 1

| ID | Description | ClickUp |
| --- | --- | --- |
| ZZZ-01 | Who knows | `86c9zzz01` |
EOF
run_sync --offline --json
if check 'problems("unrecognized-family").length === 1' \
  && [ "$EXIT" = 1 ]; then
  test_pass
else
  test_fail "unknown family accepted"
fi

# ─── 15. Missing doc tolerated ───────────────────────────────────────────────────
print_test "Missing docs are named, and a home without a TASKS doc is fine"
reset_docs
put apps/eco-store/TASKS.md << 'EOF'
## Phase 1

- **BOT-01** Catalogue `86c9bot01`
EOF
run_sync --offline --json
if check 'same(r.missing, ["apps/eco-admin/TASKS.md","apps/eco-admin/REQUIREMENTS.md","TASKS.md","apps/tracker/TASKS.md"])' \
  && check 'r.problems.length === 0' \
  && [ "$EXIT" = 0 ]; then
  test_pass
else
  test_fail "missing doc not tolerated"
fi

# ─── 16. --ref ───────────────────────────────────────────────────────────────────
print_test "--ref reads committed docs, not the working tree"
reset_docs
rm -rf "$TEST_DIR/.git"
put apps/eco-store/TASKS.md << 'EOF'
## Phase 1

- **BOT-01** Catalogue `86c9bot01`
EOF
git -C "$TEST_DIR" init -q
git -C "$TEST_DIR" -c core.hooksPath=/dev/null -c commit.gpgsign=false -c user.name=test -c user.email=test@example.com \
  add apps/eco-store/TASKS.md
git -C "$TEST_DIR" -c core.hooksPath=/dev/null -c commit.gpgsign=false -c user.name=test -c user.email=test@example.com \
  commit -q -m fixture
put apps/eco-store/TASKS.md << 'EOF'
## Phase 1

- **BOT-02** Uncommitted
EOF
run_sync --offline --json --ref HEAD
REF_OK=0
if check 'same(ids(), ["BOT-01"])' && check 'r.source === "git ref HEAD"'; then
  REF_OK=1
fi
run_sync --offline --json --ref no-such-ref
if [ "$REF_OK" = 1 ] && [ "$EXIT" = 2 ]; then
  test_pass
else
  test_fail "--ref read the wrong content or accepted an unknown ref (exit $EXIT)"
fi
rm -rf "$TEST_DIR/.git"

# ─── 17. Fixture run ─────────────────────────────────────────────────────────────
print_test "With ClickUp: unknown tickets fail, open tickets no doc names are listed"
reset_docs
put apps/eco-store/TASKS.md << 'EOF'
## Phase 1

| ID | Description | ClickUp |
| --- | --- | --- |
| BOT-01 | Catalogue | `86c9bot01` |
| BOT-02 | Search | `86c9gone2` |

The carrier decision is tracked in `86c9qst15`.
EOF
put apps/eco-admin/TASKS.md << 'EOF'
## AP-0

| # | Task | MoSCoW | Est. | CU | Notes |
| --- | --- | --- | --- | --- | --- |
| 0.2 | AREF-01 move | MUST | 1d | `123kjkdp4a9` | — |
EOF
put clickup.json << 'EOF'
{
  "100": [
    { "id": "86c9bot01", "name": "BOT-01 Catalogue", "status": { "status": "to do", "type": "open" } },
    { "id": "86c9bot1b", "name": "BOT-01: second half", "status": { "status": "to do", "type": "open" } },
    { "id": "86c9orph1", "name": "Orphan ticket", "status": { "status": "to do", "type": "open" } },
    { "id": "86c9done1", "name": "Closed orphan", "status": { "status": "complete", "type": "closed" } },
    { "id": "86c9qst15", "name": "Q-15 Pick a carrier", "status": { "status": "to do", "type": "open" } }
  ],
  "200": [{ "id": "123kjkdp4a9", "name": "AREF-01 move", "status": { "status": "done", "type": "done" } }]
}
EOF
run_sync --json --clickup-fixture "$TEST_DIR/clickup.json"
if check 'problems("unknown-ticket").length === 1 && problems("unknown-ticket")[0].ids === "BOT-02"' \
  && check 'same(r.openWithoutDoc.map(t => t.id), ["86c9orph1"])' \
  && check 'r.counts.tickets === 6 && r.counts.open === 4' \
  && [ "$EXIT" = 1 ]; then
  test_pass
else
  test_fail "fixture matching wrong"
fi

# ─── 18. Registrations ───────────────────────────────────────────────────────────
print_test "Every TASKS doc is registered in .prettierrc, markdownlint and the hook"
if node -e '
  const fs = require("fs");
  const path = require("path");
  const root = process.argv[1];
  const prettier = require(require.resolve("prettier", { paths: [root] }));
  const minimatchModule = require(require.resolve("minimatch", { paths: [root] }));
  const minimatch = minimatchModule.minimatch ?? minimatchModule;
  const yaml = fs.readFileSync(path.join(root, ".markdownlint-cli2.yaml"), "utf8");
  // The entries of the top-level "ignores:" list, unquoted.
  const ignores = [];
  let inIgnores = false;
  for (const line of yaml.split("\n")) {
    if (/^\S/.test(line)) inIgnores = /^ignores:/.test(line);
    else if (inIgnores && /^\s+- /.test(line)) ignores.push(line.replace(/^\s+- /, "").trim().replace(/^["\x27]|["\x27]$/g, ""));
  }
  const config = JSON.parse(fs.readFileSync(path.join(root, "tools/scripts/task-homes.json"), "utf8"));
  const docs = config.homes.map(home => home.tasks).filter(Boolean);
  (async () => {
    const bad = [];
    for (const doc of docs) {
      const options = await prettier.resolveConfig(path.join(root, doc));
      if (options?.proseWrap !== "never") bad.push(`${doc}: .prettierrc proseWrap is ${options?.proseWrap}`);
      if (!ignores.some(glob => minimatch(doc, glob, { dot: true }))) {
        bad.push(`${doc}: not ignored in .markdownlint-cli2.yaml`);
      }
    }
    for (const doc of ["docs/TASKS.md", "libs/eco-store/TASKS.md"]) {
      const options = await prettier.resolveConfig(path.join(root, doc));
      if (options?.proseWrap === "never") bad.push(`${doc}: should not match the proseWrap override`);
    }
    bad.forEach(line => console.error(`  ${line}`));
    process.exit(bad.length ? 1 : 0);
  })();
' "$REPO_ROOT"; then
  HOOK_RE=$(sed -nE "s/^ *TASK_DOCS=.*grep -E '([^']+)'.*/\1/p" "$REPO_ROOT/.husky/pre-commit")
  DOCS=$(node -e '
    const config = JSON.parse(require("fs").readFileSync(process.argv[1], "utf8"));
    console.log(config.homes.map(home => home.tasks).filter(Boolean).join("\n"));
  ' "$REPO_ROOT/tools/scripts/task-homes.json")
  UNMATCHED=$(printf '%s\n' "$DOCS" | /usr/bin/grep -vE "${HOOK_RE:-^$}" || true)
  NEGATIVE=$(printf '%s\n' docs/TASKS.md apps/eco-admin/REQUIREMENTS.md | /usr/bin/grep -cE "${HOOK_RE:-^$}" || true)
  if [ -n "$HOOK_RE" ] && [ -n "$DOCS" ] && [ -z "$UNMATCHED" ] && [ "$NEGATIVE" = 0 ]; then
    test_pass
  else
    test_fail "TASK_DOCS regex in .husky/pre-commit is '${HOOK_RE}' (unmatched: $(echo $UNMATCHED); negatives $NEGATIVE)"
  fi
else
  test_fail "a configured doc is not registered"
fi

# ─── 19. Exit codes ──────────────────────────────────────────────────────────────
print_test "Exit 2 for a missing token, bad arguments and an unreadable config"
reset_docs
CODES=""
EXIT=0
env -u CLICKUP_API_TOKEN node "$SYNC" --root "$TEST_DIR" --config "$TEST_DIR/task-homes.json" \
  > /dev/null 2>&1 || EXIT=$?
CODES="$CODES$EXIT "
run_sync --bogus --offline
CODES="$CODES$EXIT "
run_sync --offline --ref
CODES="$CODES$EXIT "
run_sync --offline --clickup-fixture "$TEST_DIR/clickup.json"
CODES="$CODES$EXIT "
run_sync --offline --config "$TEST_DIR/nowhere.json"
CODES="$CODES$EXIT"
if [ "$CODES" = "2 2 2 2 2" ]; then
  test_pass
else
  test_fail "exit codes were '$CODES', want '2 2 2 2 2'"
fi

# ─── 20. Key column only ─────────────────────────────────────────────────────────
print_test "A row defines the IDs that open its key cell, not those of its prose"
reset_docs
put apps/eco-admin/TASKS.md << 'EOF'
## AP-3

| # | Task | MoSCoW | Est. | CU | Notes |
| --- | --- | --- | --- | --- | --- |
| 3.1 | ACAT-01/02 catalogue list | MUST | 2d | `123kjkdp4c1` | — |
| D.8 | ADES-08 design for ACAT-02 and ACAT-03 filters | SHOULD | 1d | `123kjkdp4d8` | — |
EOF
run_sync --offline --json
if check 'r.entries.length === 2' \
  && check 'same(entry("ADES-08").taskIds, ["ADES-08"])' \
  && check 'entries("ACAT-02").length === 1 && !ids().includes("ACAT-03")'; then
  test_pass
else
  test_fail "prose IDs became tasks"
fi

# ─── 21. Module key ──────────────────────────────────────────────────────────────
print_test "Module key column with only a ticket is an entry"
reset_docs
put apps/eco-admin/TASKS.md << 'EOF'
## Deferred

| Module | Blocked on | CU |
| --- | --- | --- |
| AMKT promotions | eco-store MKT-01/02 schema, Q-11 | `123kjkdp4q0` |
EOF
run_sync --offline --json
if check 'r.entries.length === 1 && same(r.entries[0].cuIds, ["123kjkdp4q0"]) && r.entries[0].taskIds.length === 0' \
  && check 'r.problems.length === 0'; then
  test_pass
else
  test_fail "deferred row parsed wrong"
fi

# ─── 22. Ticket in Notes ─────────────────────────────────────────────────────────
print_test "A table without a ClickUp column reads the ticket from any cell"
reset_docs
put apps/eco-store/TASKS.md << 'EOF'
## Research

| ID | Description | Notes |
| --- | --- | --- |
| MKT-research-01 | Competitor scan | ClickUp `86c90qt5e` |
EOF
run_sync --offline --json
if check 'same(entry("MKT-research-01").cuIds, ["86c90qt5e"])'; then
  test_pass
else
  test_fail "ticket in Notes not picked up"
fi

# ─── 23. Sub-table without a key column ──────────────────────────────────────────
print_test "Sub-table without a key column under an ID heading adds nothing"
reset_docs
put apps/eco-store/TASKS.md << 'EOF'
## Phase 6

### PST-04 Draft cycles `86c9pst04`

| File | Purpose |
| --- | --- |
| on_cycle_draft.pb.js | Draft transitions, see VAL-01 |
EOF
run_sync --offline --json
if check 'same(ids(), ["PST-04"])'; then
  test_pass
else
  test_fail "sub-table defined tasks"
fi

# ─── 24. PRD ID key column ───────────────────────────────────────────────────────
print_test "\"PRD ID\" key column wins over Task"
reset_docs
put apps/eco-store/TASKS.md << 'EOF'
## Phase 8

| Task | PRD ID | Reason |
| --- | --- | --- |
| Loyalty programme | EST-03 | Out of scope until phase 9 `86c9est03` |
EOF
run_sync --offline --json
if check 'same(ids(), ["EST-03"])'; then
  test_pass
else
  test_fail "PRD ID column not used as key"
fi

# ─── 25. ClickUp ID lengths ──────────────────────────────────────────────────────
print_test "Git SHAs that start like a ClickUp ID are not ClickUp IDs"
reset_docs
put apps/eco-admin/TASKS.md << 'EOF'
## Notes

- **B-01** Fixed in `123d67c8ed10` and `86c8cjggk1`; the ticket is `86c8cjggk`.
EOF
run_sync --offline --json
if check 'same(entry("B-01").cuIds, ["86c8cjggk"])'; then
  test_pass
else
  test_fail "SHA-shaped token read as a ClickUp ID"
fi

###############################################################################
# task.cjs — single-task reader
###############################################################################

TASK="$REPO_ROOT/tools/scripts/task.cjs"

# Runs the reader against $TEST_DIR; stdout in out.txt, exit code in $EXIT.
run_task() {
  EXIT=0
  node "$TASK" --root "$TEST_DIR" --config "$TEST_DIR/task-homes.json" "$@" \
    > "$TEST_DIR/out.txt" 2> "$TEST_DIR/err.txt" || EXIT=$?
}

# Passes when out.txt contains the fixed string.
has() {
  /usr/bin/grep -qF -- "$1" "$TEST_DIR/out.txt"
}

# ─── 26. A non-key cell is a mention, never a definition ────────────────────
print_test "task.cjs: an ID only in a non-key cell exits 2 and shows the mention"
reset_docs
put apps/eco-admin/TASKS.md << 'EOF'
## AP-0 — Foundation

| # | Task | MoSCoW | Est. | CU | Notes |
| --- | --- | --- | --- | --- | --- |
| 0.7 | Login screen | MUST | 1d | `123kjkdp4kw` | Needs AREF-09 first |
EOF
run_task AREF-09
if [ "$EXIT" = 2 ] && has "apps/eco-admin/TASKS.md:5" && has "Needs AREF-09 first" && ! has "---"; then
  test_pass
else
  test_fail "exit $EXIT; output: $(head -c 400 "$TEST_DIR/out.txt" "$TEST_DIR/err.txt")"
fi

# Shared fixture for the remaining task.cjs tests.
task_fixtures() {
  reset_docs
  put apps/eco-store/TASKS.md << 'EOF'
# Eco Store tasks

## Privacy

| ID | Description | MoSCoW | ClickUp |
| --- | --- | --- | --- |
| PRV-08 | Cookie banner | MUST | `86c1234ab` |
| PRV-09 | Data export | COULD | `86c1234ac` |

### PRV-08 — Cookie banner

Consent per category.

#### Acceptance

- Reject is as easy as accept.

---

### PRV-09 — Data export

Export as JSON.

## Bugs

- **BUG-07** Totals round twice
  - Seen on the cart page.
  - Blocks PRV-09.
- **BUG-08** Unrelated

PRV-08 follow-up: per-tenant texts.
EOF
  put apps/eco-admin/TASKS.md << 'EOF'
## AP-0 — Foundation

| # | Task | MoSCoW | Est. | CU | Notes |
| --- | --- | --- | --- | --- | --- |
| 0.7 | Login screen | MUST | 1d | `123kjkdp4kw` | AREF-04 |
| 0.8 | Tenant context | MUST | 2d | `123kjkdp4kx` | __LONG__ |
EOF
  put apps/eco-admin/REQUIREMENTS.md << 'EOF'
## 7.2 Refactoring plan

| ID | Item | Notes |
| --- | --- | --- |
| AREF-04 | Tenant context | Shared store |
EOF
  # One cell over the clip limit.
  node -e '
    const fs = require("fs");
    const file = process.argv[1];
    fs.writeFileSync(file, fs.readFileSync(file, "utf8").replace("__LONG__", "x".repeat(1600) + "END"));
  ' "$TEST_DIR/apps/eco-admin/TASKS.md"
}

# ─── 27. Heading block ───────────────────────────────────────────────────────
print_test "task.cjs: a heading block keeps its sub-headings and stops at the next sibling"
task_fixtures
run_task prv-08 --home eco-store
if [ "$EXIT" = 0 ] \
  && has "PRV-08 · apps/eco-store/TASKS.md:10-16 (heading, 7 lines)" \
  && has "Reject is as easy as accept." \
  && ! has "Export as JSON." \
  && has "apps/eco-store/TASKS.md:31: PRV-08 follow-up"; then
  test_pass
else
  test_fail "exit $EXIT; output: $(head -c 600 "$TEST_DIR/out.txt" "$TEST_DIR/err.txt")"
fi

# ─── 28. Key-column row as a card ────────────────────────────────────────────
print_test "task.cjs: a key-column row prints as a column : value card"
if has "PRV-08 · apps/eco-store/TASKS.md:7 (table, 1 line)" \
  && /usr/bin/grep -qE '^MoSCoW +: MUST$' "$TEST_DIR/out.txt" \
  && /usr/bin/grep -qE '^ClickUp +: `86c1234ab`$' "$TEST_DIR/out.txt"; then
  test_pass
else
  test_fail "no card; output: $(head -c 600 "$TEST_DIR/out.txt")"
fi

# ─── 29. ClickUp ID lookup ───────────────────────────────────────────────────
print_test "task.cjs: a ClickUp ID finds its row"
task_fixtures
run_task 123kjkdp4kw
if [ "$EXIT" = 0 ] && has "123kjkdp4kw · apps/eco-admin/TASKS.md:5 (table, 1 line)" \
  && /usr/bin/grep -qE '^Task +: Login screen$' "$TEST_DIR/out.txt"; then
  test_pass
else
  test_fail "exit $EXIT; output: $(head -c 600 "$TEST_DIR/out.txt" "$TEST_DIR/err.txt")"
fi

# ─── 30. Row label needs --home ──────────────────────────────────────────────
print_test "task.cjs: a row label needs --home and then finds the row"
task_fixtures
run_task 0.7
FIRST=$EXIT
run_task 0.7 --home eco-admin
if [ "$FIRST" = 1 ] && [ "$EXIT" = 0 ] && has "0.7 · apps/eco-admin/TASKS.md:5"; then
  test_pass
else
  test_fail "exit without --home $FIRST, with $EXIT; output: $(head -c 400 "$TEST_DIR/out.txt")"
fi

# ─── 31. Long cells clip unless --full ───────────────────────────────────────
print_test "task.cjs: a long cell is clipped with a --full hint, and --full prints it whole"
task_fixtures
run_task 123kjkdp4kx
CLIPPED=0
has "… (+103 chars, --full)" && ! has "END" && CLIPPED=1
run_task 123kjkdp4kx --full
if [ "$CLIPPED" = 1 ] && has "xEND" && ! has "chars, --full)"; then
  test_pass
else
  test_fail "clip not applied or --full ignored; output: $(head -c 300 "$TEST_DIR/out.txt")"
fi

# ─── 32. Specs hold definitions ──────────────────────────────────────────────
print_test "task.cjs: a key-column row in REQUIREMENTS is a definition; a Notes cell is a mention"
task_fixtures
run_task AREF-04
if [ "$EXIT" = 0 ] \
  && has "AREF-04 · apps/eco-admin/REQUIREMENTS.md:5 (table, 1 line)" \
  && has "apps/eco-admin/TASKS.md:5: | 0.7 | Login screen"; then
  test_pass
else
  test_fail "exit $EXIT; output: $(head -c 600 "$TEST_DIR/out.txt" "$TEST_DIR/err.txt")"
fi

# ─── 33. Bullet definition ───────────────────────────────────────────────────
print_test "task.cjs: a bullet definition runs over its indented children only"
task_fixtures
run_task BUG-07
if [ "$EXIT" = 0 ] && has "BUG-07 · apps/eco-store/TASKS.md:26-28 (bullet, 3 lines)" \
  && has "Blocks PRV-09." && ! has "BUG-08"; then
  test_pass
else
  test_fail "exit $EXIT; output: $(head -c 600 "$TEST_DIR/out.txt" "$TEST_DIR/err.txt")"
fi

# ─── 34. Unknown ID ──────────────────────────────────────────────────────────
print_test "task.cjs: an unknown ID exits 2 and suggests similar IDs"
task_fixtures
run_task PRV-80
if [ "$EXIT" = 2 ] && has "PRV-80: not found in" && has "Similar IDs: PRV-08"; then
  test_pass
else
  test_fail "exit $EXIT; output: $(head -c 400 "$TEST_DIR/out.txt" "$TEST_DIR/err.txt")"
fi

# ─── 35. Missing docs are named ──────────────────────────────────────────────
print_test "task.cjs: docs that do not exist are listed as skipped"
task_fixtures
run_task META-99 --home plastikspace
if [ "$EXIT" = 2 ] && has "Skipped (not found): TASKS.md"; then
  test_pass
else
  test_fail "exit $EXIT; output: $(head -c 400 "$TEST_DIR/out.txt" "$TEST_DIR/err.txt")"
fi

# ─── 36. Usage errors ────────────────────────────────────────────────────────
print_test "task.cjs: unknown options, unknown homes and missing IDs exit 1"
task_fixtures
CODES=""
run_task PRV-08 --bogus; CODES="$CODES$EXIT"
run_task PRV-08 --home nowhere; CODES="$CODES$EXIT"
run_task; CODES="$CODES$EXIT"
if [ "$CODES" = 111 ] && /usr/bin/grep -qF -- "--help" "$TEST_DIR/err.txt"; then
  test_pass
else
  test_fail "exit codes $CODES; stderr: $(head -c 300 "$TEST_DIR/err.txt")"
fi

###############################################################################
# check-task-docs.cjs — table and state lint (yarn tasks:check)
###############################################################################

CHECK_DOCS="$REPO_ROOT/tools/scripts/check-task-docs.cjs"

# Runs the doc check against $TEST_DIR; stdout in out.txt, exit code in $EXIT.
run_check() {
  EXIT=0
  node "$CHECK_DOCS" --root "$TEST_DIR" --config "$TEST_DIR/task-homes.json" "$@" \
    > "$TEST_DIR/out.txt" 2> "$TEST_DIR/err.txt" || EXIT=$?
}

# A clean eco-store home: two tables, a fence and prose with a mark in it.
check_fixtures() {
  reset_docs
  put apps/eco-store/TASKS.md << 'EOF'
# Tasks

The mark of a wrong state was ✅, long ago.

| ID | Description | ClickUp |
| --- | --- | --- |
| PRV-08 | Pipe in code `a \| b` | `86c1234ab` |
| PRV-09 | Second row | `86c1234ac` |

| ID | Other table | ClickUp |
| --- | --- | --- |
| BOT-01 | Its own header | `86c1234ad` |

```text
| a fence |

| is never a table |
✅ nor a state
```
EOF
}

# ─── 37. Clean docs pass ─────────────────────────────────────────────────────
print_test "check-task-docs: clean docs, a second table and a fence exit 0"
check_fixtures
run_check
if [ "$EXIT" = 0 ] && has "task doc(s) clean" && has "apps/eco-admin/TASKS.md: not found, skipped"; then
  test_pass
else
  test_fail "exit $EXIT; $(cat "$TEST_DIR/out.txt" "$TEST_DIR/err.txt" | head -c 400)"
fi

# ─── 38. Unescaped pipe ──────────────────────────────────────────────────────
print_test "check-task-docs: an unescaped | in a cell exits 1 (MD056)"
check_fixtures
sed -i.bak 's/`a \\| b`/`a | b`/' "$TEST_DIR/apps/eco-store/TASKS.md"
run_check
if [ "$EXIT" = 1 ] && has "apps/eco-store/TASKS.md:7  MD056"; then
  test_pass
else
  test_fail "exit $EXIT; $(head -c 400 "$TEST_DIR/out.txt")"
fi

# ─── 39. Blank line between rows ─────────────────────────────────────────────
print_test "check-task-docs: a blank line between two rows exits 1 (blank-row)"
check_fixtures
awk '/^\| PRV-09/ { print "" } { print }' "$TEST_DIR/apps/eco-store/TASKS.md" > "$TEST_DIR/split.md"
mv "$TEST_DIR/split.md" "$TEST_DIR/apps/eco-store/TASKS.md"
run_check
if [ "$EXIT" = 1 ] && has "apps/eco-store/TASKS.md:9  blank-row  blank line 8"; then
  test_pass
else
  test_fail "exit $EXIT; $(head -c 400 "$TEST_DIR/out.txt")"
fi

# ─── 40. Workflow state ──────────────────────────────────────────────────────
print_test "check-task-docs: marks, state sections, columns and versions exit 1 (state)"
check_fixtures
cat >> "$TEST_DIR/apps/eco-store/TASKS.md" << 'EOF'

**Document version:** 0.54

## 🎯 Current focus

| ID | Status | Priority |
| --- | --- | --- |
| BOT-02 | ✅ Done | High |

### ⏸️ BOT-03

- **🔄 BOT-04** half done
EOF
run_check
if [ "$EXIT" = 1 ] \
  && has "apps/eco-store/TASKS.md:21  state  document version" \
  && has "apps/eco-store/TASKS.md:23  state  section" \
  && has "apps/eco-store/TASKS.md:25  state  status or priority column" \
  && has "apps/eco-store/TASKS.md:27  state  status mark ✅" \
  && has "apps/eco-store/TASKS.md:29  state  status mark ⏸" \
  && has "apps/eco-store/TASKS.md:31  state  status mark 🔄" \
  && has "✗ 6 error(s)"; then
  test_pass
else
  test_fail "exit $EXIT; $(head -c 800 "$TEST_DIR/out.txt")"
fi

# ─── 41. Specs keep their changelog ──────────────────────────────────────────
print_test "check-task-docs: a spec may declare a version, a changelog and a status"
check_fixtures
put apps/eco-admin/REQUIREMENTS.md << 'EOF'
**Document version:** 0.4.49 · 2026-11-11

## Changelog

| Version | Status |
| --- | --- |
| 0.4.49 | ✅ |
EOF
run_check
if [ "$EXIT" = 0 ]; then
  test_pass
else
  test_fail "exit $EXIT; $(head -c 400 "$TEST_DIR/out.txt")"
fi

# ─── 42. Usage errors ────────────────────────────────────────────────────────
print_test "check-task-docs: unknown options and an unreadable config exit 2"
check_fixtures
CODES=""
run_check --bogus; CODES="$CODES$EXIT"
EXIT=0
node "$CHECK_DOCS" --root "$TEST_DIR" --config "$TEST_DIR/nowhere.json" > /dev/null 2>&1 || EXIT=$?
CODES="$CODES$EXIT"
if [ "$CODES" = 22 ]; then
  test_pass
else
  test_fail "exit codes $CODES"
fi

###############################################################################
# The task-docs guard of .husky/pre-commit
###############################################################################

print_header "pre-commit: task docs apart from code"

# `git commit` runs the whole hook in a throwaway repository, with a gitleaks that stops it.
# The hook calls gitleaks right after the guard, so nothing later (lint-staged, the
# PocketBase export) runs. TASK_DOCS_HOOK=<path> tries another copy of the hook.
GUARD_HOOK="${TASK_DOCS_HOOK:-$REPO_ROOT/.husky/pre-commit}"
GUARD_REPO="$TEST_DIR/guard"
put bin/gitleaks <<'EOF'
#!/bin/sh
echo "the guard let it through"
exit 1
EOF
chmod +x "$TEST_DIR/bin/gitleaks"
unset ALLOW_TASK_DOC_MIX

guard_git() {
  GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_NOSYSTEM=1 PATH="$TEST_DIR/bin:$PATH" \
    git -C "$GUARD_REPO" -c user.name=test -c user.email=test@example.com "$@"
}

stage_doc_and_code() {
  put guard/TASKS.md <<< "spec"
  put guard/main.ts <<< "code"
  guard_git add TASKS.md main.ts
}

# A feature branch, and a develop one commit ahead of it with a task doc and code. The
# hook goes in last, so only the commit under test runs it.
guard_repo() {
  rm -rf "$GUARD_REPO"
  mkdir -p "$GUARD_REPO"
  guard_git init -q -b feature
  guard_git commit -q --allow-empty -m "base"
  guard_git checkout -q -b develop
  stage_doc_and_code
  guard_git commit -q -m "docs and code"
  guard_git checkout -q feature
  put guard/.git/hooks/pre-commit < "$GUARD_HOOK"
  chmod +x "$GUARD_REPO/.git/hooks/pre-commit"
}

# Commits what is staged; passes when the guard did what $1 says: "passes" or "refuses".
expect_guard() {
  guard_git commit -m "try" > "$TEST_DIR/out.txt" 2>&1 || true
  VERDICT=""
  if has "the guard let it through"; then VERDICT="passes"; fi
  if has "task docs are staged together with non-doc files"; then VERDICT="${VERDICT}refuses"; fi
  if [ "$VERDICT" = "$1" ]; then
    test_pass
  else
    test_fail "the guard '$VERDICT', want '$1': $(cat "$TEST_DIR/out.txt")"
  fi
}

# ─── 43. A normal commit ─────────────────────────────────────────────────────────
print_test "Guard: a commit with a task doc and code is refused"
guard_repo
stage_doc_and_code
expect_guard refuses

# ─── 44. The bypass ──────────────────────────────────────────────────────────────
print_test "Guard: ALLOW_TASK_DOC_MIX=1 lets the same commit through"
guard_repo
stage_doc_and_code
ALLOW_TASK_DOC_MIX=1 expect_guard passes

# ─── 45. A merge (META-67) ───────────────────────────────────────────────────────
# --no-commit stands for a merge with a conflict: a clean one runs no pre-commit.
print_test "Guard: a merge that brings a task doc and code passes"
guard_repo
guard_git merge -q --no-ff --no-commit develop > /dev/null 2>&1
expect_guard passes

print_test "Guard: a merge passes next to a REVERT_HEAD left behind"
guard_repo
guard_git update-ref REVERT_HEAD HEAD
guard_git merge -q --no-ff --no-commit develop > /dev/null 2>&1
expect_guard passes

# ─── 46. A squash merge ──────────────────────────────────────────────────────────
print_test "Guard: a squash merge, one commit with both, is refused"
guard_repo
guard_git merge -q --squash develop > /dev/null 2>&1
expect_guard refuses

# ─── 47. Another operation in progress ───────────────────────────────────────────
print_test "Guard: a commit during a revert is refused"
guard_repo
guard_git update-ref REVERT_HEAD HEAD
stage_doc_and_code
expect_guard refuses

###############################################################################
# Summary
###############################################################################

print_header "Test Summary"
echo -e "Total tests: $TESTS_RUN"
echo -e "${GREEN}Passed: $TESTS_PASSED${NC}"
echo -e "${RED}Failed: $TESTS_FAILED${NC}"
echo ""

if [ $TESTS_FAILED -eq 0 ]; then
  echo -e "${GREEN}All tests passed! ✓${NC}"
  exit 0
else
  echo -e "${RED}Some tests failed! ✗${NC}"
  exit 1
fi
