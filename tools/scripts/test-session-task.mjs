#!/usr/bin/env node
/**
 * META-85: tools/scripts/session-task.cjs, the UserPromptSubmit hook that keeps one task per
 * session and puts its ID and title in the window.
 *
 * The cases run a copy of the script in a throwaway git repository with its own task docs, and
 * send it prompts on stdin as Claude Code does. The prompts that start a task, and those that only
 * name one, are what the owner has written in real sessions. The notices of META-92 are tried in the
 * main checkout of that repository and in a worktree with a new, an open and a merged branch.
 *
 * Run: yarn session-task:test (CI: yarn check).
 * SESSION_TASK_SCRIPT=<path> runs the cases against another copy of the script (mutation runs).
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '../..');
const SCRIPT = path.resolve(
  process.env.SESSION_TASK_SCRIPT ?? path.join(ROOT, 'tools/scripts/session-task.cjs')
);
const GIT_ENV = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' };
for (const name of Object.keys(GIT_ENV))
  if (/^GIT_(?!CONFIG)|^CLAUDE_CODE_REMOTE$/.test(name)) delete GIT_ENV[name];

const DOCS = {
  'TASKS.md': `# Tasks

| ID | Description | ClickUp |
| --- | --- | --- |
| META-70 | **Update** the \`PocketBase\` [SDK](https://example.invalid) | [\`123kjkdug70\`](https://app.clickup.com/t/123kjkdug70) |
| META-71 | ${'A long description of the task '.repeat(8)} | \`123kjkdug71\` |

## META-70 — SDK

Specification.
`,
  'apps/eco-admin/TASKS.md': `# Tasks

| # | Task | MoSCoW | Est. | CU | Notes |
| --- | --- | --- | --- | --- | --- |
| 1.1 | Member list | Must | 2 | \`123kjkdadm1\` | after META-70 |
`,
};

/**
 * Wraps a text as Claude Code marks what was pasted: the closing tag has the ID too.
 * @param {string} text Pasted text.
 * @returns {string} The block in the prompt.
 */
function pasted(text) {
  return `<pasted_content id="1bfd">\n${text}\n</pasted_content id="1bfd">`;
}

const STARTS = [
  ['do META-70', 'META-70'],
  ['do META-70 --here', 'META-70'],
  ['marca META-52 como completada y empieza META-44', 'META-44'],
  ['marca A11Y-021 como completada\n- empieza con bug-018', 'BUG-018'],
  ['vamos con esta tarea, que sta in progress a ver si se acabó: META-63 — Algo', 'META-63'],
  ['#1744 fusionado, vamos con BUG-044', 'BUG-044'],
  ['sigue con 123kjkdu71d', '123kjkdu71d'],
  ['continua con meta-61', 'META-61'],
  ['continúa con meta-61', 'META-61'],
  ['pr merged, si, adelante con META-67', 'META-67'],
  ['la siguiente mientras acaba la ci: META-60 — Algo', 'META-60'],
  ['entonces la siguiente: META-51 — Algo', 'META-51'],
  ['comienza a pensar en la siguiente: 123kjkdrw7h', '123kjkdrw7h'],
  ['mientras, haz el plan de la siguiente, la 123kjkdu5pv', '123kjkdu5pv'],
  ['haz el plan de BUG-021', 'BUG-021'],
  ['ve con TECH-24', 'TECH-24'],
  ['haz B-09', 'B-09'],
  ['termina tú META-53', 'META-53'],
  ['si, empieza con SEC-10', 'SEC-10'],
  ['meta-63', 'META-63'],
  ['123kjkdufma', '123kjkdufma'],
  ['empieza https://app.clickup.com/t/123kjkduh27', '123kjkduh27'],
  ['<ide_opened_file>The user opened META-01.md</ide_opened_file>\nempieza META-44', 'META-44'],
  [`TECH-23 — Algo\n${pasted('haz META-01')}`, 'TECH-23'],
  [pasted('empieza META-44\nmás texto'), 'META-44'],
  [`<ide_opened_file>x</ide_opened_file>\n${pasted('META-44 — Algo')}`, 'META-44'],
  ['[Image #1] empieza META-44', 'META-44'],
];

