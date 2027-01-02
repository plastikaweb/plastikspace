#!/usr/bin/env node
/**
 * META-85 — Claude Code UserPromptSubmit hook: one task per session, with its ID and title in
 * the window.
 *
 * A prompt that starts a task sets the session title to `<ID> · <title>`. When the session has
 * another task already, the prompt is stopped and given back, to paste it after `/clear`; the same
 * prompt with `--here` goes on in the session. What counts as starting a task: `findStart`.
 *
 * The session's tasks are kept per session ID, in `claude-session-task/` of the git folder that all
 * worktrees share. The title cannot tell them: `/clear` gives a new ID but keeps the old title.
 * The title comes from the task docs, then from the prompt, and else it is the ID alone.
 *
 * META-92: it also gives Claude a notice, which stops nothing, when a task starts (in the
 * main checkout, to propose a worktree; in a worktree, to begin with a plan) and, once per session
 * and at each start, when the worktree it works in was already merged.
 *
 * Whatever fails, the prompt goes through: exit 0, with the reason on stderr (`claude --debug`).
 * Test: yarn session-task:test. Docs: documentation/claude-code.md, "One task per session"
 * and "Parallel tasks".
 */

const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { checkoutOf, isMerged } = require('./checkout.cjs');
const { buildGrammar, loadConfig, splitRow } = require('./sync-eco-store-tasks.cjs');
const { classify, collectDocs, findDefinitions, tableHeader } = require('./task.cjs');

const REPO_ROOT = path.resolve(__dirname, '..', '..');
const CONFIG_PATH = path.join(__dirname, 'task-homes.json');
// Only at the end: the message that stops a prompt names it too.
const HERE_RE = /(?<!\S)--here\s*$/;
const PASTE_TAG_RE = /<\/?pasted_content\b[^>]*>/g;
const MAX_TITLE = 90;
// A task is started at the top of a prompt; the rest of a long one is not searched.
const MAX_TEXT = 5_000;
const STATE_DAYS = 30;
const DAY_MS = 86_400_000;

// Verbs that start a task, without accents. The first group may also be apart from the ID, before
// a colon ("vamos con esta tarea, a ver si se acabó: META-63"); "haz" or "do" there is any request.
const OPENERS = [
  'empieza|empezamos|empecemos|comienza|comenzamos|comencemos|arranca|arrancamos|inicia',
  'vamos (?:con|a por)|ve con|sigue con|seguimos con|continua|continuamos|adelante con|ponte con',
  'pasa a|pasamos a|(?:la |el )?siguiente|(?:the )?next',
  "start|begin|continue|resume|work on|go on with|go ahead with|move on to|let'?s start",
].join('|');
const DOERS =
  "haz|hagamos|coge|implementa|termina|acaba|retoma|do|let'?s do|implement|take|pick up|finish";
// What may come between the verb and the ID.
const LINKS = [
  'con|a|por|de|en|el|la|esta|este|tu|ya|ahora|siguiente|nueva|tarea|pensar|plan',
  'on|with|to|for|the|this|next|new|now|task|ticket|clickup|planning',
].join('|');
// What may come before the verb in its clause. "no" is not here ("no empieces"), and "si" and
// "mientras" need their comma: "si termina META-53, avísame" starts nothing.
const LEADS = [
  'y|e|si(?=,)|vale|ok|ahora|entonces|luego|despues|mientras(?=,)|por favor|claude',
  'and|then|yes|now|please',
].join('|');
// A prompt that a person did not write: a command, or a message or summary of Claude Code.
const NOT_TYPED_RE =
  /^(?:\/|\[(?!Image)|Another Claude session sent|Stop hook feedback:)|This session is being continued from a/;

const DOCS = 'documentation/claude-code.md, "Parallel tasks"';
const MAIN_NOTICE = `This session works in the main checkout, which stays on develop: edits of its files are refused. Reading and planning are fine here. Before programming the task, propose to the user a worktree for it, opened in its own window with its own session; if the user asked this session to program it, create the worktree, enter it with EnterWorktree and start with a plan. See ${DOCS}.`;
const PLAN_NOTICE = `A task starts in its worktree with a plan: read its specification and the code it touches, present the plan in plan mode (EnterPlanMode) and edit no file until the user approves it. Skip this only when the task already has an approved plan or the user says to go on without one. See ${DOCS}.`;

/**
 * Lowercases a text and drops its accents, one character for one, so positions still match.
 * @param {string} text Text in NFC.
 * @returns {string} Text of the same length.
 */
function fold(text) {
  return text.replace(/[^\0-\x7f]/g, char => char.normalize('NFD')[0]).toLowerCase();
}

function withoutBlocks(prompt) {
  return prompt
    .normalize('NFC')
    .replace(/<([a-z][\w-]*)\b[^>]*>[\s\S]*?<\/\1\b[^>]*>/g, ' ')
    .replace(/```[\s\S]*?(?:```|$)/g, ' ')
    .trim();
}

