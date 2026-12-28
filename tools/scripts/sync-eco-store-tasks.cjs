#!/usr/bin/env node
/**
 * META-05 / META-06 / META-07 / META-89 — checks that every task the repo
 * names has its ClickUp ticket, or says that it waits for one.
 *
 * A task is written first in its TASKS doc, and its ticket is created from that
 * entry; until then `pending-ticket` stands in place of the ClickUp ID. Status,
 * priority, order and blocks live only in ClickUp. A task home
 * (tools/scripts/task-homes.json) pairs one ClickUp list with the docs that
 * specify its tasks: a TASKS doc and, optionally, specs. Read-only.
 *
 * Without ClickUp (--offline) it fails on:
 *   - no-ticket: a task row, heading or bullet, or a row of a table with a
 *     ClickUp column, without a ClickUp ID; and a requirement row of a spec
 *     that neither carries one nor is named in the key cell of a row that does,
 *     unless it is a resolved decision or a WON'T;
 *   - stale-pending: `pending-ticket` left on a task that has its ticket;
 *   - cross-home-duplicate: one task ID or ticket defined in two TASKS docs;
 *   - unrecognized-family: an ID-shaped key outside idFamilies.
 * It lists (without failing) the tasks marked `pending-ticket`.
 * With ClickUp it also fails on unknown-ticket, a cited ticket in none of the
 * lists, and lists (without failing) the open tickets no doc names.
 *
 * Usage:
 *   node tools/scripts/sync-eco-store-tasks.cjs --offline
 *   node tools/scripts/sync-eco-store-tasks.cjs --clickup-fixture tickets.json --json
 *   CLICKUP_API_TOKEN=pk_... node tools/scripts/sync-eco-store-tasks.cjs --ref origin/develop
 */

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const REPO_ROOT = path.resolve(__dirname, '..', '..');
const DEFAULT_CONFIG_PATH = path.join(__dirname, 'task-homes.json');
const CLICKUP_API_BASE = 'https://api.clickup.com/api/v2';

// ClickUp IDs only count inside backticks: legacy `86c…` (9 chars) and newer
// `123…` (11 chars). Pinned lengths keep short git SHAs out.
const CU_ID_RE = /`(86(?=[a-z0-9]*[a-z])[a-z0-9]{7}|123(?=[a-z0-9]*[a-z])[a-z0-9]{8})`/g;

// Stands where the ClickUp ID goes while a task has no ticket yet (META-89).
const PENDING_TICKET = '`pending-ticket`';

// What may sit between the IDs of one leading run (key cells, headings, bold
// bullets) and of a ticket name.
const RUN_GAP_RE = /^[\s/+·,&]*$/;
const NAME_GAP_RE = /^[\s/+·,&:[\]|-]*$/;

// ID-shaped first token of a key-cell segment, any family (for the
// unrecognized-family warning).
const GENERIC_ID_RE = /^[\s/+·,&]*([A-Z][A-Z0-9]*)-\d{2,3}[a-z]?\b/;

// Sections that never hold task rows (legends, schema notes, changelogs…).
const SKIP_SECTION_RE =
  /^(how to use|priority|module prefixes|id families|schema changes|changelog)/i;

