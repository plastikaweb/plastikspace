/**
 * META-92: which checkout of this repository a folder is in, the main one or a worktree, for the
 * Claude Code hooks that keep each task in its own worktree (worktree-guard.cjs, session-task.cjs).
 */

const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

/**
 * Runs git.
 * @param {string} cwd Folder to run it in.
 * @param {string[]} args Arguments.
 * @returns {{ isOk: boolean, out: string }} Whether it exited with 0, and what it printed.
 */
function git(cwd, args) {
  const { status, stdout } = spawnSync('git', args, { cwd, encoding: 'utf8' });

  return { isOk: status === 0, out: (stdout ?? '').trim() };
}

function readCheckout(folder) {
  const options = ['--show-toplevel', '--git-dir', '--git-common-dir'];
  const { isOk, out } = git(folder, ['rev-parse', '--path-format=absolute', ...options]);
  if (!isOk) return null;
  const [root, gitDir, commonDir] = out.split('\n').map(found => fs.realpathSync(found));

  return { root, commonDir, isMain: gitDir === commonDir };
}

/**
 * Finds the checkout of a folder by asking git: the worktrees are inside the main checkout, so
 * the path alone does not tell them apart.
 * @param {string} folder Folder, which has to exist.
 * @returns {{ root: string, isMain: boolean } | null} The checkout; null when the folder is in no
 *   checkout of this repository.
 */
function checkoutOf(folder) {
  const found = readCheckout(folder);
  if (!found || found.commonDir !== readCheckout(__dirname)?.commonDir) return null;

  return { root: found.root, isMain: found.isMain };
}

/**
 * Finds the checkout of a file that may not exist yet, nor its folder.
 * @param {string} file Absolute path.
 * @returns {{ root: string, isMain: boolean } | null} As `checkoutOf`.
 */
function checkoutOfFile(file) {
  let folder = path.dirname(file);
  while (!fs.existsSync(folder) && folder !== path.dirname(folder)) folder = path.dirname(folder);

  return checkoutOf(folder);
}

/**
 * Whether the branch of a worktree is already in `develop`. A new branch with no commits is also
 * an ancestor of `develop`, but its commit is one that `develop` itself went through; the last
 * commit of a merged branch came in from the side. It reads `origin/develop` as of the last fetch,
 * and does not see a branch merged by squash or rebase.
 * @param {string} root Root of the worktree.
 * @returns {boolean} True when it was merged.
 */
function isMerged(root) {
  const head = git(root, ['rev-parse', 'HEAD']);
  if (!head.isOk || !git(root, ['merge-base', '--is-ancestor', 'HEAD', 'origin/develop']).isOk) {
    return false;
  }
  const own = git(root, ['rev-list', '--first-parent', 'origin/develop']);

  return own.isOk && !own.out.split('\n').includes(head.out);
}

module.exports = { checkoutOf, checkoutOfFile, git, isMerged };