/**
 * The prompt as the person wrote it: no blocks added by the editor, by a paste or by Claude Code
 * (the reports of agents and tasks among them), and no code blocks. A prompt that is only a paste,
 * as the one this hook gives back, is what was pasted.
 * @param {string} prompt Prompt that the hook received.
 * @returns {string} Text to look for a task in.
 */
function ownWords(prompt) {
  const typed = withoutBlocks(prompt);

  return typed.replace(HERE_RE, '') ? typed : withoutBlocks(prompt.replace(PASTE_TAG_RE, ''));
}

/**
 * The prompt to give back: without what the editor added, and with what was pasted.
 * @param {string} prompt Prompt that the hook received.
 * @returns {string} Text to paste after `/clear`.
 */
function promptToPaste(prompt) {
  return prompt
    .replace(/<(ide_\w+|browser_instruction|system-reminder)\b[^>]*>[\s\S]*?<\/\1\b[^>]*>/g, '')
    .replace(PASTE_TAG_RE, '')
    .trim();
}

/**
 * Finds the tasks that a text starts: an opening verb joined to the ID ("empieza META-70", "haz el
 * plan de BUG-021"), or a text that is only the ID, or the ID and its title after a dash. Naming a
 * task in any other way, or in a question, starts nothing.
 * @param {string} text Own words of the prompt.
 * @param {string[]} families Task ID families.
 * @returns {{id: string, title: string}[]} IDs as written, in order, each with the title after it.
 */
