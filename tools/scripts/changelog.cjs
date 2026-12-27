#!/usr/bin/env node
/**
 * META-78: the changelog entries that wait in changelog.d/, one file per branch, so that two
 * branches never edit the same lines of CHANGELOG.md.
 *
 * A fragment is named after its branch without the type (changelog.d/<clickup-id>-<words>.md) and
 * holds the entry as CHANGELOG.md will show it: `## [YYYY-MM-DD] - Title (TASK-ID)`, then `###`
 * sections with their bullets. .husky/commit-msg asks for it (check-commit-refs.cjs).
 *
 * Usage: node tools/scripts/changelog.cjs <command> [--root <dir>]
 *   new "<title>" [--task <TASK-ID>]  Writes the fragment of the current branch, to fill in.
 *   check                             Fails on a fragment that `join` could not move.
 *   join                              Moves every fragment into CHANGELOG.md, by date, and deletes
 *                                     the files. Nothing changes when one of them is not valid.
 *
 * Exit codes: 0 done; 1 a fragment is not valid; 2 usage or git error.
 * Test: yarn changelog:test (tools/scripts/test-changelog.mjs)
 */
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const FRAGMENTS_DIR = 'changelog.d';
const CHANGELOG = 'CHANGELOG.md';
const PLACEHOLDER = 'TODO: what was done';
const CLICKUP_ID_RE =
  /^(?:86(?=[a-z0-9]*[a-z])[a-z0-9]{7}|123(?=[a-z0-9]*[a-z])[a-z0-9]{8})(?=-|$)/;
const HEADING_RE = /^## \[(\d{4}-\d{2}-\d{2})\] - \S/;
const CONFLICT_RE = /^(<{7}|={7}|>{7})( |$)/m;

class UsageError extends Error {}

/**
 * Names the fragment of a branch.
 * @param {string} branch The branch, such as fix/123kjkdug6p-words.
 * @returns {string} Its path from the workspace root.
 */
function fragmentPath(branch) {
  const words = branch.includes('/') ? branch.slice(branch.indexOf('/') + 1) : branch;

  return `${FRAGMENTS_DIR}/${words.replaceAll('/', '-')}.md`;
}

/**
 * Says whether a date exists in the calendar.
 * @param {string} date The date, as YYYY-MM-DD.
 * @returns {boolean} True when it does.
 */
function isRealDate(date) {
  const parsed = new Date(`${date}T00:00:00Z`);

  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(date);
}

/**
 * Finds what keeps a fragment from being joined.
 * @param {string} text The content of the fragment.
 * @returns {string[]} One message per problem.
 */
