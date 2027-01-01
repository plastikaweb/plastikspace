#!/usr/bin/env node
/**
 * META-48: the risk lanes (tools/risk-lanes.json), their reader (tools/scripts/risk-lanes.mjs)
 * and the report of .claude/hooks/stop-check.mjs.
 *
 * - The map of the repository: paths of each lane and exception, every pattern still holds a file,
 *   and no accessibility spec lists a known violation of its own.
 * - A map that does not read as one is refused; the highest lane wins and the floor holds.
 * - The reader over a throwaway repository: new files, links, case, worktrees (one inside the
 *   checkout too), the git config, files outside the repository, a corrupt map, a map without its
 *   own entry and `--base`.
 * - The Stop report: it names lanes 2 and 3 once per branch and what the cap left out at a later
 *   stop, survives a lowered map, a deleted or renamed file, a base without a map and a broken
 *   reader, reads both maps in a worktree, and on a blocked stop reaches Claude and then the user.
 *
 * Run: yarn risk-lanes:test (CI: the Lint Affected step of .github/workflows/ci.yml).
 * STOP_CHECK_UNDER_TEST=<path> runs the Stop cases against another copy of the hook.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { globToRegExp, laneOf, laneOfFile, MAP_PATH, parseMap, readMap } from './risk-lanes.mjs';

const ROOT = path.resolve(import.meta.dirname, '../..');
const STOP_CHECK =
  process.env.STOP_CHECK_UNDER_TEST ?? path.join(ROOT, '.claude/hooks/stop-check.mjs');
// Without CLAUDE_CODE_REMOTE: a cloud session runs this test too, and stop-check.mjs does nothing
// where it is `true` (META-60).
const GIT_ENV = {
  ...Object.fromEntries(
    Object.entries(process.env).filter(
      ([key]) => !key.startsWith('GIT_') && key !== 'CLAUDE_CODE_REMOTE'
    )
  ),
  GIT_CONFIG_GLOBAL: '/dev/null',
  GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'Fixture',
  GIT_AUTHOR_EMAIL: 'fixture@example.invalid',
  GIT_COMMITTER_NAME: 'Fixture',
  GIT_COMMITTER_EMAIL: 'fixture@example.invalid',
};
const CASES = {
  3: [
    'apps/eco-pocketbase/pocketbase/pb_schema.json',
    'apps/eco-pocketbase/pocketbase/pb_hooks/orders.pb.js',
    'apps/eco-pocketbase/pocketbase/pb_migrations/1_init.js',
    'apps/tracker-pocketbase/pocketbase/pb_schema.json',
    'apps/tracker-pocketbase/pocketbase/pb_hooks/expenses.pb.js',
    'apps/tracker-pocketbase/scripts/sync-schema.js',
    '.claude/hooks/commit-msg-check.mjs',
    '.claude/settings.local.json',
    '.claude/agents/audit-lens.md',
    '.claude/skills/task-audit',
    '.agents/skills/task-audit/SKILL.md',
    '.husky/pre-push',
    '.git/husky-dispatch/pre-push',
    '.git/config',
    '.git/config.worktree',
    '.git/worktrees/x/config.worktree',
    'tools/scripts/check-commit-refs.cjs',
    'tools/audit-baseline.json',
    'lint-staged.config.mjs',
    'commitlint.config.cjs',
    'apps/eco-a11y-e2e/src/support/known-violations.ts',
    'apps/tracker-a11y-e2e/playwright.config.mts',
    'libs/shared/util/a11y-audit/src/audit.ts',
    'apps/nasa-images/.pa11yci.json',
    'apps/eco-pocketbase/scripts/sync-pocketbase-schema.js',
    'apps/eco-store/scripts/generate-cf-headers.cjs',
    '.github/workflows/ci.yml',
    'apps/eco-store/wrangler.jsonc',
    'apps/eco-store/project.json',
    'apps/eco-store/.env',
    '.env.local',
    'apps/llecoop-firebase/firestore.rules',
    'yarn.lock',
    '.vscode/mcp.json',
    'APPS/ECO-STORE/WRANGLER.JSONC',
  ],
  2: [
    'libs/core/util/api-http/src/index.ts',
    'libs/shared/auth/data-access/src/index.ts',
    'libs/eco/styles/src/_eco_tokens.css',
    'tools/generators/new-lib/generator.cjs',
    'tsconfig.base.json',
    'package.json',
    '.prettierrc',
  ],
  1: [
    'apps/eco-store/src/app/app.config.ts',
    'apps/eco-admin/project.json',
    'libs/eco-store/cart/data-access/src/index.ts',
    'libs/tracker/util/src/index.ts',
    'CHANGELOG.md',
    'libs/core/util/api-http/README.md',
    'libs/core/util/api-http/src/lib/api-http.service.spec.ts',
    'tools/feature-map.json',
  ],
};
// A small map that reads well and holds none of the files the cases touch.
const RULE = { lane: 2, label: 'x', requires: 'y', paths: ['a/**'] };

const failures = [];
let passed = 0;

/**
 * Records one check.
 * @param {string} name The case name.
 * @param {unknown} actual What happened.
 * @param {unknown} expected What should have.
 */