function findStarts(text, families) {
  const flat = fold(text);
  const alt = [...families].sort((a, b) => b.length - a.length).join('|');
  const taskId = `(?:${fold(alt)})-\\d{2,3}[a-z]?(?:-[a-z])?`;
  const clickUpId = '(?:86(?=\\d*[a-z])[a-z0-9]{7}|123(?=\\d*[a-z])[a-z0-9]{8})';
  const id = `(?:https://app\\.clickup\\.com/t/(?:\\d+/)?)?(?<id>${taskId}|${clickUpId})(?![\\w-])`;
  const mark = '[\\s,:#`*("\'\\[]';
  const clause = `(?:^|[.,;:!?)\\]\\n-]|\\s(?=(?:y|and|then|luego)\\s))\\s{0,9}(?:(?:${LEADS})[\\s,]{1,3}){0,4}`;
  const patterns = [
    `^[\\s\`*#]*${id}(?=[\\s\`*.]*$|[\`*]*\\s+[—–]\\s)`,
    `${clause}(?:${OPENERS}|${DOERS})(?:${mark}{1,3}(?:${LINKS})){0,6}${mark}{1,3}${id}`,
    `${clause}(?:${OPENERS})\\b[^.?!;:\\n]{0,120}:${mark}{0,3}${id}`,
  ];

  return patterns
    .flatMap(source => [...flat.matchAll(new RegExp(source, 'dg'))])
    .map(found => found.indices.groups.id)
    .sort(([a], [b]) => a - b)
    .map(([start, end]) => {
      const title = text.slice(end).match(/^[`*]*\s+[—–]\s+([^\n]+)/)?.[1] ?? '';
      const isAsked = !title && /^[^.?!\n]*\?/.test(flat.slice(end));

      return isAsked ? null : { id: text.slice(start, end), title };
    })
    .filter(Boolean);
}

function plain(markdown) {
  const text = markdown
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  return text.length > MAX_TITLE ? `${text.slice(0, MAX_TITLE - 1).trimEnd()}…` : text;
}

/**
 * The title that a definition gives: the cell that describes the row, or the heading after its ID.
 * @param {object} definition Definition from task.cjs.
 * @returns {string} Title, empty when there is none.
 */
function titleOf({ doc, occurrence, start }) {
  const line = doc.lines[start - 1];
  if (occurrence.shape !== 'table') return line.match(/\s[—–]\s+(.+)$/)?.[1] ?? '';
  const header = tableHeader(doc.lines, start).map(cell => cell.toLowerCase());
  const column = ['description', 'title', 'task']
    .map(name => header.indexOf(name))
    .find(i => i >= 0);

  return splitRow(line)[column] ?? '';
}

/**
 * Looks the task up in the docs of the first folder that defines it.
 * @param {{id: string, title: string}} start Task that the prompt starts.
 * @param {object} config Content of task-homes.json.
 * @param {string[]} roots Folders with task docs, the preferred one first.
 * @returns {{name: string, keys: string[]}} Session title, and every ID the task goes by.
 */
function describeTask(start, config, roots) {
  const target = classify(start.id.toLowerCase());
  const grammar = buildGrammar(config.idFamilies);
  let definition;
  for (const root of roots) {
    const { docs } = collectDocs(config, { root, home: null, ref: null });
    const all = findDefinitions(docs, target, grammar, config);
    definition = all.find(({ occurrence }) => occurrence.shape === 'table') ?? all[0];
    if (definition) break;
  }
  const { taskIds = [], cuIds = [] } = definition?.occurrence ?? {};
  const id =
    taskIds.find(known => known.toLowerCase() === target.value) ??
    (target.kind === 'cu' ? (taskIds[0] ?? target.value) : target.display);
  const title = plain((definition && titleOf(definition)) || start.title);
  const keys = [...new Set([target.value, ...taskIds, ...cuIds].map(key => key.toLowerCase()))];

  return { name: title && !title.startsWith(id) ? `${id} · ${title}` : title || id, keys };
}

function revParse(cwd, option) {
  const stdio = ['ignore', 'pipe', 'ignore'];

  return execFileSync('git', ['rev-parse', option], { cwd, encoding: 'utf8', stdio }).trim();
}

// The checkout the session works in, a worktree say, then the one whose copy of the hook runs.
function docRoots(cwd) {
  try {
    return [revParse(cwd, '--show-toplevel'), REPO_ROOT];
  } catch {
    return [REPO_ROOT];
  }
}

function stateFile(sessionId) {
  const gitDir = path.resolve(REPO_ROOT, revParse(REPO_ROOT, '--git-common-dir'));

  return path.join(gitDir, 'claude-session-task', `${sessionId}.json`);
}

function readState(file) {
  try {
    const { tasks = [], mergedRoots = [] } = JSON.parse(fs.readFileSync(file, 'utf8'));

    return { tasks, mergedRoots };
  } catch {
    return { tasks: [], mergedRoots: [] };
  }
}

// Also deletes what sessions of more than STATE_DAYS ago left.
function writeState(file, state) {
  const dir = path.dirname(file);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(file, JSON.stringify(state));
  for (const name of fs.readdirSync(dir)) {
    const old = path.join(dir, name);
    if (Date.now() - fs.statSync(old).mtimeMs > STATE_DAYS * DAY_MS) fs.rmSync(old);
  }
}

function blockMessage(current, next, prompt) {
  return `This session already has a task: ${current.name}
The prompt starts another one: ${next.name}

1. Finish here what is still open of the first one (a commit, its pull request, its ClickUp status).
2. Run /clear.
3. Paste the prompt, which is below.

To go on in this session without /clear, send it with --here at the end.

${promptToPaste(prompt)}`;
}

/**
 * Decides what to do with the tasks that a prompt starts.
 * @param {{id: string, title: string}[]} starts Tasks from `findStarts`, at least one.
 * @param {object} input Input of the UserPromptSubmit hook.
 * @param {object} config Content of task-homes.json.
 * @param {boolean} isHere Whether the prompt ends in `--here`.
 * @returns {object | null} Output of the hook; null when the session has that task already.
 */
function answerStart(starts, input, config, isHere) {
  const roots = docRoots(input.cwd);
  const file = stateFile(input.session_id);
  const { tasks, mergedRoots } = readState(file);
  const current = tasks.at(-1);
  const isSame = (one, other) => one.keys.some(key => other.keys.includes(key));
  const started = starts.map(start => describeTask(start, config, roots));
  // "termina META-53 y empieza META-70", in the session of META-53, is about META-70.
  const isNew = one => !tasks.some(task => isSame(task, one));
  const next = (current && started.find(isNew)) || started[0];
  const isNext = task => isSame(task, next);
  // Nothing to set: a title that the user gave to the session since then stays.
  if (current && isNext(current)) return null;
  const hookSpecificOutput = { hookEventName: 'UserPromptSubmit' };
  if (current && !isHere && !tasks.some(isNext)) {
    return {
      decision: 'block',
      reason: blockMessage(current, next, input.prompt),
      hookSpecificOutput: { ...hookSpecificOutput, suppressOriginalPrompt: true },
    };
  }
  writeState(file, { tasks: [...tasks.filter(task => !isNext(task)), next], mergedRoots });

  return { hookSpecificOutput: { ...hookSpecificOutput, sessionTitle: next.name } };
}

/**
 * What Claude has to know about the checkout it works in, before it follows the prompt.
 * @param {object} input Input of the UserPromptSubmit hook.
 * @param {boolean} isStart Whether the session takes on a task with this prompt.
 * @returns {string} The notice, empty when there is none.
 */
function checkoutNotice({ cwd, session_id: sessionId }, isStart) {
  if (process.env.CLAUDE_CODE_REMOTE === 'true' || !fs.existsSync(cwd ?? '')) return '';
  const checkout = checkoutOf(cwd);
  if (checkout?.isMain && isStart) return MAIN_NOTICE;
  if (!checkout || checkout.isMain) return '';
  const file = stateFile(sessionId);
  const state = readState(file);
  const isTold = state.mergedRoots.includes(checkout.root);
  if (isTold && !isStart) return '';
  if (!isMerged(checkout.root)) return isStart ? PLAN_NOTICE : '';
  if (!isTold) writeState(file, { ...state, mergedRoots: [...state.mergedRoots, checkout.root] });

  return `The branch of this worktree (${checkout.root}) is already merged into develop. Tell the user that its task is over: they can close this window and ask the session of the main checkout to delete the worktree, once nothing in it is left uncommitted. Start no new task here: each one gets a new worktree. See ${DOCS}.`;
}

/**
 * Decides what to do with a prompt.
 * @param {object} input Input of the UserPromptSubmit hook.
 * @returns {object | null} Output of the hook; null lets the prompt through as it is.
 */
function answer(input) {
  const { prompt = '', session_id: sessionId = '', agent_id: agentId } = input;
  const text = ownWords(prompt);
  if (agentId || !/^[\w-]+$/.test(sessionId) || NOT_TYPED_RE.test(text)) return null;
  const config = loadConfig(CONFIG_PATH);
  const words = text.replace(HERE_RE, '').trim().slice(0, MAX_TEXT);
  const starts = findStarts(words, config.idFamilies);
  const output = starts.length ? answerStart(starts, input, config, HERE_RE.test(text)) : null;
  if (output?.decision) return output;
  const additionalContext = checkoutNotice(input, Boolean(output));
  if (!additionalContext) return output;
  const hookSpecificOutput = { hookEventName: 'UserPromptSubmit', ...output?.hookSpecificOutput };

  return { hookSpecificOutput: { ...hookSpecificOutput, additionalContext } };
}

async function main() {
  try {
    // Not readFileSync(0): on macOS it sometimes never returns, with a long prompt from spawnSync.
    let input = '';
    for await (const chunk of process.stdin.setEncoding('utf8')) input += chunk;
    const output = answer(JSON.parse(input));
    if (output) console.log(JSON.stringify(output));
  } catch (err) {
    console.error(`session-task: ${err.message}`);
  }
}

main();
