#!/usr/bin/env node
/**
 * META-11 — lint gate for the eco task docs. `yarn tasks:check` runs it
 * together with `sync-eco-store-tasks.cjs --offline`, which reports the tasks
 * without a ClickUp ticket.
 *
 * Read-only. The docs come from tools/scripts/task-homes.json: each home's
 * tasks doc, if it has one, and its specs. Errors:
 *   - table rules MD055, MD056 and MD058 (an unescaped `|` changes the
 *     column count, so MD056 catches it). The repo-wide markdownlint config
 *     ignores these docs, so the library runs here with only these rules;
 *   - blank-row: a blank line between two rows of one table, which splits it
 *     and turns the rest into a paragraph no table rule looks at;
 *   - state (TASKS docs only): workflow state lives only in ClickUp (META-06),
 *     so no status mark opens a table cell, a heading, a bullet or a bold
 *     text, no table has a status or priority column, and no "Current focus" or
 *     "Changelog" section or "Document version" line exists.
 * A configured doc that does not exist is a notice, not an error.
 *
 * Usage:
 *   node tools/scripts/check-task-docs.cjs
 *   node tools/scripts/check-task-docs.cjs --root <dir> --config <file>
 *
 * Exit codes: 0 clean; 1 one or more errors; 2 usage or IO error.
 */

const fs = require('fs');
const path = require('path');
const { listDocs, loadConfig, splitRow } = require('./sync-eco-store-tasks.cjs');

const REPO_ROOT = path.resolve(__dirname, '..', '..');
const DEFAULT_CONFIG_PATH = path.join(__dirname, 'task-homes.json');
const TABLE_RULES = { default: false, MD055: true, MD056: true, MD058: true };
const STATE_MARK_RE = /^(?:[✅❌🔄📋🧪⛔⏸❓🚧]\uFE0F?)/u;
const STATE_SECTION_RE = /^#{1,6}\s+[^A-Za-z]*(current focus|changelog|status legend)\b/i;
const STATE_COLUMN_RE = /^(status|priority)$/i;
const VERSION_RE = /^\**Document version:/i;
const ROW_RE = /^\s*\|/;
const SEPARATOR_RE = /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/;
const FENCE_RE = /^\s*(```|~~~)/;

class UsageError extends Error {}

function parseArgs(argv) {
  const args = { root: REPO_ROOT, config: DEFAULT_CONFIG_PATH };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const value = () => {
      const next = argv[++i];
      if (next === undefined || next.startsWith('--')) throw new UsageError(`${arg} needs a value`);

      return next;
    };
    if (arg === '--help' || arg === '-h') args.help = true;
    else if (arg === '--root') args.root = path.resolve(value());
    else if (arg === '--config') args.config = path.resolve(value());
    else throw new UsageError(`unknown argument ${arg}`);
  }

  return args;
}

function printHelp() {
  console.log(`Usage: node tools/scripts/check-task-docs.cjs [options]

  --root <dir>     Repository root (default: this repo).
  --config <file>  task-homes.json to use.

Checks every doc in task-homes.json: table rules MD055/MD056/MD058 and blank
lines between table rows; in the TASKS docs, no workflow state.
Exit codes: 0 clean; 1 errors; 2 usage or IO error.`);
}

/**
 * Finds table rows separated by a blank line. A row after the blank that is
 * the header of a new table (the next line is a separator) is not flagged;
 * neither is anything inside a code fence.
 * @param {string[]} lines The doc's lines.
 * @returns {{line: number, detail: string}[]} One entry per split, 1-based line of the row after the blank.
 */
function findBlankRows(lines) {
  const found = [];
  let inFence = false;
  for (let i = 0; i < lines.length; i++) {
    if (FENCE_RE.test(lines[i])) {
      inFence = !inFence;
      continue;
    }
    if (inFence || !ROW_RE.test(lines[i])) continue;
    let previous = i - 1;
    while (previous >= 0 && lines[previous].trim() === '') previous--;
    const hasBlank = previous < i - 1;
    const isAfterRow = previous >= 0 && ROW_RE.test(lines[previous]);
    const isNewTable = SEPARATOR_RE.test(lines[i + 1] ?? '');
    if (hasBlank && isAfterRow && !isNewTable) {
      const blanks = previous + 2 === i ? `line ${i}` : `lines ${previous + 2}-${i}`;
      found.push({ line: i + 1, detail: `blank ${blanks} split a table; delete them` });
    }
  }

  return found;
}

/**
 * Finds workflow state in a TASKS doc. Anything inside a code fence is skipped.
 * @param {string[]} lines The doc's lines.
 * @returns {{line: number, detail: string}[]} One entry per line with state.
 */
function findState(lines) {
  const found = [];
  let inFence = false;
  lines.forEach((raw, index) => {
    if (FENCE_RE.test(raw)) {
      inFence = !inFence;

      return;
    }
    if (inFence) return;
    const text = raw.trim();
    const isRow = ROW_RE.test(raw);
    const pieces = isRow ? splitRow(text) : [text.replace(/^(#{1,6}|[-*+]|\d+\.|>)\s+/, '')];
    const isHeader = isRow && SEPARATOR_RE.test(lines[index + 1] ?? '');
    const mark = pieces
      .map(piece => piece.replace(/^[*_~`[(\s]+/, '').match(STATE_MARK_RE)?.[0])
      .find(Boolean);
    let detail = null;
    if (mark) detail = `status mark ${mark}`;
    else if (STATE_SECTION_RE.test(text)) detail = `section "${text.replace(/^#+\s*/, '')}"`;
    else if (VERSION_RE.test(text)) detail = 'document version';
    else if (isHeader && pieces.some(cell => STATE_COLUMN_RE.test(cell)))
      detail = 'status or priority column';
    if (detail) found.push({ line: index + 1, detail: `${detail}; state lives only in ClickUp` });
  });

  return found;
}

