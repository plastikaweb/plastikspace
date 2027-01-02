#!/usr/bin/env node
/**
 * META-92: whether Claude Code may edit a file, given the folder its session works in. Each task
 * is programmed in its own worktree, and the main checkout stays on develop, so this refuses:
 * - a file of the main checkout, whatever checkout the session works in;
 * - a file of a worktree, when the session works in another checkout.
 *
 * It lets through what is outside this repository, what git ignores, and everything in a cloud
 * session, which works in the main checkout of a clone of its own.
 *
 * Usage, from .claude/hooks/guard.sh:
 *   node tools/scripts/worktree-guard.cjs <file> <folder of the session>
 * It prints why the edit is refused, or nothing. With no folder it refuses nothing.
 *
 * Test: yarn worktree-guard:test. Docs: documentation/claude-code.md, "Parallel tasks".
 */

const fs = require('fs');
const path = require('path');
const { checkoutOf, checkoutOfFile, git } = require('./checkout.cjs');

const DOCS = 'documentation/claude-code.md, "Parallel tasks"';
const NO_DETOUR = 'Do not write the file from the terminal instead.';

/**
 * Says why an edit is refused.
 * @param {string} file File to edit.
 * @param {string} cwd Folder the session works in.
 * @returns {string} The reason; empty when the edit may go on.
 */
function refusal(file, cwd) {
  if (!file || !cwd || process.env.CLAUDE_CODE_REMOTE === 'true') return '';
  const target = path.resolve(cwd, file);
  const owner = checkoutOfFile(target);
  // From the checkout of the file: the main one ignores every file of the worktrees inside it.
  if (!owner || git(owner.root, ['check-ignore', '-q', target]).isOk) return '';
  const session = fs.existsSync(cwd) ? checkoutOf(cwd) : null;
  if (session && !session.isMain && session.root !== owner.root) {
    return `${target} is in another checkout, and this session works in ${session.root}. Edit the copy of that worktree. ${NO_DETOUR} See ${DOCS}.`;
  }
  if (owner.isMain) {
    return `the main checkout stays on develop, and each task is programmed in its own worktree. Propose one to the user, to open in its own window with its own session. If the user asked this session to do the work, create the worktree and enter it with EnterWorktree. ${NO_DETOUR} See ${DOCS}.`;
  }
  if (session?.isMain) {
    return `${target} is in the worktree ${owner.root}, and this session works in the main checkout. Leave it to the session of that worktree, or enter it with EnterWorktree if the user asked this session to work there. ${NO_DETOUR} See ${DOCS}.`;
  }

  return '';
}

const [file, cwd] = process.argv.slice(2);
const reason = refusal(file, cwd);
if (reason) console.log(reason);