function check(name, actual, expected) {
  if (actual === expected) {
    passed++;
    console.log(`✓ ${name}`);
  } else {
    failures.push(
      `${name}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual ?? null)}`
    );
  }
}

/**
 * Records one check of a text against a pattern.
 * @param {string} name The case name.
 * @param {string} text The text.
 * @param {RegExp} pattern What it must hold.
 */
function holds(name, text, pattern) {
  if (pattern.test(text)) {
    passed++;
    console.log(`✓ ${name}`);
  } else {
    failures.push(`${name}: ${pattern} not found in:\n    ${text || '(nothing)'}`);
  }
}

const read = file => fs.readFileSync(path.join(ROOT, file), 'utf8');
const LANES = {
  [MAP_PATH]: read(MAP_PATH),
  'tools/scripts/risk-lanes.mjs': read('tools/scripts/risk-lanes.mjs'),
};

const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'risk-lanes-'));

const write = (root, file, text = '') => {
  const target = path.join(root, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, text);
};
const git = (root, ...args) => {
  const result = spawnSync('git', ['-C', root, ...args], { encoding: 'utf8', env: GIT_ENV });
  if (result.status !== 0) throw new Error(`git ${args.join(' ')}: ${result.stderr}`);

  return result.stdout;
};
const repository = (name, files) => {
  const root = path.join(temp, name);
  fs.mkdirSync(root);
  git(root, 'init', '-q', '-b', 'develop');
  for (const [file, text] of Object.entries(files)) write(root, file, text);
  git(root, 'add', '-A');
  git(root, 'commit', '-q', '-m', 'base');

  return root;
};
const reader = (root, ...args) => {
  const script = path.join(root, 'tools/scripts/risk-lanes.mjs');
  const result = spawnSync(process.execPath, [script, ...args], { encoding: 'utf8', env: GIT_ENV });

  return { status: result.status, out: result.stdout.trim() };
};