function fragmentProblems(text) {
  const [heading, ...body] = text.trim().split('\n');
  const problems = [];
  const date = heading.match(HEADING_RE)?.[1];

  if (!date) problems.push('its first line is not «## [YYYY-MM-DD] - Title (TASK-ID)»');
  else if (!isRealDate(date)) problems.push(`${date} is not a date`);
  if (body.some(line => /^##? /.test(line))) problems.push('it holds more than one entry');
  if (CONFLICT_RE.test(text)) problems.push('it has merge conflict markers');
  if (text.includes(PLACEHOLDER)) problems.push(`it still says «${PLACEHOLDER}»`);

  const sections = body.join('\n').split(/^### /m).slice(1);

  if (!sections.length) problems.push('it has no «### Added», «### Fixed»… section');
  for (const section of sections) {
    if (!/^- \S/m.test(section)) {
      problems.push(`its section «${section.split('\n')[0]}» has no bullet`);
    }
  }

  return problems;
}

/**
 * Reads the fragments of a workspace.
 * @param {string} root The workspace root.
 * @returns {{ file: string, text: string, date: string, problems: string[] }[]} The fragments, the newest first.
 */
function readFragments(root) {
  const dir = path.join(root, FRAGMENTS_DIR);

  if (!fs.existsSync(dir)) return [];

  return fs
    .readdirSync(dir)
    .filter(name => !name.startsWith('.'))
    .sort()
    .map(name => {
      const file = `${FRAGMENTS_DIR}/${name}`;

      if (!name.endsWith('.md')) return { file, text: '', date: '', problems: ['not a .md file'] };
      const text = fs.readFileSync(path.join(dir, name), 'utf8').replaceAll('\r\n', '\n');

      return {
        file,
        text,
        date: text.trim().match(HEADING_RE)?.[1] ?? '',
        problems: fragmentProblems(text),
      };
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}

/**
 * Puts the entries of the fragments in a changelog, each above the first entry that is not newer.
 * @param {string} changelog The content of CHANGELOG.md.
 * @param {{ text: string, date: string }[]} fragments The fragments, the newest first.
 * @returns {string} The new content; the entries it already had do not change.
 */
function joinInto(changelog, fragments) {
  const entries = [...changelog.matchAll(/^## \[(\d{4}-\d{2}-\d{2})\]/gm)];
  let joined = '';
  let from = 0;

  for (const { text, date } of fragments) {
    const at = entries.find(entry => entry[1] <= date)?.index ?? changelog.length;

    joined += changelog.slice(from, at);
    if (at === changelog.length) joined = `${joined.trimEnd()}\n\n`;
    joined += `${text.trim()}\n\n`;
    from = at;
  }

  return `${(joined + changelog.slice(from)).trimEnd()}\n`;
}

/**
 * Writes the fragment of the current branch.
 * @param {string} root The workspace root.
 * @param {string} title The title of the entry.
 * @param {string} task The task ID, or an empty string.
 */
function createFragment(root, title, task) {
  const { status, stdout } = spawnSync('git', ['symbolic-ref', '-q', '--short', 'HEAD'], {
    cwd: root,
    encoding: 'utf8',
  });
  const branch = status === 0 ? stdout.trim() : '';

  if (!branch || ['develop', 'main'].includes(branch)) {
    throw new UsageError(`a fragment belongs to a task branch, not to ${branch || 'no branch'}`);
  }
  const file = fragmentPath(branch);
  const id = path.basename(file).match(CLICKUP_ID_RE)?.[0];
  const refs = [task, id && `[#${id}](https://app.clickup.com/t/${id})`].filter(Boolean).join(', ');
  const now = new Date();
  const date = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
    .map(part => String(part).padStart(2, '0'))
    .join('-');

  fs.mkdirSync(path.join(root, FRAGMENTS_DIR), { recursive: true });
  try {
    fs.writeFileSync(
      path.join(root, file),
      [
        `## [${date}] - ${title}${task && ` (${task})`}`,
        '### Added',
        `- ${PLACEHOLDER}${refs && ` (${refs})`}\n`,
      ].join('\n\n'),
      { flag: 'wx' }
    );
  } catch (error) {
    if (error.code === 'EEXIST') throw new UsageError(`${file} already exists: edit it`);
    throw error;
  }
  console.log(`${file} written. Fill it in: Added, Changed, Fixed or Removed.`);
}

/**
 * Parses the command line and runs its command.
 * @param {string[]} argv Arguments after the script name.
 * @returns {number} The exit code.
 */
function run(argv) {
  const options = { '--root': path.resolve(__dirname, '..', '..'), '--task': '' };
  const words = [];

  for (let i = 0; i < argv.length; i++) {
    if (argv[i] in options) {
      const next = argv[++i];

      if (!next || next.startsWith('--')) throw new UsageError(`${argv[i - 1]} needs a value`);
      options[argv[i - 1]] = next;
    } else if (argv[i].startsWith('--')) throw new UsageError(`unknown option ${argv[i]}`);
    else words.push(argv[i]);
  }
  const root = options['--root'];
  const [command, title, ...rest] = words;

  if (command === 'new' && title?.trim() && !rest.length) {
    createFragment(root, title.trim(), options['--task']);

    return 0;
  }
  if (!['check', 'join'].includes(command) || title) {
    throw new UsageError('changelog.cjs new "<title>" [--task <TASK-ID>] | check | join');
  }
  const fragments = readFragments(root);
  const invalid = fragments.filter(({ problems }) => problems.length);

  if (invalid.length) {
    for (const { file, problems } of invalid) console.error(`✗ ${file}: ${problems.join('; ')}`);
    if (command === 'join') console.error('Nothing was joined.');

    return 1;
  }
  if (command === 'join' && fragments.length) {
    const target = path.join(root, CHANGELOG);

    fs.writeFileSync(target, joinInto(fs.readFileSync(target, 'utf8'), fragments));
    for (const { file } of fragments) fs.rmSync(path.join(root, file));
  }
  console.log(
    `✓ ${fragments.length} changelog fragment(s) ${command === 'join' ? `joined into ${CHANGELOG}` : 'valid'}`
  );

  return 0;
}

if (require.main === module) {
  try {
    process.exitCode = run(process.argv.slice(2));
  } catch (error) {
    if (!(error instanceof UsageError)) throw error;
    console.error(error.message);
    process.exitCode = 2;
  }
}

module.exports = { CHANGELOG, FRAGMENTS_DIR, fragmentPath };
