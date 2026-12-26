#!/usr/bin/env node
/**
 * META-60: tests the cloud session hook, .claude/hooks/cloud-check.mjs, on fixture clones.
 *
 * Each case clones a temporary repo whose check.cjs, worktree-setup.cjs and cloud-setup.sh are
 * stubs: check.cjs answers what `check.json` says and notes each run. Cases:
 * - outside a cloud session the hook does nothing, whatever it is asked;
 * - a red check blocks the turn three times and lets it end at the fourth, saying it is still red;
 *   a new prompt and a green check start the count again;
 * - a tree that passed, or that is develop's, is not checked again; a new file, a commit on top and
 *   a develop that moved are;
 * - exit 3 of the check does not block and says what is missing; exit 2 blocks;
 * - a fetch that fails blocks, and the check does not run on an old develop;
 * - a shallow clone gets the history the merge base needs;
 * - a check that does not end is stopped, with what it started, and blocks;
 * - SessionStart prints what failed, says nothing when all went well, and skips a compaction;
 * - SessionStart brings develop to a shallow clone, and says so when it cannot;
 * - SessionStart says when the branch is behind GitHub, or a new branch behind develop.
 *
 * Usage: node tools/scripts/test-cloud-check.mjs [<path of the hook>]
 * Run: yarn cloud-check:test (CI: the Lint Affected step of .github/workflows/ci.yml).
 */
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';

const ROOT = path.resolve(import.meta.dirname, '../..');
const HOOK = path.resolve(process.argv[2] ?? path.join(ROOT, '.claude/hooks/cloud-check.mjs'));
const GIT_ID = ['-c', 'user.name=cloud-test', '-c', 'user.email=cloud-test@example.invalid'];
const RED = { status: 1, output: '✗ slow list (1 s)\n\n✗ tests of cart (hint)\n  expected 1\n' };

// Notes the run, then answers what check.json says. `sleeps` never ends by itself, and starts a
// process of its own in the same group.
const CHECK_STUB = `
const { spawn } = require('child_process');
const fs = require('fs');
fs.appendFileSync('check.log', 'run\\n');
const { status = 0, output = '', sleeps = false } = JSON.parse(fs.readFileSync('check.json', 'utf8'));
process.stdout.write(output);
process.exitCode = status;
if (sleeps) {
  const child = spawn(process.execPath, ['-e', 'setTimeout(() => {}, 60000)']);
  fs.writeFileSync('slow.pid', String(child.pid));
}
`;
const SETUP_STUB = `
const fs = require('fs');
fs.appendFileSync('setup.log', 'hooks ' + process.argv.slice(2).join(' ') + '\\n');
`;
const CLOUD_SETUP_STUB = `echo packages >> setup.log
[ ! -f setup-fails ] || { echo "gitleaks is missing"; exit 1; }
`;

const failures = [];
const temps = [];
let cases = 0;

/**
 * Writes files under a root.
 * @param {string} root The root.
 * @param {Record<string, string>} files Path → content.
 */
function write(root, files) {
  for (const [file, content] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    writeFileSync(path.join(root, file), content);
  }
}

/**
 * Runs git in a fixture.
 * @param {string} root The fixture root.
 * @param {string[]} args Git arguments.
 * @returns {string} Its stdout.
 */
