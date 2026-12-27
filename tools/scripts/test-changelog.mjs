#!/usr/bin/env node
/**
 * META-78: tests tools/scripts/changelog.cjs, the fragments of changelog.d/.
 *
 * Fixture workspaces in temporary folders: `new` on a branch with and without a ClickUp ID, each
 * problem `check` reports, and `join` by date, with the old entries unchanged and nothing written
 * when one fragment is not valid.
 *
 * Run: yarn changelog:test (CI: the Lint Affected step of .github/workflows/ci.yml).
 */
import { execFileSync, spawnSync } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { check as isFormatted, resolveConfig } from 'prettier';

const SCRIPT = path.join(import.meta.dirname, 'changelog.cjs');
const CU = '123kjkdug6p';
const PREAMBLE = '# Changelog\n\nAll notable changes.\n\n';
const NEWER = '## [2026-12-20] - Newer (META-2)\n\n### Fixed\n\n- Two  spaces stay\n\n';
const OLDER = '## [2026-12-10] - Older (META-1)\n\n### Added\n\n- One\n';

const failures = [];
const temps = [];
let passed = 0;

/**
 * Records a check.
 * @param {string} name The case name.
 * @param {boolean} isOk Whether it passed.
 * @param {string} detail What was found instead.
 */
function expect(name, isOk, detail) {
  if (isOk) {
    passed++;
    console.log(`✓ ${name}`);
  } else failures.push(`${name}: ${detail}`);
}

/**
 * Builds a fragment.
 * @param {string} date Its date.
 * @param {string} title Its title.
 * @returns {string} Its content.
 */
const fragment = (date, title) => `## [${date}] - ${title}\n\n### Added\n\n- ${title} done\n`;

/**
 * Builds a fixture workspace.
 * @param {Record<string, string>} [fragments] File name → content, in changelog.d/.
 * @param {string} [changelog] The content of CHANGELOG.md.
 * @returns {string} The workspace root.
 */
function workspace(fragments = {}, changelog = PREAMBLE + NEWER + OLDER) {
  const root = mkdtempSync(path.join(tmpdir(), 'changelog-'));

  temps.push(root);
  writeFileSync(path.join(root, 'CHANGELOG.md'), changelog);
  if (Object.keys(fragments).length) mkdirSync(path.join(root, 'changelog.d'));
  for (const [name, content] of Object.entries(fragments)) {
    writeFileSync(path.join(root, 'changelog.d', name), content);
  }

  return root;
}

/**
 * Runs the script on a workspace.
 * @param {string} root The workspace root.
 * @param {...string} args Its arguments.
 * @returns {{ status: number | null, out: string }} Exit status and output.
 */
function run(root, ...args) {
  const result = spawnSync(process.execPath, [SCRIPT, ...args, '--root', root], {
    encoding: 'utf8',
  });

  return { status: result.status, out: result.stdout + result.stderr };
}

/**
 * Reads the changelog of a workspace.
 * @param {string} root The workspace root.
 * @returns {string} Its content.
 */
const changelogOf = root => readFileSync(path.join(root, 'CHANGELOG.md'), 'utf8');