/** The map of the repository itself. */
function checkRepositoryMap() {
  const rules = readMap(ROOT);
  for (const [lane, files] of Object.entries(CASES))
    for (const file of files)
      check(`lane ${lane}  ${file}`, laneOf(file, rules).lane, Number(lane));
  const linked = path.join(ROOT, '.claude/skills/task-audit/SKILL.md');
  check('lane 3 through the link of a skill', laneOfFile(linked, () => rules).lane, 3);

  // A pattern that holds no file is a rename the map missed.
  const listed = git(ROOT, 'ls-files', '--cached', '--others', '--exclude-standard').split('\n');
  const expand = glob => {
    const brace = /\{([^{}]*)\}/.exec(glob);
    if (!brace) return [glob];

    return brace[1].split(',').flatMap(option => expand(glob.replace(brace[0], option)));
  };
  const idle = JSON.parse(read(MAP_PATH))
    .rules.flatMap(rule => [...rule.paths, ...(rule.except ?? [])])
    .flatMap(expand)
    // Neither is in a checkout: git's own folder and the migrations PocketBase writes.
    .filter(glob => !glob.startsWith('.git/') && !glob.includes('pb_migrations'))
    .filter(glob => !listed.some(file => globToRegExp(glob).test(file)));
  check('every pattern of the map holds a file', idle.join(', '), '');

  // The tracker has no list of known violations: what its suite finds is fixed (BAS-07).
  const suites = {
    'apps/eco-a11y-e2e/src': name => name.endsWith('.spec.ts'),
    'apps/tracker-a11y-e2e/src': name => name.endsWith('.ts'),
  };
  for (const [folder, isRead] of Object.entries(suites)) {
    const files = fs.readdirSync(path.join(ROOT, folder), { recursive: true }).filter(isRead);
    const listing = files.filter(name => /\brule:/.test(read(`${folder}/${name}`)));
    check(`${folder}: there are files to read`, files.length > 0, true);
    check(`${folder}: no file lists a known violation`, listing.join(', '), '');
  }
}

/** Maps that must be refused. */
function checkBrokenMaps() {
  const withRule = change => JSON.stringify({ rules: [{ ...RULE, ...change }] });
  const broken = {
    'text that is not JSON': '{',
    'no rules': '{"rules":[]}',
    'a lane 1 rule': withRule({ lane: 1 }),
    'a lane 4 rule': withRule({ lane: 4 }),
    'a rule without paths': withRule({ paths: [] }),
    'a rule without what it asks': withRule({ requires: '' }),
    'an unclosed brace': withRule({ paths: ['a/{b,c'] }),
    'a pattern that is not text': withRule({ paths: [3] }),
  };
  for (const [name, text] of Object.entries(broken)) {
    let isRefused = false;
    try {
      parseMap(text);
    } catch {
      isRefused = true;
    }
    check(`a map with ${name} is refused`, isRefused, true);
  }
}

/** The highest lane wins, and the floor holds whatever the map says. */
function checkPrecedence() {
  const twice = parseMap(JSON.stringify({ rules: [RULE, { ...RULE, lane: 3 }] }));
  check('the highest lane wins, not the first rule', laneOf('a/x', twice).lane, 3);
  const bare = parseMap(JSON.stringify({ rules: [RULE] }));
  const floor = [
    MAP_PATH,
    'tools/scripts/risk-lanes.mjs',
    '.claude/hooks/guard.sh',
    '.claude/hooks/stop-check.mjs',
    '.claude/settings.local.json',
  ];
  for (const file of floor) check(`the floor holds ${file}`, laneOf(file, bare).lane, 3);
}