async function lintTables(root, docs) {
  const { lint } = await import('markdownlint/promise');
  const files = docs.map(doc => path.join(root, doc.rel));
  const results = await lint({ files, config: TABLE_RULES });
  const errors = [];
  for (const doc of docs) {
    for (const issue of results[path.join(root, doc.rel)] ?? []) {
      const rule = issue.ruleNames.slice(0, 2).join('/');
      const detail = [issue.ruleDescription, issue.errorDetail].filter(Boolean).join(': ');
      errors.push({ rel: doc.rel, line: issue.lineNumber, rule, detail });
    }
  }

  return errors;
}

/**
 * Runs every check over the configured docs.
 * @param {object} args {root, config}.
 * @returns {Promise<{errors: object[], missing: string[]}>} Errors sorted by file and line, and the docs not found.
 */
async function run(args) {
  let config;
  try {
    config = loadConfig(args.config);
  } catch (err) {
    throw new UsageError(`config ${args.config}: ${err.message}`);
  }
  const docs = [];
  const missing = [];
  for (const doc of listDocs(config)) {
    const file = path.join(args.root, doc.rel);
    if (!fs.existsSync(file)) {
      missing.push(doc.rel);
      continue;
    }
    docs.push({ ...doc, lines: fs.readFileSync(file, 'utf8').split(/\r?\n/) });
  }
  const errors = [
    ...(await lintTables(args.root, docs)),
    ...docs.flatMap(doc =>
      findBlankRows(doc.lines).map(found => ({ rel: doc.rel, rule: 'blank-row', ...found }))
    ),
    ...docs
      .filter(doc => doc.role === 'tasks')
      .flatMap(doc =>
        findState(doc.lines).map(found => ({ rel: doc.rel, rule: 'state', ...found }))
      ),
  ].sort((a, b) => a.rel.localeCompare(b.rel) || a.line - b.line);

  return { errors, missing, checked: docs.length };
}

async function main() {
  try {
    const args = parseArgs(process.argv.slice(2));
    if (args.help) {
      printHelp();

      return 0;
    }
    const { errors, missing, checked } = await run(args);
    missing.forEach(rel => console.log(`· ${rel}: not found, skipped`));
    errors.forEach(err => console.log(`${err.rel}:${err.line}  ${err.rule}  ${err.detail}`));
    if (errors.length) {
      console.log(`✗ ${errors.length} error(s) in the task docs`);

      return 1;
    }
    console.log(`✓ ${checked} task doc(s) clean`);

    return 0;
  } catch (err) {
    console.error(`✗ ${err.message}`);
    if (err instanceof UsageError) console.error('  Run with --help for usage.');

    return 2;
  }
}

if (require.main === module) main().then(code => (process.exitCode = code));

module.exports = { run, parseArgs, findBlankRows, findState };