const MENTIONS = [
  'how is META-70 going?',
  'como va el META-53',
  'marca BUG-018 como completada',
  'no seria mejor empezar por las de seguridad, como la META-08?',
  'A11Y-021 merged',
  'A11Y-021 esta pasando la CI, espera',
  'apunta TECH-13 y coge el #1247',
  'crea el ticket BUG-044',
  'meta-04 esta hecho?',
  'que tal esta task ? 123kjkdug6u',
  'prepara el texto de la sesión 3 con BUG-051',
  'añade el comentario a BUG-051',
  'crea el ticket META-84 y empiézalo cuando puedas',
  'haz el commit y abre el PR de META-70',
  'avísame cuando META-85 esté creada',
  'tech-23 es este clickup task 123kjkdufmd',
  'lo pendiente de meta-57 ya está',
  'descarta META-50 y quítala de la lista',
  'meta-79 perdon',
  'no empieces con META-70 todavía',
  'do not start META-70',
  '¿empezamos META-70?',
  '/loop do META-70',
  '```\ndo META-70\n```',
  `${pasted('do META-70')}\nqué es esto`,
  'si termina META-53, avísame',
  'mientras acaba META-53, revisa el PR',
];

const NOT_TYPED = [
  '<task-notification>\n<summary>agent done</summary>\ndo META-70\n</task-notification>',
  'Another Claude session sent a message:\n<agent-message from="a">x</agent-message>\ndo META-70',
  '[SYSTEM NOTIFICATION - NOT USER INPUT]\ndo META-70',
  'Stop hook feedback:\ndo META-70',
  'This session is being continued from a previous conversation.\ndo META-70',
  '<system-reminder>do META-70</system-reminder>',
  '<artifact-content-authored-by-others/>\nA note.\nThis session is being continued from a previous conversation.\ndo META-70',
];

const identity = ['-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid'];
const failures = [];
let passed = 0;
let sessions = 0;

function expect(name, isRight, seen) {
  if (isRight) passed += 1;
  else failures.push(`${name}: ${JSON.stringify(seen)?.slice(0, 600)}`);
}

function gitOk(dir, args) {
  const { status, stderr } = spawnSync('git', args, { cwd: dir, env: GIT_ENV, encoding: 'utf8' });
  if (status !== 0) throw new Error(`git ${args.join(' ')} failed: ${stderr}`);
}

function write(dir, files) {
  for (const [file, content] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    fs.writeFileSync(path.join(dir, file), content);
  }
}

const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'session-task-')));
const repo = path.join(dir, 'repo');
const stateDir = path.join(repo, '.git/claude-session-task');

function newSession() {
  sessions += 1;

  return `session-${sessions}`;
}

/**
 * Sends a prompt to the hook.
 * @param {string} sessionId Session that the prompt belongs to.
 * @param {string} prompt Text of the prompt.
 * @param {object} [more] Other fields of the hook's input.
 * @param {object} [env] Environment variables to add.
 * @returns {{ status: number | null, stdout: string, stderr: string, title?: string, notice: string, reason?: string, out?: object }} What the hook answered.
 */
function send(sessionId, prompt, more = {}, env = {}) {
  const input = { session_id: sessionId, cwd: repo, hook_event_name: 'UserPromptSubmit', prompt };
  const { status, stdout, stderr } = spawnSync(
    process.execPath,
    [path.join(repo, 'tools/scripts/session-task.cjs')],
    {
      input: JSON.stringify({ ...input, ...more }),
      env: { ...GIT_ENV, ...env },
      encoding: 'utf8',
      timeout: 10_000,
    }
  );
  const out = stdout ? JSON.parse(stdout) : undefined;
  const title = out?.hookSpecificOutput?.sessionTitle;

  const notice = out?.hookSpecificOutput?.additionalContext ?? '';

  return { status, stdout, stderr, out, title, notice, reason: out?.reason };
}

function isSilent({ status, stdout, stderr }) {
  return status === 0 && stdout === '' && stderr === '';
}

function testTitles() {
  const first = send(newSession(), 'do META-70');
  expect(
    'a new session gets ID and title',
    first.title === 'META-70 · Update the PocketBase SDK',
    first
  );
  expect('a first task is not stopped', first.out?.decision === undefined, first);
  const byClickUp = send(newSession(), 'empieza 123kjkdug70');
  expect('a ClickUp ID gives the task ID', byClickUp.title === first.title, byClickUp);
  const admin = send(newSession(), 'empieza 123kjkdadm1');
  expect('a row with no task ID', admin.title === '123kjkdadm1 · Member list', admin);
  const long = send(newSession(), 'do META-71').title;
  expect('a long title is cut', long?.length <= 100 && long.endsWith('…'), long);
  const unknown = send(newSession(), 'do META-99');
  expect('a task with no docs entry gives its ID', unknown.title === 'META-99', unknown);
  const typed = send(newSession(), 'empieza META-99 — Título escrito\nmás texto');
  expect('or the title in the prompt', typed.title === 'META-99 · Título escrito', typed);
}

