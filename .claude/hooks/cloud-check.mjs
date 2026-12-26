#!/usr/bin/env node
/**
 * META-60 — Claude Code hook: a cloud session installs itself and ends its work on a green check.
 *
 * Only in a cloud session (CLAUDE_CODE_REMOTE is `true`): anywhere else it exits 0 at once, and
 * stop-check.mjs does the work. That one compares with HEAD and blocks once; a cloud session
 * commits as it goes and nobody watches it, so this one checks the whole branch and insists.
 *
 * SessionStart (a new or resumed session): origin/develop with its history, since the clone is
 * shallow and holds one branch, and `yarn check` and the pre-push compare with it; the git hooks
 * (worktree-setup.cjs --hooks-only) and tools/scripts/cloud-setup.sh. It also says when the branch
 * is behind GitHub: the platform keeps a copy of the machine, and a session can start on the commit
 * the copy had. This event cannot block, so what failed is printed, and Claude reads it.
 *
 * Stop: fetches origin/develop and runs tools/scripts/check.cjs (`yarn check`).
 *   - It fails, or cannot run, or the fetch fails: exit 2 with the summary on stderr, and Claude
 *     goes on working. After MAX_TRIES in a row the turn may end, and the user is told that the
 *     branch is still red. The count starts again when the check passes and at each new prompt.
 *     The platform's own Stop hook asks for a commit and a push at the same time, so the message
 *     says to fix first.
 *   - Its deadline expires (exit 3): the turn ends, since a second run would not get further, and
 *     the user is told what was not checked.
 *   - A tree that passed already, or that is the same as develop's, is not checked again.
 *
 * Time: check.cjs stops itself at 180 s, this hook at LIMIT_S, and settings.json gives it 300 s.
 * Claude Code ends the turn in silence when a hook runs out of its time, so this one ends first.
 *
 * State: `git rev-parse --git-path claude-cloud-check`, one file per session.
 * Test: yarn cloud-check:test. `--limit <seconds>` replaces LIMIT_S there.
 */
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const MAX_TRIES = 3;
const LIMIT_S = 240;
const FETCH_LIMIT_S = 45;
/** Longer than check.cjs takes to stop what it started (3 s). */
const GRACE_MS = 5000;
const MAX_HEAD_CHARS = 7000;
const MAX_TAIL_CHARS = 2000;

const git = (cwd, args, env = {}) => {
  const result = spawnSync('git', args, {
    cwd,
    encoding: 'utf8',
    env: { ...process.env, ...env },
    maxBuffer: 64 * 1024 * 1024,
  });
  if (result.status !== 0) throw new Error(`git ${args[0]}: ${(result.stderr ?? '').trim()}`);

  return result.stdout.trim();
};

/** The output of git, or an empty string when it fails. */
const tryGit = (cwd, args) => {
  try {
    return git(cwd, args);
  } catch {
    return '';
  }
};

/** Runs a command; past its limit, stops it and everything in its process group. */
const run = (command, args, cwd, limitMs) =>
  new Promise(resolve => {
    const child = spawn(command, args, { cwd, detached: true, stdio: ['ignore', 'pipe', 'pipe'] });
    let output = '';
    let isExpired = false;
    for (const stream of [child.stdout, child.stderr])
      stream.setEncoding('utf8').on('data', text => (output += text));
    const signal = name => {
      try {
        process.kill(-child.pid, name);
      } catch {
        // It has ended already.
      }
    };
    const timers = [
      setTimeout(
        () => {
          isExpired = true;
          signal('SIGTERM');
          timers.push(
            setTimeout(() => {
              signal('SIGKILL');
              child.stdout.destroy();
              child.stderr.destroy();
            }, GRACE_MS)
          );
        },
        Math.max(limitMs, 0)
      ),
    ];
    const end = status => {
      timers.forEach(clearTimeout);
      resolve({ status, output, isExpired });
    };
    child.on('error', error => {
      output += error.message;
      end(-1);
    });
    child.on('close', end);
  });

/** What check.cjs says at the end: its failures and its last line, without the progress. */
const summaryOf = output => {
  const start = output.search(/\n\n(?:✗|Not checked)/);
  const text = (start === -1 ? output : output.slice(start)).trim();
  if (text.length <= MAX_HEAD_CHARS + MAX_TAIL_CHARS) return text;

  return `${text.slice(0, MAX_HEAD_CHARS)}\n…\n${text.slice(-MAX_TAIL_CHARS)}`;
};