// What defines an ID but is no work, so it needs no ticket: the rows of a
// spec's resolved decisions, and a requirement the spec rules out.
const RECORD_SECTION_RE = /^resolved decisions/i;
const RULED_OUT_RE = /^\**won['’]t\b/i;

class UsageError extends Error {}

let defaultGrammarCache = null;

function parseArgs(argv) {
  const args = {
    ref: null,
    offline: false,
    fixture: null,
    json: false,
    root: REPO_ROOT,
    config: DEFAULT_CONFIG_PATH,
    verbose: false,
    help: false,
  };
  const valued = {
    '--ref': 'ref',
    '--clickup-fixture': 'fixture',
    '--root': 'root',
    '--config': 'config',
  };
  const flags = {
    '--offline': 'offline',
    '--json': 'json',
    '--verbose': 'verbose',
    '-v': 'verbose',
    '--help': 'help',
    '-h': 'help',
  };
  for (let i = 0; i < argv.length; i++) {
    const [flag, inline] = argv[i].split(/=(.*)/s, 2);
    if (flags[flag] && inline === undefined) {
      args[flags[flag]] = true;
      continue;
    }
    if (!valued[flag]) throw new UsageError(`unknown argument: ${argv[i]}`);
    const value = inline ?? argv[++i];
    if (value === undefined || value === '' || value.startsWith('--')) {
      throw new UsageError(`${flag} needs a value`);
    }
    args[valued[flag]] = value;
  }
  if (args.offline && args.fixture) {
    throw new UsageError('--offline and --clickup-fixture are exclusive');
  }
  return args;
}

function printHelp() {
  console.log(`sync-eco-store-tasks — every task the repo names has its ClickUp ticket, or \`pending-ticket\` in its place (read-only)

Options:
  --ref <git-ref>           Read the docs at a git ref (e.g. origin/develop); missing docs are tolerated
  --offline                 Skip ClickUp; check the docs only (no token needed)
  --clickup-fixture <json>  Use {"<listId>": [tickets]} from a file instead of the API (no token needed)
  --json                    Print the report as JSON
  --root <dir>              Repository root (default: this repo)
  --config <path>           Task-homes config (default tools/scripts/task-homes.json)
  --verbose, -v             Progress on stderr
  --help, -h                This help

Env:
  CLICKUP_API_TOKEN         Personal token (pk_...), required unless --offline or --clickup-fixture

Exit codes: 0 clean · 1 problems · 2 usage, config, token or doc error · 3 ClickUp fetch failed · 99 unexpected`);
}

/**
 * Reads and validates the task-homes config.
 * @param {string} [configPath] Path to task-homes.json.
 * @returns {{homes: object[], idFamilies: string[], excludedFamilies: string[]}} Config.
 */
function loadConfig(configPath = DEFAULT_CONFIG_PATH) {
  const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  if (!Array.isArray(config.homes) || !config.homes.length) throw new Error('homes[] missing');
  if (!Array.isArray(config.idFamilies) || !config.idFamilies.length) {
    throw new Error('idFamilies[] missing');
  }
  for (const home of config.homes) {
    if (!home.key || !home.name) throw new Error('each home needs key, name');
    home.tasks = home.tasks ?? null;
    home.specs = home.specs ?? [];
    home.listId = home.listId ?? null;
  }
  config.excludedFamilies = config.excludedFamilies ?? [];
  return config;
}

function escapeRe(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Builds the task-ID grammar for a family allowlist: family, dash, two or
 * three digits, optional sub-letter (PRV-02b) and optional part (PRV-05b-A).
 * @param {string[]} families Allowed ID families (BOT, MKT-research, B…).
 * @returns {{families: Set<string>, alt: string, idSource: string}} Grammar.
 */
function buildGrammar(families) {
  const alt = [...families]
    .sort((a, b) => b.length - a.length)
    .map(escapeRe)
    .join('|');
  const idSource = `(?<![A-Za-z0-9_-])(${alt})-(\\d{2,3})([a-z]?)((?:-[A-Z](?![A-Za-z0-9_]))?)(?![A-Za-z0-9_])`;

  return { families: new Set(families), alt, idSource };
}

function defaultGrammar() {
  if (!defaultGrammarCache) defaultGrammarCache = buildGrammar(loadConfig().idFamilies);

  return defaultGrammarCache;
}

// Slash lists (B-02/03, BOT-06a/b/c, PRV-05b-A/B) and ranges (SRC-01..09,
// B-20…B-30) that follow an ID. Returns the end of the whole token.
function expandTail(text, start, grammar, parts, ids) {
  const { family, num, letter, suffix } = parts;
  const slashNum = /\/(\d{2,3})([a-z]?)(?![A-Za-z0-9_])/y;
  const slashLetter = /\/([a-z])(?![A-Za-z0-9_])/y;
  const slashPart = /\/([A-Z])(?![A-Za-z0-9_])/y;
  let pos = start;
  for (;;) {
    const re = suffix ? slashPart : letter ? slashLetter : slashNum;
    re.lastIndex = pos;
    let m = re.exec(text);
    if (!m && letter && !suffix) {
      slashNum.lastIndex = pos;
      m = slashNum.exec(text);
      if (m) {
        ids.push(`${family}-${m[1]}${m[2]}`);
        pos = slashNum.lastIndex;
        continue;
      }
    }
    if (!m) break;
    if (suffix) ids.push(`${family}-${num}${letter}-${m[1]}`);
    else if (letter) ids.push(`${family}-${num}${m[1]}`);
    else ids.push(`${family}-${m[1]}${m[2]}`);
    pos = re.lastIndex;
  }
  if (ids.length === 1 && !letter && !suffix) {
    const range = new RegExp(`(?:\\.\\.|…)(?:(${grammar.alt})-)?(\\d{2,3})(?![A-Za-z0-9_])`, 'y');
    range.lastIndex = pos;
    const m = range.exec(text);
    const from = Number(num);
    const to = m ? Number(m[2]) : NaN;
    if (m && (!m[1] || m[1] === family) && to > from && to - from < 100) {
      for (let n = from + 1; n <= to; n++)
        ids.push(`${family}-${String(n).padStart(num.length, '0')}`);
      pos = range.lastIndex;
    }
  }

  return pos;
}

/**
 * Finds task-ID tokens in text, expanding slash lists and ranges.
 * @param {string} text Text to scan.
 * @param {object} [grammar] Grammar from buildGrammar.
 * @returns {{ids: string[], start: number, end: number}[]} Tokens in order.
 */
function scanIds(text, grammar = defaultGrammar()) {
  const re = new RegExp(grammar.idSource, 'g');
  const tokens = [];
  let m;
  while ((m = re.exec(text))) {
    const [, family, num, letter, suffix] = m;
    const ids = [`${family}-${num}${letter}${suffix}`];
    const end = expandTail(
      text,
      m.index + m[0].length,
      grammar,
      { family, num, letter, suffix },
      ids
    );
    re.lastIndex = end;
    tokens.push({ ids, start: m.index, end });
  }

  return tokens;
}

/**
 * Task IDs that open the text: tokens joined only by separators. The first
 * word that is not one ends the run.
 * @param {string} text Key cell segment, heading, bold text or ticket name.
 * @param {object} [grammar] Grammar from buildGrammar.
 * @param {RegExp} [gapRe] Allowed text between tokens.
 * @returns {string[]} Leading task IDs.
 */
function leadingRun(text, grammar = defaultGrammar(), gapRe = RUN_GAP_RE) {
  const ids = [];
  let pos = 0;
  for (const token of scanIds(text, grammar)) {
    if (!gapRe.test(text.slice(pos, token.start))) break;
    ids.push(...token.ids);
    pos = token.end;
  }

  return ids;
}

function unique(values) {
  return [...new Set(values)];
}

/**
 * Every task ID in text (PRD ID or admin/shared family), expansions included.
 * @param {string} text Text to scan.
 * @param {object} [grammar] Grammar from buildGrammar.
 * @returns {string[]} Unique IDs in order of appearance.
 */
function extractPrdIds(text, grammar = defaultGrammar()) {
  return unique(scanIds(text, grammar).flatMap(token => token.ids));
}

function extractCuIds(text) {
  return unique([...(text ?? '').matchAll(CU_ID_RE)].map(m => m[1]));
}

function stripEmoji(text) {
  return text.replace(/[⌀-➿\u{1F000}-\u{1FFFF}️]/gu, '');
}

// Splits a table row on unescaped pipes; the outer pipes are optional.
function splitRow(line) {
  let body = line.trim().replace(/\\\|/g, '\u0000');
  if (body.startsWith('|')) body = body.slice(1);
  if (body.endsWith('|')) body = body.slice(0, -1);

  return body.split('|').map(cell => cell.replace(/\u0000/g, '|').trim());
}

function normalizeHeader(cell) {
  return cell.replace(/[*_`]/g, '').trim().toLowerCase();
}

function tableColumns(header) {
  let key = header.findIndex(cell => cell === 'id' || cell === 'prd id');
  if (key < 0) key = header.indexOf('task');
  if (key < 0) key = header.indexOf('module');

  return {
    key,
    label: header.indexOf('#'),
    cu: header.findIndex(cell => /^(clickup|cu)( id)?$/.test(cell)),
    moscow: header.indexOf('moscow'),
  };
}

// Key cells list several tasks as "A + B" or "A · B"; parentheses and code
// spans never split.
function splitSegments(cell) {
  const segments = [];
  let current = '';
  let depth = 0;
  let inCode = false;
  for (let i = 0; i < cell.length; i++) {
    const ch = cell[i];
    if (ch === '`') inCode = !inCode;
    else if (!inCode && ch === '(') depth += 1;
    else if (!inCode && ch === ')') depth = Math.max(0, depth - 1);
    if (!inCode && depth === 0 && (cell.startsWith(' + ', i) || cell.startsWith(' · ', i))) {
      segments.push(current);
      current = '';
      i += 2;
      continue;
    }
    current += ch;
  }
  segments.push(current);

  return segments;
}

function cleanKey(segment) {
  return segment.replace(/\*\*/g, '').replace(/`/g, '').trim();
}

/**
 * Parses one doc into task occurrences, ClickUp mentions and
 * unrecognized-family warnings.
 * @param {string} text Markdown source.
 * @param {object} [opts] {grammar, home, doc, excludedFamilies}.
 * @returns {{occurrences: object[], mentions: object[], warnings: object[]}} Parse result.
 */
function parseTasksText(text, opts = {}) {
  const grammar = opts.grammar ?? defaultGrammar();
  const home = opts.home ?? 'eco-store';
  const doc = opts.doc ?? 'TASKS.md';
  const knownFamilies = new Set([...grammar.families, ...(opts.excludedFamilies ?? [])]);
  const pairRe = new RegExp(`${grammar.idSource}\\s+${CU_ID_RE.source}`, 'g');
  const out = { occurrences: [], mentions: [], warnings: [] };
  const headings = [];
  let table = null;
  let inFence = false;

  const skipped = () => Boolean(headings.at(-1)?.skip);
  const mention = (cuIds, line) => cuIds.forEach(cu => out.mentions.push({ home, doc, line, cu }));
  // `ticketText`: where the ticket of the entry is written, its ID or the pending mark.
  // `covers`: every ID the key text names, beyond the leading run in `taskIds`.
  const add = (line, shape, taskIds, ticketText, label, covers = taskIds, isRuledOut = false) =>
    out.occurrences.push({
      home,
      doc,
      line,
      shape,
      taskIds: unique(taskIds),
      cuIds: extractCuIds(ticketText),
      isPending: ticketText.includes(PENDING_TICKET),
      covers: unique(covers),
      record: isRuledOut || Boolean(headings.at(-1)?.record),
      label,
    });

  text.split(/\r?\n/).forEach((raw, index) => {
    const line = index + 1;
    if (/^\s*(```|~~~)/.test(raw)) {
      inFence = !inFence;
      table = null;

      return;
    }
    if (inFence) return;
    const trimmed = raw.trim();
    const isTableLine = trimmed.startsWith('|');
    if (!isTableLine) table = null;
    const cuIds = extractCuIds(raw);

    const heading = trimmed.match(/^(#{1,6})\s+(.*?)\s*#*$/);
    if (heading) {
      const level = heading[1].length;
      while (headings.length && headings.at(-1).level >= level) headings.pop();
      const parent = headings.at(-1);
      const clean = stripEmoji(heading[2])
        .replace(/[*_`]/g, '')
        .replace(/^[\s§\d.]+/, '')
        .trim();
      headings.push({
        level,
        skip: Boolean(parent?.skip) || SKIP_SECTION_RE.test(clean),
        record: Boolean(parent?.record) || RECORD_SECTION_RE.test(clean),
      });
      const taskIds =
        !skipped() && level >= 2 && level <= 4
          ? leadingRun(heading[2].replace(/[*`]/g, ''), grammar)
          : [];
      if (taskIds.length) add(line, 'heading', taskIds, raw, clean.slice(0, 60));
      else mention(cuIds, line);

      return;
    }

    if (isTableLine && !table) {
      const header = splitRow(trimmed).map(normalizeHeader);
      table = { header, cols: tableColumns(header) };

      return;
    }

    if (skipped() || /^\s*>/.test(raw)) {
      mention(cuIds, line);

      return;
    }

    if (isTableLine) {
      const cells = splitRow(trimmed);
      if (cells.every(cell => /^:?-+:?$/.test(cell))) return;
      const { cols } = table;
      if (cols.key < 0) {
        mention(cuIds, line);

        return;
      }
      const keyCell = cells[cols.key] ?? '';
      const segments = splitSegments(keyCell).map(cleanKey);
      const taskIds = segments.flatMap(segment => leadingRun(segment, grammar));
      for (const segment of segments) {
        const family = segment.match(GENERIC_ID_RE)?.[1];
        if (family && !knownFamilies.has(family)) {
          out.warnings.push({ home, doc, line, family, text: segment.slice(0, 40) });
        }
      }
      if (!taskIds.length && cols.cu < 0) {
        mention(cuIds, line);

        return;
      }
      const ticketText = cols.cu >= 0 ? (cells[cols.cu] ?? '') : raw;
      const rowCu = extractCuIds(ticketText);
      mention(
        cuIds.filter(cu => !rowCu.includes(cu)),
        line
      );
      const label =
        (cells[cols.label] ?? '').replace(/\*/g, '').trim() ||
        segments
          .join(' + ')
          .split(/ — | \(/)[0]
          .slice(0, 60);
      const isRuledOut = RULED_OUT_RE.test(cells[cols.moscow] ?? '');
      add(line, 'table', taskIds, ticketText, label, extractPrdIds(keyCell, grammar), isRuledOut);

      return;
    }

    const bullet = raw.match(/^\s*[-*]\s+\*\*([^*]+)\*\*/);
    const bulletIds = bullet ? leadingRun(bullet[1].replace(/`/g, ''), grammar) : [];
    if (bulletIds.length) {
      add(line, 'bullet', bulletIds, raw, bullet[1].trim().slice(0, 60));

      return;
    }

    // "BOT-01 `86c…`, BOT-02 `86c…`": two or more ID + ticket pairs.
    const pairs = [...raw.matchAll(pairRe)];
    if (pairs.length >= 2) {
      for (const m of pairs) add(line, 'pair', [`${m[1]}-${m[2]}${m[3]}${m[4]}`], m[0], m[0]);

      return;
    }

    mention(cuIds, line);
  });

  return out;
}

async function fetchClickUpTasks(listId, token) {
  if (typeof fetch !== 'function') {
    throw new Error('Global fetch missing — requires Node 18+. Current: ' + process.version);
  }
  const tasks = [];
  let page = 0;
  while (true) {
    const url = `${CLICKUP_API_BASE}/list/${listId}/task?include_closed=true&subtasks=true&page=${page}`;
    const res = await fetch(url, {
      headers: { Authorization: token, 'Content-Type': 'application/json' },
    });
    if (!res.ok) {
      const body = await res.text();
      throw new Error(
        `ClickUp ${res.status} ${res.statusText} on list ${listId}: ${body.slice(0, 200)}`
      );
    }
    const data = await res.json();
    if (!Array.isArray(data.tasks)) throw new Error('ClickUp response missing tasks[]');
    tasks.push(...data.tasks);
    if (data.last_page || data.tasks.length === 0) break;
    page += 1;
    if (page > 100) throw new Error('Pagination runaway > 100 pages — aborting');
  }
  return tasks;
}

/**
 * Whether a ClickUp status is open, by its type, so renamed statuses keep
 * working.
 * @param {{type?: string}} status ClickUp status object.
 * @returns {boolean} True unless the type is closed or done.
 */
function isOpenStatus(status) {
  return status?.type !== 'closed' && status?.type !== 'done';
}

/**
 * Reads a repo-relative doc from the working tree or from a git ref.
 * @param {string} root Repository root.
 * @param {string|null} ref Git ref, or null for the working tree.
 * @param {string} rel Repo-relative path.
 * @returns {string|null} Text, or null when the doc does not exist there.
 */
function readDoc(root, ref, rel) {
  if (ref) {
    try {
      return execFileSync('git', ['-C', root, 'show', `${ref}:${rel}`], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
        maxBuffer: 64 * 1024 * 1024,
      });
    } catch {
      return null;
    }
  }
  const file = path.join(root, rel);

  return fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
}

function idsOf(occurrence) {
  return occurrence.taskIds.join(', ') || occurrence.label;
}

// IDs and tickets defined in the TASKS docs of two homes.
function crossHomeDuplicates(tasks) {
  const seen = new Map();
  for (const occurrence of tasks) {
    for (const id of occurrence.taskIds) {
      const where = seen.get(id) ?? new Map();
      if (!where.has(occurrence.home))
        where.set(occurrence.home, `${occurrence.doc}:${occurrence.line}`);
      seen.set(id, where);
    }
  }

  return [...seen]
    .filter(([, where]) => where.size > 1)
    .map(([id, where]) => ({
      type: 'cross-home-duplicate',
      ids: id,
      detail: [...where.values()].join(', '),
    }));
}

/**
 * Builds the report.
 * @param {object} input {docs, tickets, grammar}; docs is a list of parsed docs
 * ({rel, role, occurrences, mentions, warnings}); tickets maps listId → ClickUp
 * tasks, or is null when offline.
 * @returns {{problems: object[], pending: object[], openWithoutDoc: object[], counts: object}} Report body.
 */
function summarize({ docs, tickets, grammar }) {
  const all = docs.flatMap(doc => doc.occurrences.map(occ => ({ ...occ, role: doc.role })));
  const tasks = all.filter(occ => occ.role === 'tasks');
  const coveredBy = occurrences =>
    new Set(occurrences.flatMap(occ => [...occ.taskIds, ...occ.covers]));
  const ticketed = coveredBy(all.filter(occ => occ.cuIds.length));
  const waiting = coveredBy(all.filter(occ => occ.isPending));
  const problems = [];
  const pending = new Map();

  for (const doc of docs) {
    for (const warning of doc.warnings) {
      problems.push({
        type: 'unrecognized-family',
        ids: warning.text,
        detail: `${warning.family} is not in idFamilies (${warning.doc}:${warning.line})`,
      });
    }
  }
  problems.push(...crossHomeDuplicates(tasks));

  for (const occ of all.filter(({ isPending }) => isPending)) {
    const ids = idsOf(occ);
    const detail = `${occ.doc}:${occ.line}`;
    if (occ.cuIds.length || occ.taskIds.some(id => ticketed.has(id))) {
      problems.push({ type: 'stale-pending', ids, detail });
    } else if (!pending.has(ids)) pending.set(ids, { ids, detail });
  }

  for (const occ of all) {
    if (occ.cuIds.length || occ.record || occ.isPending) continue;
    const missing = occ.taskIds.filter(id => !ticketed.has(id) && !waiting.has(id));
    if (occ.taskIds.length ? !missing.length : occ.role === 'spec') continue;
    problems.push({
      type: 'no-ticket',
      ids: missing.join(', ') || occ.label,
      detail: `${occ.doc}:${occ.line}`,
    });
  }

  const cited = new Map();
  for (const doc of docs) {
    for (const occ of doc.occurrences) {
      for (const cu of occ.cuIds) if (!cited.has(cu)) cited.set(cu, { ...occ, ids: idsOf(occ) });
    }
  }
  const counts = { occurrences: all.length, cited: cited.size, tickets: null, open: null };
  const openWithoutDoc = [];
  if (tickets) {
    const list = Object.values(tickets).flat();
    const known = new Set(list.map(ticket => ticket.id));
    for (const [cu, occ] of cited) {
      if (known.has(cu)) continue;
      problems.push({
        type: 'unknown-ticket',
        ids: occ.ids,
        detail: `${cu} is in none of the lists (${occ.doc}:${occ.line})`,
      });
    }
    const named = new Set([...cited.keys(), ...docs.flatMap(doc => doc.mentions.map(m => m.cu))]);
    const open = list.filter(ticket => isOpenStatus(ticket.status));
    for (const ticket of open) {
      const ids = leadingRun(ticket.name ?? '', grammar, NAME_GAP_RE);
      if (named.has(ticket.id) || ids.some(id => ticketed.has(id))) continue;
      openWithoutDoc.push({ id: ticket.id, name: ticket.name, status: ticket.status?.status });
    }
    counts.tickets = list.length;
    counts.open = open.length;
  }

  return { problems, pending: [...pending.values()], openWithoutDoc, counts };
}

/**
 * Renders the report as text.
 * @param {object} report Report from main (config, source, clickup + summarize).
 * @returns {string} Text report.
 */
function formatReport(report) {
  const { counts } = report;
  const out = [
    `Source: ${report.source} · ClickUp: ${report.clickup}`,
    `${counts.occurrences} task entries in the docs, ${counts.cited} tickets cited` +
      (counts.tickets === null
        ? ''
        : ` · ${counts.tickets} tickets in the lists, ${counts.open} open`),
  ];
  report.missing.forEach(rel => out.push(`· ${rel}: not found, skipped`));
  report.problems.forEach(problem =>
    out.push(`✗ [${problem.type}] ${problem.ids}  ${problem.detail}`)
  );
  if (report.pending.length) {
    out.push(`· ${report.pending.length} task(s) wait for their ClickUp ticket:`);
    report.pending.forEach(task => out.push(`    ${task.ids}  ${task.detail}`));
  }
  if (report.openWithoutDoc.length) {
    out.push(`· ${report.openWithoutDoc.length} open ticket(s) no doc names:`);
    report.openWithoutDoc.forEach(ticket =>
      out.push(`    ${ticket.id}  [${ticket.status ?? '?'}]  ${ticket.name}`)
    );
  }
  out.push(
    report.problems.length
      ? `✗ ${report.problems.length} problem(s)`
      : `✓ every ${report.pending.length ? 'other ' : ''}task the docs name has its ticket`
  );

  return out.join('\n');
}

// The docs of every home, TASKS doc first; each doc once.
function listDocs(config) {
  const seen = new Set();
  const docs = [];
  for (const home of config.homes) {
    const entries = [[home.tasks, 'tasks'], ...home.specs.map(rel => [rel, 'spec'])];
    for (const [rel, role] of entries) {
      if (!rel || seen.has(rel)) continue;
      seen.add(rel);
      docs.push({ home: home.key, rel, role });
    }
  }

  return docs;
}

/**
 * CLI entry point.
 * @returns {Promise<number>} Exit code.
 */
async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    printHelp();

    return 0;
  }
  const log = args.verbose ? message => console.error(`· ${message}`) : () => {};
  const root = path.resolve(args.root);
  const configPath = path.resolve(args.config);
  let config;
  try {
    config = loadConfig(configPath);
  } catch (err) {
    throw new UsageError(`config ${configPath}: ${err.message}`);
  }
  const grammar = buildGrammar(config.idFamilies);
  if (args.ref) {
    try {
      execFileSync(
        'git',
        ['-C', root, 'rev-parse', '--verify', '--quiet', `${args.ref}^{commit}`],
        {
          stdio: 'ignore',
        }
      );
    } catch {
      throw new UsageError(`unknown git ref: ${args.ref}`);
    }
  }

  const token = process.env.CLICKUP_API_TOKEN;
  if (!token && !args.offline && !args.fixture) {
    console.error('✗ CLICKUP_API_TOKEN env var is required.');
    console.error(
      '  Get one at https://app.clickup.com/settings/apps (Personal Token, starts with pk_)'
    );
    console.error('  Or pass --offline to check the docs only.');

    return 2;
  }

  const docs = [];
  const missing = [];
  for (const doc of listDocs(config)) {
    const text = readDoc(root, args.ref, doc.rel);
    if (text === null) {
      missing.push(doc.rel);
      continue;
    }
    const parsed = parseTasksText(text, {
      grammar,
      home: doc.home,
      doc: doc.rel,
      excludedFamilies: config.excludedFamilies,
    });
    docs.push({ ...doc, ...parsed });
    log(`${doc.rel}: ${parsed.occurrences.length} occurrences`);
  }

  let tickets = null;
  let clickup = 'offline';
  const listIds = unique(config.homes.map(home => home.listId).filter(Boolean));
  if (args.fixture) {
    let fixture;
    try {
      fixture = JSON.parse(fs.readFileSync(path.resolve(args.fixture), 'utf8'));
    } catch (err) {
      throw new UsageError(`fixture ${args.fixture}: ${err.message}`);
    }
    tickets = Object.fromEntries(listIds.map(listId => [listId, fixture[listId] ?? []]));
    clickup = `fixture ${args.fixture}`;
  } else if (!args.offline) {
    tickets = {};
    try {
      for (const listId of listIds) {
        log(`fetching list ${listId}…`);
        tickets[listId] = await fetchClickUpTasks(listId, token);
      }
    } catch (err) {
      console.error(`✗ ClickUp fetch failed: ${err.message}`);

      return 3;
    }
    clickup = 'live API';
  }

  const report = {
    source: args.ref ? `git ref ${args.ref}` : 'working tree',
    clickup,
    missing,
    ...summarize({ docs, tickets, grammar }),
  };
  if (args.json) {
    report.entries = docs.flatMap(doc => doc.occurrences.map(occ => ({ ...occ, role: doc.role })));
    console.log(JSON.stringify(report, null, 2));
  } else console.log(formatReport(report));

  return report.problems.length ? 1 : 0;
}

if (require.main === module) {
  main()
    .then(code => {
      process.exitCode = code;
    })
    .catch(err => {
      if (err instanceof UsageError) {
        console.error(`✗ ${err.message}`);
        console.error('  Run with --help for usage.');
        process.exitCode = 2;

        return;
      }
      console.error('✗ unexpected error:', err);
      process.exit(99);
    });
}

module.exports = {
  parseTasksText,
  extractPrdIds,
  extractCuIds,
  scanIds,
  buildGrammar,
  splitRow,
  readDoc,
  loadConfig,
  listDocs,
  summarize,
};