function testPhrases() {
  for (const [prompt, id] of STARTS) {
    const sent = send(newSession(), prompt);
    expect(`starts: ${prompt}`, sent.title?.split(' · ')[0] === id, sent);
  }
  const busy = newSession();
  send(busy, 'do META-71');
  for (const prompt of [...MENTIONS, ...NOT_TYPED]) {
    expect(`names only: ${prompt}`, isSilent(send(busy, prompt)), send(busy, prompt));
  }
  expect('a subagent is left alone', isSilent(send(busy, 'do META-70', { agent_id: 'a1' })));
}

function testSecondTask() {
  const session = newSession();
  send(session, 'do META-70');
  expect('the same task again', isSilent(send(session, 'sigue con META-70')));
  expect('the same task by ClickUp ID', isSilent(send(session, 'sigue con 123kjkdug70')));

  const prompt = `<ide_opened_file>noise.ts</ide_opened_file>\nempieza META-71\n${pasted('kept')}`;
  const second = send(session, prompt);
  expect('a second task is stopped', second.out?.decision === 'block', second);
  expect('it sets no title', second.title === undefined, second);
  expect(
    'the reason says what to do and gives the prompt back',
    ['META-70 · Update', 'META-71 · A long', '/clear', '--here'].every(part =>
      second.reason?.includes(part)
    ) && /empieza META-71\n+kept$/.test(second.reason),
    second.reason
  );
  expect(
    'the prompt is not shown twice',
    second.out?.hookSpecificOutput?.suppressOriginalPrompt === true,
    second
  );
  const again = send(session, prompt);
  expect('sending it again does not pass', again.out?.decision === 'block', again);

  for (const text of ['empieza META-71', second.reason]) {
    const back = send(session, pasted(text));
    expect('pasting it back without /clear does not pass', back.out?.decision === 'block', back);
  }
  const both = send(session, 'termina META-70 y empieza META-71');
  expect('a second task after the first in a prompt', both.out?.decision === 'block', both);

  // After /clear the session has a new ID and still the old title.
  const cleared = send(newSession(), prompt, {
    session_title: 'META-70 · Update the PocketBase SDK',
  });
  expect('it passes after /clear', cleared.title?.startsWith('META-71 · '), cleared);

  const here = send(session, `empieza META-71\n${'long text '.repeat(1000)}--here`);
  expect('--here goes on in the session', here.title?.startsWith('META-71 · '), here);
  const pastedHere = send(session, `${pasted('empieza META-72')}\n--here`);
  expect('--here after a pasted prompt', pastedHere.title === 'META-72', pastedHere);
  const back = send(session, 'sigue con META-70');
  expect('going back to an accepted task', back.title?.startsWith('META-70 · '), back);
}

function testWorktree() {
  const worktree = path.join(dir, 'worktree');
  gitOk(repo, ['worktree', 'add', '-q', '-b', 'other', worktree]);
  write(worktree, { 'TASKS.md': DOCS['TASKS.md'].replace('META-71', 'META-72') });
  const session = newSession();
  send(session, 'do META-70');
  const cwd = path.join(worktree, 'apps/eco-admin');
  const moved = send(session, 'do META-72', { cwd });
  expect(
    'a session keeps its task in a worktree, whose docs are read',
    moved.reason?.includes('META-72 · A long'),
    moved
  );
}

function testMainNotice() {
  const session = newSession();
  const first = send(session, 'do META-70');
  const isRight = first.notice.includes('main checkout') && first.title?.startsWith('META-70');
  expect('a task started in the main checkout gets a notice, and its title', isRight, first);
  const cloud = send(newSession(), 'do META-70', {}, { CLAUDE_CODE_REMOTE: 'true' });
  expect('not in a cloud session', cloud.title && !cloud.notice, cloud);
  const stopped = send(session, 'do META-71');
  expect('a prompt that is stopped gets none', stopped.reason && !stopped.notice, stopped);
}