/** The reader, run from a copy in a throwaway repository. */
function checkReader() {
  const main = repository('main', {
    ...LANES,
    '.husky/pre-push': 'echo\n',
    '.husky/commit-msg': 'echo msg\n',
    'apps/app.ts': '',
    'libs/core/x.ts': '',
  });
  fs.symlinkSync(path.join(main, '.husky'), path.join(main, 'link-to-hooks'));
  fs.symlinkSync(path.join(main, 'apps/app.ts'), path.join(main, '.husky/link'));
  git(main, 'worktree', 'add', '-q', path.join(temp, 'sibling'), '-b', 'sibling');
  git(main, 'worktree', 'add', '-q', path.join(main, '.claude/worktrees/x'), '-b', 'nested');
  repository('other', { '.husky/pre-push': '' });
  write(temp, 'plain/.husky/pre-push');

  const verdict = file => reader(main, '--guard', path.join(temp, file)).out;
  const guarded = [
    ['a new file in a missing folder', 'main/apps/eco-pocketbase/pocketbase/pb_hooks/a.pb.js', 3],
    ['a link into .husky', 'main/link-to-hooks/pre-push', 3],
    ['a new file through a link', 'main/link-to-hooks/new', 3],
    ['a link in .husky to a lane 1 file', 'main/.husky/link', 3],
    ['another case', 'main/.HUSKY/PRE-PUSH', 3],
    ['the git config of the repository', 'main/.git/config', 3],
    ['a sibling worktree', 'sibling/.husky/pre-push', 3],
    ['a worktree inside the checkout', 'main/.claude/worktrees/x/.husky/pre-push', 3],
    ['a lane 2 file', 'main/libs/core/x.ts', 2],
    ['a lane 1 file', 'main/apps/app.ts', 1],
    ['another repository', 'other/.husky/pre-push', 1],
    ['no repository', 'plain/.husky/pre-push', 1],
  ];
  for (const [name, file, lane] of guarded)
    check(`--guard: ${name}`, verdict(file).split(' ')[0], `lane=${lane}`);
  holds('--guard: the reason names the rule', verdict('main/.husky/pre-push'), /^lane=3 .*needs /);
  holds('--guard with no path asks', reader(main, '--guard').out, /^lane=3 /);

  const map = path.join(main, MAP_PATH);
  write(main, MAP_PATH, '{ not json');
  holds('--guard: a corrupt map asks', verdict('main/apps/app.ts'), /^lane=3 .*could not be read/);
  check('--guard: a corrupt map asks nothing outside', verdict('plain/file'), 'lane=1');
  check(
    'the listing fails on a corrupt map',
    reader(main, path.join(main, 'apps/app.ts')).status,
    1
  );
  write(main, MAP_PATH, JSON.stringify({ rules: [RULE] }));
  holds('a map without its own entry leaves itself in lane 3', reader(main, map).out, /^3 /);
  write(main, MAP_PATH, LANES[MAP_PATH]);

  fs.unlinkSync(path.join(main, 'link-to-hooks'));
  fs.unlinkSync(path.join(main, '.husky/link'));
  const start = git(main, 'rev-parse', 'HEAD').trim();
  write(main, 'libs/core/x.ts', 'changed\n');
  git(main, 'commit', '-q', '-am', 'task');
  write(main, 'apps/new.ts');
  fs.rmSync(path.join(main, '.husky/pre-push'));
  git(main, 'mv', '.husky/commit-msg', 'commit-msg.off');
  const listing = reader(main, '--base', start).out;
  holds('--base: a deleted lane 3 file', listing, /^3 {2}\.husky\/pre-push$/m);
  holds('--base: a renamed lane 3 file', listing, /^3 {2}\.husky\/commit-msg$/m);
  holds('--base: a committed lane 2 file', listing, /^2 {2}libs\/core\/x\.ts$/m);
  holds('--base: an untracked lane 1 file', listing, /^1 {2}apps\/new\.ts$/m);
  holds('--base: what each lane asks for', listing, /^lane 3, .*: needs /m);
}

