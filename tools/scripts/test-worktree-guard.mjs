#!/usr/bin/env node
/**
 * META-92: tools/scripts/worktree-guard.cjs, which refuses the edits of Claude Code outside the
 * worktree of its session.
 *
 * The cases run a copy of the script in a throwaway git repository with two worktrees inside its
 * main checkout, under an ignored folder, as `.claude/worktrees` is here.
 *
 * Run: yarn worktree-guard:test (CI: yarn check).
 * WORKTREE_GUARD_SCRIPT=<path> and CHECKOUT_SCRIPT=<path> run the cases against other copies of
 * the script and of checkout.cjs (mutation runs).
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const SCRIPTS = import.meta.dirname;
const SCRIPT = process.env.WORKTREE_GUARD_SCRIPT ?? path.join(SCRIPTS, 'worktree-guard.cjs');
const CHECKOUT = process.env.CHECKOUT_SCRIPT ?? path.join(SCRIPTS, 'checkout.cjs');
const ENV = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' };
for (const name of Object.keys(ENV)) {
  if (/^GIT_(?!CONFIG)|^CLAUDE_CODE_REMOTE$/.test(name)) delete ENV[name];
}

const failures = [];
let passed = 0;

const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'worktree-guard-')));
const main = path.join(dir, 'repo');
const one = path.join(main, '.claude/worktrees/one');
const two = path.join(main, '.claude/worktrees/two');
const other = path.join(dir, 'other-repo');

function git(cwd, ...args) {
  const identity = ['-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid'];
  const { status, stderr } = spawnSync('git', [...identity, ...args], {
    cwd,
    env: ENV,
    encoding: 'utf8',
  });
  if (status !== 0) throw new Error(`git ${args.join(' ')} failed: ${stderr}`);
}

/**
 * Checks one edit.
 * @param {string} name What the case shows.
 * @param {string} file File to edit.
 * @param {string} cwd Folder the session works in.
 * @param {string} expected Text that the reason has; empty when the edit may go on.
 * @param {object} [env] Environment variables to add.
 */
function expectEdit(name, file, cwd, expected, env = {}) {
  const { status, stdout, stderr } = spawnSync(
    process.execPath,
    [path.join(main, 'tools/scripts/worktree-guard.cjs'), file, cwd],
    { env: { ...ENV, ...env }, encoding: 'utf8', timeout: 10_000 }
  );
  const isRight = expected ? stdout.includes(expected) : stdout === '';
  if (status === 0 && stderr === '' && isRight) passed += 1;
  else failures.push(`${name}: ${JSON.stringify({ status, stdout, stderr })}`);
}

try {
  fs.mkdirSync(path.join(main, 'tools/scripts'), { recursive: true });
  fs.copyFileSync(SCRIPT, path.join(main, 'tools/scripts/worktree-guard.cjs'));
  fs.copyFileSync(CHECKOUT, path.join(main, 'tools/scripts/checkout.cjs'));
  fs.writeFileSync(path.join(main, '.gitignore'), '.claude/worktrees\n.env\n');
  fs.writeFileSync(path.join(main, 'a.ts'), '');
  git(main, 'init', '-q', '-b', 'develop');
  git(main, 'add', '-A');
  git(main, 'commit', '-q', '-m', 'fixture');
  git(main, 'worktree', 'add', '-q', '-b', 'one', one);
  git(main, 'worktree', 'add', '-q', '-b', 'two', two);
  fs.mkdirSync(other);
  git(other, 'init', '-q');

  const STAYS = 'the main checkout stays on develop';
  expectEdit('main from main', path.join(main, 'a.ts'), main, STAYS);
  expectEdit('a new file in a new folder of main', path.join(main, 'x/y/b.ts'), main, STAYS);
  expectEdit('a relative path', 'a.ts', main, STAYS);
  expectEdit('main from a folder outside the repository', path.join(main, 'a.ts'), dir, STAYS);
  expectEdit('main from a folder that is gone', path.join(main, 'a.ts'), `${dir}/gone`, STAYS);
  expectEdit('main from a worktree', path.join(main, 'a.ts'), one, `works in ${one}`);
  expectEdit('a worktree from another', path.join(two, 'a.ts'), one, `works in ${one}`);
  expectEdit('a worktree from main', path.join(one, 'a.ts'), main, `in the worktree ${one}`);

  expectEdit('its own worktree', path.join(one, 'a.ts'), one, '');
  expectEdit('from a folder of it', path.join(one, 'a.ts'), path.join(one, 'tools'), '');
  expectEdit('a new file in a new folder of it', path.join(one, 'x/y/b.ts'), one, '');
  expectEdit('a worktree from outside the repository', path.join(one, 'a.ts'), dir, '');
  expectEdit('an ignored file of main', path.join(main, '.env'), main, '');
  expectEdit('a file outside the repository', path.join(dir, 'notes.md'), main, '');
  expectEdit('a file of another repository', path.join(other, 'a.ts'), main, '');
  expectEdit('no folder of the session', path.join(main, 'a.ts'), '', '');
  expectEdit('a cloud session', path.join(main, 'a.ts'), main, '', { CLAUDE_CODE_REMOTE: 'true' });
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}

for (const failure of failures) console.error(`✗ ${failure}`);
console.log(`worktree-guard: ${passed} passed, ${failures.length} failed`);
process.exitCode = failures.length ? 1 : 0;