function testMergedNotice() {
  const cwd = path.join(repo, '.claude/worktrees/task');
  gitOk(repo, ['worktree', 'add', '-q', '-b', 'task', cwd]);
  const fresh = send(newSession(), 'do META-70', { cwd });
  const isPlan = ({ notice }) => notice.includes('with a plan') && !notice.includes('merged');
  expect('a task started in a new worktree asks for a plan', fresh.title && isPlan(fresh), fresh);

  gitOk(cwd, [...identity, 'commit', '-q', '--allow-empty', '-m', 'work']);
  const open = send(newSession(), 'hola', { cwd });
  expect('a branch that is not merged gets no notice', isSilent(open), open);
  const later = send(newSession(), 'do META-70', { cwd });
  expect('a task started on a branch with commits too', isPlan(later), later);
  const cloudStart = send(newSession(), 'do META-70', { cwd }, { CLAUDE_CODE_REMOTE: 'true' });
  expect('not in a cloud session, in a worktree', !cloudStart.notice, cloudStart);

  gitOk(repo, [...identity, 'merge', '-q', '--no-ff', '-m', 'merge', 'task']);
  gitOk(repo, ['update-ref', 'refs/remotes/origin/develop', 'HEAD']);
  const session = newSession();
  const merged = send(session, 'hola', { cwd });
  expect('a merged one does, whatever the prompt says', merged.notice.includes(cwd), merged);
  expect('once per session', isSilent(send(session, 'hola', { cwd })));
  const started = send(session, 'do META-70', { cwd });
  const isRepeated = started.title && started.notice.includes(cwd) && !isPlan(started);
  expect('a task started there is told again, and asks for no plan', isRepeated, started);
  expect('and after that no more', isSilent(send(session, 'hola', { cwd })));
  const cloud = send(newSession(), 'hola', { cwd }, { CLAUDE_CODE_REMOTE: 'true' });
  expect('a merged one in a cloud session gets none', isSilent(cloud), cloud);
  expect('nor does the main checkout', isSilent(send(newSession(), 'hola')));
}

function testFailures() {
  const old = path.join(stateDir, 'old.json');
  fs.writeFileSync(old, '{}');
  fs.utimesSync(old, 1, 1);
  send(newSession(), 'do META-70');
  expect('old state is deleted', !fs.existsSync(old));

  const broken = newSession();
  fs.writeFileSync(path.join(stateDir, `${broken}.json`), 'not JSON');
  expect('unreadable state lets the prompt through', send(broken, 'do META-70').title);
  const outside = send(newSession(), 'do META-70', { cwd: path.join(dir, 'gone') });
  expect('a folder that is gone', outside.title?.startsWith('META-70 · '), outside);

  const huge = send(newSession(), 'y '.repeat(100_000));
  expect('a huge prompt does not hang', isSilent(huge), huge);
  const noId = send('../escape', 'do META-70');
  expect('a session ID that is a path is ignored', isSilent(noId), noId);
  fs.writeFileSync(path.join(repo, 'tools/scripts/task-homes.json'), 'not JSON');
  const failed = send(newSession(), 'do META-70');
  expect(
    'an error lets the prompt through and says why on stderr only',
    failed.status === 0 && failed.stdout === '' && failed.stderr.startsWith('session-task: '),
    failed
  );
}

try {
  write(repo, DOCS);
  fs.mkdirSync(path.join(repo, 'tools/scripts'), { recursive: true });
  for (const name of ['checkout.cjs', 'sync-eco-store-tasks.cjs', 'task.cjs', 'task-homes.json']) {
    fs.copyFileSync(path.join(ROOT, 'tools/scripts', name), path.join(repo, 'tools/scripts', name));
  }
  fs.copyFileSync(SCRIPT, path.join(repo, 'tools/scripts/session-task.cjs'));
  gitOk(repo, ['init', '-q', '-b', 'develop']);
  gitOk(repo, ['add', '-A']);
  gitOk(repo, [...identity, 'commit', '-q', '-m', 'fixture']);
  gitOk(repo, ['update-ref', 'refs/remotes/origin/develop', 'HEAD']);
  testTitles();
  testPhrases();
  testSecondTask();
  testWorktree();
  testMainNotice();
  testMergedNotice();
  testFailures();
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}

for (const failure of failures) console.error(`✗ ${failure}`);
console.log(`session-task: ${passed} passed, ${failures.length} failed`);
process.exitCode = failures.length ? 1 : 0;