/** The tree a commit of everything on disk would have, untracked files included. */
const workingTree = (root, stateDir) => {
  const index = path.join(stateDir, `index-${process.pid}`);
  const env = { GIT_INDEX_FILE: index };
  try {
    const current = path.resolve(root, git(root, ['rev-parse', '--git-path', 'index']));
    if (fs.existsSync(current)) fs.copyFileSync(current, index);
    git(root, ['add', '-A'], env);

    return git(root, ['write-tree'], env);
  } finally {
    fs.rmSync(index, { force: true });
  }
};

const mergeBase = root => tryGit(root, ['merge-base', 'HEAD', 'origin/develop']);

/** Brings origin/develop with its history: an empty string, or why it could not. */
const fetchDevelop = async (root, limitMs) => {
  const isShallow = tryGit(root, ['rev-parse', '--is-shallow-repository']) === 'true';
  const { status, output, isExpired } = await run(
    'git',
    [
      'fetch',
      '--quiet',
      '--no-tags',
      ...(isShallow ? ['--unshallow'] : []),
      'origin',
      '+refs/heads/develop:refs/remotes/origin/develop',
    ],
    root,
    Math.min(FETCH_LIMIT_S * 1000, limitMs)
  );
  if (status === 0 && !isExpired) return '';

  return `git fetch of origin/develop ${isExpired ? 'did not end in time' : 'failed'}, so there is nothing to compare the branch with.\n${output.trim()}`;
};

/** Says that HEAD is behind its branch on GitHub, or a new branch behind develop; or nothing. */
const behindProblem = async (root, limitMs) => {
  const deadline = Date.now() + Math.min(FETCH_LIMIT_S * 1000, limitMs);
  const branch = tryGit(root, ['symbolic-ref', '--quiet', '--short', 'HEAD']);
  const ref = `refs/heads/${branch}`;
  const ask = args => run('git', args, root, deadline - Date.now());
  // --exit-code: 2 when GitHub has no such branch.
  let asked = { status: 2 };
  if (branch !== '') asked = await ask(['ls-remote', '--exit-code', 'origin', ref]);
  const isPushed = asked.status !== 2;
  if (asked.status === 0)
    asked = await ask([
      'fetch',
      '--quiet',
      '--no-tags',
      'origin',
      `+${ref}:refs/remotes/origin/${branch}`,
    ]);
  if (isPushed && asked.status !== 0)
    return `git could not compare ${branch} with GitHub, so it may be behind.\n${asked.output.trim()}`;

  const target = isPushed ? `origin/${branch}` : 'origin/develop';
  const count = range => Number(tryGit(root, ['rev-list', '--count', range]));
  const behind = count(`HEAD..${target}`);
  const ahead = count(`${target}..HEAD`);
  // A new branch with commits of its own may well be behind develop: the machine is not at fault.
  if (behind === 0 || (!isPushed && ahead > 0)) return '';
  const place = `HEAD is ${behind} commit(s) behind ${target}`;
  if (ahead > 0) return `${place} and ${ahead} ahead: tell the user before you change anything.`;

  return `${place}, so this is old code, hooks included. Run \`git merge --ff-only ${target}\`, then \`bash tools/scripts/cloud-setup.sh\`.`;
};

const readState = file => {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return {};
  }
};

const onSessionStart = async (root, source, limitMs) => {
  // After /clear and a compaction the machine is the same one.
  if (source === 'clear' || source === 'compact') return { code: 0 };
  const deadline = Date.now() + limitMs;
  const fetchProblem = await fetchDevelop(root, limitMs);
  const problems = [fetchProblem || (await behindProblem(root, limitMs))].filter(Boolean);
  for (const [name, command, args] of [
    ['git hooks', process.execPath, ['tools/scripts/worktree-setup.cjs', '--hooks-only']],
    ['setup', 'bash', ['tools/scripts/cloud-setup.sh']],
  ]) {
    const { status, output, isExpired } = await run(command, args, root, deadline - Date.now());
    if (status === 0 && !isExpired) continue;
    const reason = isExpired ? 'did not end in time' : `exit ${status}`;
    problems.push(`${name} (${args.join(' ')}): ${reason}\n${summaryOf(output)}`);
  }
  if (problems.length === 0) return { code: 0 };

  return {
    code: 0,
    stdout: `cloud-check (META-60): this session is not ready. Fix it before any other work, or tell the user what is missing; do not skip the git hooks.\n\n${problems.join('\n\n')}`,
  };
};