function git(root, args) {
  return execFileSync('git', [...GIT_ID, ...args], {
    cwd: root,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trim();
}

/**
 * Commits everything.
 * @param {string} root The repo.
 * @param {string} message The commit message.
 */
function commit(root, message) {
  git(root, ['add', '-A']);
  git(root, ['commit', '-q', '--no-verify', '--no-gpg-sign', '-m', message]);
}

/**
 * Builds an origin with two commits on develop, and a clone of it on a branch of its own.
 * @param {{ isShallow?: boolean, answer?: object }} [options] How to clone, and what the check answers.
 * @returns {{ origin: string, root: string }} The two repos.
 */
function fixture({ isShallow = false, answer = RED } = {}) {
  const top = mkdtempSync(path.join(tmpdir(), 'cloud-check-'));
  temps.push(top);
  const origin = path.join(top, 'origin');
  const root = path.join(top, 'clone');
  write(origin, {
    'tools/scripts/check.cjs': CHECK_STUB,
    'tools/scripts/worktree-setup.cjs': SETUP_STUB,
    'tools/scripts/cloud-setup.sh': CLOUD_SETUP_STUB,
    '.gitignore': 'check.log\ncheck.json\nsetup.log\nsetup-fails\nslow.pid\n',
  });
  git(origin, ['init', '-q', '-b', 'develop']);
  commit(origin, 'first');
  git(origin, ['checkout', '-q', '-b', 'chore/branch']);
  write(origin, { 'branch.txt': 'a\n' });
  commit(origin, 'branch');
  git(origin, ['checkout', '-q', 'develop']);
  write(origin, { 'develop.txt': 'a\n' });
  commit(origin, 'second');
  // Through file://, or git ignores --depth.
  const depth = isShallow ? ['--depth', '1'] : [];
  git(top, ['clone', '-q', ...depth, '-b', 'chore/branch', pathToFileURL(origin).href, 'clone']);
  write(root, { 'check.json': JSON.stringify(answer) });

  return { origin, root };
}

/**
 * Runs the hook the way Claude Code does.
 * @param {string} root The clone.
 * @param {object} [input] What is added to the input of a Stop event.
 * @param {{ remote?: string | null, args?: string[] }} [options] CLAUDE_CODE_REMOTE and arguments.
 * @returns {Promise<{ status: number, output: string }>} The exit code and what it printed.
 */
function hook(root, input = {}, { remote = 'true', args = [] } = {}) {
  const env = { ...process.env };
  delete env.CLAUDE_CODE_REMOTE;
  if (remote !== null) env.CLAUDE_CODE_REMOTE = remote;

  return new Promise(resolve => {
    const child = spawn(process.execPath, [HOOK, ...args], { cwd: root, env });
    let output = '';
    for (const stream of [child.stdout, child.stderr])
      stream.setEncoding('utf8').on('data', text => (output += text));
    child.on('close', status => resolve({ status, output }));
    child.stdin.end(
      JSON.stringify({ hook_event_name: 'Stop', session_id: 'test', cwd: root, ...input })
    );
  });
}

/**
 * Checks a run against what is expected.
 * @param {string} name The case.
 * @param {{ status: number, output: string }} result The run.
 * @param {{ status: number, has?: string[], lacks?: string[], isSilent?: boolean }} expected Exit code and texts.
 */
function expect(name, result, { status, has = [], lacks = [], isSilent = false }) {
  cases++;
  const problems = [
    ...(result.status === status ? [] : [`exit ${result.status}, expected ${status}`]),
    ...(isSilent && result.output !== '' ? ['is not silent'] : []),
    ...has.filter(text => !result.output.includes(text)).map(text => `does not say "${text}"`),
    ...lacks.filter(text => result.output.includes(text)).map(text => `says "${text}"`),
  ];
  if (problems.length > 0)
    failures.push(`${name}: ${problems.join('; ')}\n${result.output.replace(/^/gm, '    ')}`);
}

/**
 * Records a plain assertion.
 * @param {string} name The case.
 * @param {boolean} isTrue Whether it holds.
 */
function assert(name, isTrue) {
  cases++;
  if (!isTrue) failures.push(name);
}

/**
 * Counts how often the check ran in a clone.
 * @param {string} root The clone.
 * @returns {number} The runs.
 */
function runsOf(root) {
  const log = path.join(root, 'check.log');

  return existsSync(log) ? readFileSync(log, 'utf8').split('\n').length - 1 : 0;
}

/**
 * Tells whether a process still runs, after a moment to end.
 * @param {number} pid The process.
 * @returns {Promise<boolean>} True when it does.
 */
async function isAlive(pid) {
  for (let tries = 0; tries < 20; tries++) {
    try {
      process.kill(pid, 0);
    } catch {
      return false;
    }
    await sleep(100);
  }

  return true;
}

const AGAIN = { stop_hook_active: true };
const GREEN = JSON.stringify({ status: 0, output: '✓ check: 1 passed\n' });

const CASES = [
  async () => {
    const { root } = fixture();
    const silent = { status: 0, isSilent: true };
    const start = { hook_event_name: 'SessionStart', source: 'startup' };
    expect('local Stop', await hook(root, {}, { remote: null }), silent);
    expect('local SessionStart', await hook(root, start, { remote: null }), silent);
    expect('CLAUDE_CODE_REMOTE=false', await hook(root, {}, { remote: 'false' }), silent);
    assert('local runs no check', runsOf(root) === 0);
    assert('local runs no setup', !existsSync(path.join(root, 'setup.log')));
  },
  async () => {
    const { root } = fixture();
    expect('first failure', await hook(root), {
      status: 2,
      has: ['try 1 of 3', 'before any commit or push', 'tests of cart', 'expected 1'],
      lacks: ['slow list'],
    });
    expect('second failure', await hook(root, AGAIN), { status: 2, has: ['try 2 of 3'] });
    expect('third failure', await hook(root, AGAIN), { status: 2, has: ['try 3 of 3'] });
    const fourth = await hook(root, AGAIN);
    expect('fourth failure', fourth, { status: 0, has: ['still red', 'tests of cart'] });
    assert('it tells the user', 'systemMessage' in JSON.parse(fourth.output));
    expect('a new prompt', await hook(root), { status: 2, has: ['try 1 of 3'] });
    write(root, { 'check.json': GREEN });
    expect('fixed', await hook(root, AGAIN), { status: 0, isSilent: true });
    write(root, { 'check.json': JSON.stringify(RED), 'new.txt': 'a\n' });
    expect('red after green', await hook(root, AGAIN), { status: 2, has: ['try 1 of 3'] });
  },
  async () => {
    const { origin, root } = fixture({ answer: JSON.parse(GREEN) });
    const isChecked = async name => {
      const before = runsOf(root);
      expect(name, await hook(root), { status: 0, isSilent: true });

      return runsOf(root) > before;
    };
    assert('the branch is checked', await isChecked('green'));
    assert('the same tree is not checked again', !(await isChecked('the same tree')));
    write(root, { 'new.txt': 'a\n' });
    assert('an untracked file is checked', await isChecked('an untracked file'));
    assert('the index stays as it was', git(root, ['status', '--porcelain']) === '?? new.txt');
    commit(root, 'the same files');
    assert('committing them changes nothing', !(await isChecked('a commit of the same tree')));
    git(root, ['fetch', '-q', 'origin']);
    git(root, ['checkout', '-q', '-b', 'chore/other', 'origin/develop']);
    assert("develop's own tree is not checked", !(await isChecked('no changes')));
    write(root, { 'other.txt': 'a\n' });
    assert('a new branch is checked', await isChecked('a new branch'));
    write(origin, { 'develop.txt': 'b\n' });
    commit(origin, 'third');
    write(root, { 'other.txt': 'b\n' });
    assert('a change is checked', await isChecked('a change'));
    assert(
      'origin/develop is fetched first',
      git(root, ['rev-parse', 'origin/develop']) === git(origin, ['rev-parse', 'develop'])
    );
  },
  async () => {
    const answer = { status: 3, output: '✓ a (1 s)\n\nNot checked, the deadline:\n  - tests\n' };
    const { root } = fixture({ answer });
    const expected = { status: 0, has: ['not everything was checked', 'tests'], lacks: ['✓ a'] };
    expect('the check runs out of time', await hook(root), expected);
    expect('and is not run again', await hook(root), { status: 0, isSilent: true });
    assert('one run', runsOf(root) === 1);
    write(root, { 'check.json': JSON.stringify({ status: 2, output: 'check: no merge base\n' }) });
    write(root, { 'new.txt': 'a\n' });
    expect('the check cannot run', await hook(root), { status: 2, has: ['no merge base'] });
    write(root, { 'check.json': JSON.stringify(answer) });
    expect('out of time after a failure', await hook(root, AGAIN), expected);
    write(root, { 'check.json': JSON.stringify(RED), 'new.txt': 'b\n' });
    expect('red after that', await hook(root, AGAIN), { status: 2, has: ['try 1 of 3'] });
  },
  async () => {
    const { origin, root } = fixture({ answer: JSON.parse(GREEN) });
    rmSync(origin, { recursive: true });
    expect('the fetch fails', await hook(root), { status: 2, has: ['git fetch', 'try 1 of 3'] });
    assert('no check without develop', runsOf(root) === 0);
  },
  async () => {
    const { root } = fixture({ isShallow: true, answer: JSON.parse(GREEN) });
    assert('the clone is shallow', git(root, ['rev-parse', '--is-shallow-repository']) === 'true');
    expect('a shallow clone', await hook(root), { status: 0, isSilent: true });
    assert('it has a merge base', git(root, ['merge-base', 'HEAD', 'origin/develop']) !== '');
    expect('and passed', await hook(root), { status: 0, isSilent: true });
    assert('it is checked once', runsOf(root) === 1);
  },
  async () => {
    const { root } = fixture({ answer: { sleeps: true } });
    const result = await hook(root, {}, { args: ['--limit', '3'] });
    expect('a check that does not end', result, { status: 2, has: ['did not end in 3 s'] });
    const pid = Number(readFileSync(path.join(root, 'slow.pid'), 'utf8'));
    assert('nothing is left running', !(await isAlive(pid)));
  },
  async () => {
    const { root } = fixture();
    const start = source => hook(root, { hook_event_name: 'SessionStart', source });
    expect('SessionStart', await start('startup'), { status: 0, isSilent: true });
    const log = () => readFileSync(path.join(root, 'setup.log'), 'utf8');
    assert('it sets up the hooks and the rest', log() === 'hooks --hooks-only\npackages\n');
    expect('a compaction', await start('compact'), { status: 0, isSilent: true });
    assert('a compaction sets nothing up', log() === 'hooks --hooks-only\npackages\n');
    write(root, { 'setup-fails': '' });
    expect('a setup that fails', await start('resume'), {
      status: 0,
      has: ['not ready', 'cloud-setup.sh', 'gitleaks is missing'],
    });
  },
  async () => {
    const { origin, root } = fixture({ isShallow: true });
    const start = { hook_event_name: 'SessionStart', source: 'startup' };
    const hasBase = () => {
      try {
        return git(root, ['merge-base', 'HEAD', 'origin/develop']) !== '';
      } catch {
        return false;
      }
    };
    assert('a new clone has no merge base', !hasBase());
    expect('SessionStart, shallow', await hook(root, start), { status: 0, isSilent: true });
    assert('it brings develop', hasBase());
    rmSync(origin, { recursive: true });
    expect('SessionStart with no origin', await hook(root, start), {
      status: 0,
      has: ['not ready', 'git fetch of origin/develop failed'],
      lacks: ['cloud-setup.sh'],
    });
    const log = readFileSync(path.join(root, 'setup.log'), 'utf8');
    assert('and sets the rest up', log === 'hooks --hooks-only\npackages\n'.repeat(2));
  },
  async () => {
    const { origin, root } = fixture({ isShallow: true });
    const start = () => hook(root, { hook_event_name: 'SessionStart', source: 'startup' });
    const silent = { status: 0, isSilent: true };
    git(origin, ['checkout', '-q', 'chore/branch']);
    write(origin, { 'branch.txt': 'b\n' });
    commit(origin, 'newer');
    const old = git(root, ['rev-parse', 'HEAD']);
    expect('an old copy of the branch', await start(), {
      status: 0,
      has: ['not ready', '1 commit(s) behind origin/chore/branch', 'merge --ff-only'],
    });
    assert('it does not move the branch', git(root, ['rev-parse', 'HEAD']) === old);
    git(root, ['merge', '-q', '--ff-only', 'origin/chore/branch']);
    expect('the branch up to date', await start(), silent);
    write(root, { 'mine.txt': 'a\n' });
    commit(root, 'mine');
    expect('a commit not pushed', await start(), silent);
    write(origin, { 'branch.txt': 'c\n' });
    commit(origin, 'newest');
    expect('the two went apart', await start(), {
      status: 0,
      has: ['1 commit(s) behind', '1 ahead', 'tell the user'],
      lacks: ['--ff-only'],
    });
    git(root, ['checkout', '-q', '-b', 'chore/new', 'origin/develop~1']);
    expect('a new branch on an old develop', await start(), {
      status: 0,
      has: ['1 commit(s) behind origin/develop', '--ff-only'],
    });
    write(root, { 'mine.txt': 'b\n' });
    commit(root, 'mine on new');
    expect('a new branch with its own work', await start(), silent);
  },
];

if (!existsSync(HOOK)) {
  console.error(`✗ cloud-check: ${path.relative(ROOT, HOOK)} does not exist`);
  process.exit(1);
}
try {
  await Promise.all(CASES.map(test => test()));
} finally {
  for (const dir of temps) rmSync(dir, { recursive: true, force: true });
}

if (failures.length > 0) {
  console.error(`✗ cloud-check: ${failures.length} of ${cases} assertions failed\n`);
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}
console.log(`✓ cloud-check: ${cases} assertions passed`);