try {
  // new
  for (const [branch, name, bullet] of [
    [
      `fix/${CU}-some-words`,
      `${CU}-some-words.md`,
      `(META-78, [#${CU}](https://app.clickup.com/t/${CU}))`,
    ],
    ['fix/some-words', 'some-words.md', '(META-78)'],
  ]) {
    const root = workspace();

    execFileSync('git', ['init', '-q', '-b', branch], { cwd: root });
    const created = run(root, 'new', 'Some title', '--task', 'META-78');
    const file = path.join(root, 'changelog.d', name);
    const text = existsSync(file) ? readFileSync(file, 'utf8') : '';

    expect(
      `new: ${branch} writes changelog.d/${name}`,
      created.status === 0 &&
        /^## \[\d{4}-\d{2}-\d{2}\] - Some title \(META-78\)\n/.test(text) &&
        text.includes(bullet),
      created.out + text
    );
    const unfilled = run(root, 'check');

    expect(
      'check: a fragment left as new wrote it fails',
      unfilled.status === 1 && unfilled.out.includes('TODO'),
      unfilled.out
    );
    writeFileSync(file, 'mine\n');
    const again = run(root, 'new', 'Other');

    expect(
      'new: never overwrites a fragment',
      again.status === 2 && readFileSync(file, 'utf8') === 'mine\n',
      again.out
    );
  }
  {
    const root = workspace();

    execFileSync('git', ['init', '-q', '-b', 'develop'], { cwd: root });
    const refused = run(root, 'new', 'Some title');

    expect('new: develop is refused', refused.status === 2, refused.out);
  }

  // check
  const good = fragment('2026-12-15', 'Good');

  for (const [name, content, message] of [
    ['no heading', '### Added\n\n- a\n', 'its first line'],
    ['an empty file', '', 'its first line'],
    ['a date that does not exist', fragment('2026-02-30', 'A'), 'is not a date'],
    ['two entries', good + '\n' + good, 'more than one entry'],
    ['no section', '## [2026-12-15] - A\n\n- a\n', 'has no «### Added»'],
    ['an empty section', `${good}\n### Fixed\n`, '«Fixed» has no bullet'],
    ['conflict markers', `${good}\n<<<<<<< HEAD\n`, 'conflict markers'],
  ]) {
    const { status, out } = run(workspace({ 'a.md': content }), 'check');

    expect(`check: ${name} fails`, status === 1 && out.includes(message), out);
  }
  {
    const { status, out } = run(workspace({ 'a.txt': good }), 'check');

    expect('check: a file that is not Markdown fails', status === 1, out);
  }
  {
    const { status, out } = run(workspace({ 'a.md': good, '.DS_Store': 'x' }), 'check');

    expect('check: a good fragment passes, hidden files aside', status === 0, out);
  }
  expect('check: no changelog.d passes', run(workspace(), 'check').status === 0, 'it failed');

  // join
  {
    const root = workspace({
      'a.md': fragment('2026-12-01', 'Oldest'),
      'b.md': good,
      'c.md': fragment('2026-12-27', 'Newest B'),
      'd.md': fragment('2026-12-27', 'Newest C'),
      'e.md': fragment('2026-12-20', 'Same day'),
    });
    const { status, out } = run(root, 'join');
    const joined = changelogOf(root);
    const titles = [...joined.matchAll(/^## \[[\d-]+\] - (.+)$/gm)].map(match => match[1]);
    const expected = 'Newest B, Newest C, Same day, Newer (META-2), Good, Older (META-1), Oldest';

    expect(
      'join: each entry goes to the place of its date',
      status === 0 && titles.join(', ') === expected,
      `${out}${titles.join(', ')}`
    );
    expect(
      'join: the preamble and the old entries do not change',
      joined.startsWith(PREAMBLE) && joined.includes(NEWER) && joined.includes(OLDER),
      joined
    );
    expect(
      'join: the files are deleted',
      readdirSync(path.join(root, 'changelog.d')).length === 0,
      'some are left'
    );
    const before = changelogOf(root);

    expect(
      'join: with no fragments it changes nothing',
      run(root, 'join').status === 0 && changelogOf(root) === before,
      changelogOf(root)
    );
  }
  {
    const root = workspace({ 'a.md': good }, PREAMBLE + OLDER);

    run(root, 'join');
    const target = path.join(import.meta.dirname, '../../CHANGELOG.md');
    const options = { ...(await resolveConfig(target)), filepath: target };

    expect(
      'join: Prettier has nothing to change in the result',
      await isFormatted(changelogOf(root), options),
      changelogOf(root)
    );
  }
  {
    const root = workspace({ 'a.md': good, 'b.md': 'bad\n' });
    const { status, out } = run(root, 'join');

    expect(
      'join: one bad fragment and nothing is written or deleted',
      status === 1 &&
        changelogOf(root) === PREAMBLE + NEWER + OLDER &&
        existsSync(path.join(root, 'changelog.d/a.md')),
      out
    );
  }
  for (const args of [[], ['new'], ['merge'], ['join', 'x'], ['check', '--foo']]) {
    const { status, out } = run(workspace(), ...args);

    expect(`usage: «${args.join(' ')}» exits 2`, status === 2, out);
  }
} finally {
  for (const dir of temps) rmSync(dir, { recursive: true, force: true });
}

if (failures.length) {
  console.error(`\n✗ ${failures.length} check(s) failed, ${passed} passed:`);
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}
console.log(`\nAll ${passed} changelog checks passed.`);