/** Checks the branch: null when there is nothing to check, or what check.cjs left. */
const checkBranch = async (root, stateDir, state, limitMs) => {
  const deadline = Date.now() + limitMs;
  const tree = workingTree(root, stateDir);
  const base = mergeBase(root);
  const isUntouched = base !== '' && tree === tryGit(root, ['rev-parse', `${base}^{tree}`]);
  if (isUntouched || (base !== '' && state.checked === `${tree}:${base}`)) return null;

  const fetchProblem = await fetchDevelop(root, limitMs);
  if (fetchProblem !== '') return { status: 2, text: fetchProblem };
  const { status, output, isExpired } = await run(
    process.execPath,
    ['tools/scripts/check.cjs'],
    root,
    deadline - Date.now()
  );
  if (isExpired)
    return {
      status: 2,
      text: `check.cjs did not end in ${limitMs / 1000} s and was stopped.\n${summaryOf(output)}`,
    };
  if (status === 0 || status === 3) state.checked = `${tree}:${mergeBase(root)}`;

  return { status, text: summaryOf(output) };
};

const onStop = async (root, input, limitMs) => {
  const stateDir = path.resolve(root, git(root, ['rev-parse', '--git-path', 'claude-cloud-check']));
  const name = String(input.session_id).replace(/[^\w-]/g, '_');
  const stateFile = path.join(stateDir, `${name}.json`);
  fs.mkdirSync(stateDir, { recursive: true });
  const state = readState(stateFile);
  // False on the first stop after a prompt: true only while a Stop hook keeps the turn open.
  if (!input.stop_hook_active) state.tries = 0;

  const result = await checkBranch(root, stateDir, state, limitMs);
  const isGreen = result === null || result.status === 0 || result.status === 3;
  state.tries = isGreen ? 0 : (state.tries ?? 0) + 1;
  fs.writeFileSync(stateFile, JSON.stringify(state));

  if (result?.status === 3)
    return { code: 0, message: `cloud-check: not everything was checked.\n${result.text}` };
  if (isGreen) return { code: 0 };
  if (state.tries > MAX_TRIES)
    return {
      code: 0,
      message: `cloud-check: still red after ${MAX_TRIES} tries, left to you.\n${result.text}`,
    };

  return {
    code: 2,
    stderr: `cloud-check (META-60), try ${state.tries} of ${MAX_TRIES}: the branch would not pass CI. Fix the cause before you end the turn, and before any commit or push, even if another hook asks for one; do not silence a check (eslint-disable, @ts-ignore, .skip). \`yarn check\` runs it again. If it cannot be fixed here, say so in your answer.\n\n${result.text}`,
  };
};

const main = async () => {
  if (process.env.CLAUDE_CODE_REMOTE !== 'true') return { code: 0 };
  const input = JSON.parse(fs.readFileSync(0, 'utf8') || '{}');
  const root = tryGit(input.cwd || process.cwd(), ['rev-parse', '--show-toplevel']);
  if (root === '' || !fs.existsSync(path.join(root, 'tools/scripts/check.cjs'))) return { code: 0 };
  const limitAt = process.argv.indexOf('--limit');
  const limitMs = (limitAt === -1 ? LIMIT_S : Number(process.argv[limitAt + 1])) * 1000;

  if (input.hook_event_name === 'SessionStart') return onSessionStart(root, input.source, limitMs);
  if (input.hook_event_name === 'Stop') return onStop(root, input, limitMs);

  return { code: 0 };
};

main()
  .then(({ code, message, stdout, stderr }) => {
    if (message) process.stdout.write(`${JSON.stringify({ systemMessage: message })}\n`);
    if (stdout) process.stdout.write(`${stdout}\n`);
    if (stderr) process.stderr.write(`${stderr}\n`);
    process.exitCode = code;
  })
  .catch(error => {
    process.stderr.write(`cloud-check crashed: ${error.stack ?? error}\n`);
    process.exitCode = 1;
  });