/** The report of the Stop hook, run from a copy in throwaway repositories. */
function checkStopReport() {
  const hook = { '.claude/hooks/stop-check.mjs': fs.readFileSync(STOP_CHECK, 'utf8') };
  // A branch off origin/develop, with the lanes in that base unless `inBase` says otherwise.
  const branch = (name, inBase = LANES) => {
    const root = repository(name, {
      'package.json': '{"name":"plastikspace"}\n',
      '.gitignore': 'node_modules/\n',
      '.husky/pre-push': 'echo\n',
      ...hook,
      ...inBase,
    });
    git(root, 'update-ref', 'refs/remotes/origin/develop', 'HEAD');
    git(root, 'switch', '-q', '-c', 'chore/task');
    for (const [file, text] of Object.entries(LANES)) write(root, file, text);

    return root;
  };
  const stop = (root, input = {}, env = {}) => {
    const script = path.join(root, '.claude/hooks/stop-check.mjs');
    const result = spawnSync(process.execPath, [script], {
      input: JSON.stringify({ hook_event_name: 'Stop', session_id: 't1', cwd: root, ...input }),
      encoding: 'utf8',
      env: { ...GIT_ENV, ...env },
    });
    const message = result.stdout ? JSON.parse(result.stdout).systemMessage : '';

    return { status: result.status, message, err: result.stderr };
  };
  const report = (root, input) => {
    const { status, message } = stop(root, input);
    // The report never blocks a stop: only a failing check does.
    if (status !== 0) failures.push(`Stop: the report blocks nothing: exit ${status}`);

    return /stop-check, risk lanes[\s\S]*/.exec(message)?.[0] ?? '';
  };

  const task = branch('task');
  check('Stop: an untouched branch reports nothing', report(task), '');
  write(task, '.husky/pre-push', 'echo changed\n');
  holds(
    'Stop: a lane 3 file, with what its lane asks for',
    report(task),
    /^- lane 3, .*\(needs .*\): \.husky\/pre-push$/m
  );
  check('Stop: the same file is not reported twice', report(task), '');
  write(task, 'libs/core/a.ts');
  holds('Stop: a new rule is reported', report(task), /^- lane 2, .*libs\/core\/a\.ts$/m);
  write(task, 'libs/core/b.ts');
  check('Stop: another file of a reported lane 2 rule is not', report(task), '');
  git(task, 'add', '-A');
  git(task, 'commit', '-q', '-m', 'task');
  write(task, '.husky/commit-msg', 'echo\n');
  const committed = report(task);
  holds('Stop: a new lane 3 file is reported', committed, /\.husky\/commit-msg/);
  holds('Stop: what the branch committed still counts', committed, /\.husky\/pre-push/);
  write(task, MAP_PATH, JSON.stringify({ rules: [RULE] }));
  const lowered = report(task);
  holds('Stop: a change to the map is named', lowered, /themselves changed.*risk-lanes\.json/);
  holds('Stop: a lowered map lowers nothing', lowered, /^- lane 3, .*\.husky\/pre-push/m);
  write(task, MAP_PATH, JSON.stringify({ rules: [RULE, RULE] }));
  holds(
    'Stop: a later change to the map is named too',
    report(task),
    /themselves changed.*risk-lanes\.json/
  );

  const removal = branch('removal');
  fs.rmSync(path.join(removal, '.husky/pre-push'));
  holds('Stop: a deleted lane 3 file', report(removal), /^- lane 3, .*\.husky\/pre-push$/m);

  const renamed = branch('renamed');
  git(renamed, 'mv', '.husky/pre-push', 'pre-push.off');
  holds('Stop: a lane 3 file renamed away', report(renamed), /^- lane 3, .*\.husky\/pre-push$/m);

  const young = branch('young', {});
  write(young, '.husky/pre-push', 'echo changed\n');
  holds('Stop: a base without a map', report(young), /^- lane 3, .*\.husky\/pre-push$/m);

  // Eight files fit a line: what it leaves out is named later, never counted as told.
  const script = number => `apps/eco-store/scripts/s${number}.cjs`;
  const capped = branch('capped');
  for (let i = 1; i <= 8; i++) write(capped, script(i));
  report(capped);
  write(capped, script(9));
  holds('Stop: the cap never hides a new lane 3 file', report(capped), /scripts\/s9\.cjs/);
  const many = branch('many');
  for (let i = 1; i <= 9; i++) write(many, script(i));
  holds('Stop: the cap names eight at once', report(many), /s8\.cjs, and 1 more/);
  holds('Stop: and the ninth at the next stop', report(many), /scripts\/s9\.cjs/);
  check('Stop: then nothing', report(many), '');

  const switched = branch('switched');
  write(switched, '.husky/pre-push', 'echo changed\n');
  report(switched);
  git(switched, 'switch', '-q', '-c', 'chore/other');
  holds(
    'Stop: another branch of the session gets its own report',
    report(switched),
    /^- lane 3, .*\.husky\/pre-push$/m
  );
  git(switched, 'switch', '-q', 'chore/task');
  check('Stop: back on the first branch, nothing new', report(switched), '');

  const behind = branch('behind');
  git(behind, 'switch', '-q', 'develop');
  write(behind, '.husky/pre-push', 'echo newer\n');
  git(behind, 'commit', '-q', '-am', 'newer');
  git(behind, 'update-ref', 'refs/remotes/origin/develop', 'HEAD');
  git(behind, 'switch', '-q', 'chore/task');
  check("Stop: what develop changed since is not the branch's", report(behind), '');

  // The session starts in one checkout and ends its turn in a worktree of it.
  const home = branch('home');
  const tree = path.join(temp, 'tree');
  git(home, 'worktree', 'add', '-q', tree, '-b', 'chore/tree');
  const only = dir =>
    JSON.stringify({ rules: [{ ...RULE, lane: 3, label: dir, paths: [`${dir}/**`] }] });
  write(home, MAP_PATH, only('session'));
  write(tree, MAP_PATH, only('checkout'));
  write(tree, 'session/a.txt');
  write(tree, 'checkout/a.txt');
  const both = report(home, { cwd: tree });
  holds("Stop: in a worktree, the session checkout's map counts", both, /session\/a\.txt/);
  holds("Stop: and the worktree's own map", both, /checkout\/a\.txt/);

  const broken = branch('broken');
  write(broken, 'tools/scripts/risk-lanes.mjs', 'export const (\n');
  write(broken, '.husky/pre-push', 'echo changed\n');
  const unread = report(broken);
  holds('Stop: a broken reader is named as changed', unread, /themselves changed.*risk-lanes\.mjs/);
  holds('Stop: a broken reader is said', unread, /could not be read: .*yarn risk-lanes:test/);

  const failing = branch('failing');
  // Stand-ins for the tools of the checks: Prettier refuses every file it is given.
  const tools = {
    eslint: '#!/bin/sh\nexit 0\n',
    prettier:
      '#!/bin/sh\nfor arg; do case $arg in -*) ;; *) echo "[warn] $arg" ;; esac; done\nexit 1\n',
  };
  for (const [name, script] of Object.entries(tools)) {
    write(failing, `node_modules/.bin/${name}`, script);
    fs.chmodSync(path.join(failing, `node_modules/.bin/${name}`), 0o755);
  }
  write(failing, '.husky/pre-push', 'echo changed\n');
  const cloud = stop(failing, {}, { CLAUDE_CODE_REMOTE: 'true' });
  check('Stop: in a cloud session it does nothing', `${cloud.status}${cloud.err}`, '0');
  const blocked = stop(failing);
  check('Stop: a failing check still blocks', blocked.status, 2);
  holds(
    'Stop: on a blocked stop the report reaches Claude',
    blocked.err,
    /stop-check, risk lanes[\s\S]*\.husky\/pre-push/
  );
  holds(
    'Stop: and the user at the next stop',
    report(failing, { stop_hook_active: true }),
    /\.husky\/pre-push/
  );
}

try {
  checkRepositoryMap();
  checkBrokenMaps();
  checkPrecedence();
  checkReader();
  checkStopReport();
} finally {
  fs.rmSync(temp, { recursive: true, force: true });
}

if (failures.length > 0) {
  console.error(`\n✗ ${failures.length} failed, ${passed} passed:\n- ${failures.join('\n- ')}`);
  process.exit(1);
}
console.log(`\n${passed} of ${passed} risk lanes checks pass.`);
