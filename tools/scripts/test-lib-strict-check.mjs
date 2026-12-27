#!/usr/bin/env node
/**
 * META-72: tests tools/scripts/check-lib-strict.cjs.
 *
 * Fixture workspaces in temporary git repos (files left untracked, as the check lists them with
 * `git ls-files -co`): `strict` written in the library, inherited, missing and overridden, a
 * library without a tsconfig, the folders left out, and the cases that stop with exit 2. Then the
 * real tree, which must pass.
 *
 * Run: yarn lib-strict:test (CI: the Lint Affected step of .github/workflows/ci.yml).
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const CHECK = path.join(import.meta.dirname, 'check-lib-strict.cjs');
const LIB = 'libs/core/a';
const BASE = '../../../tsconfig.base.json';

const failures = [];
const temps = [];

/**
 * Records a check.
 * @param {string} name The case name.
 * @param {boolean} passed Whether it passed.
 * @param {string} detail What was found instead.
 */
function check(name, passed, detail) {
  if (passed) console.log(`✓ ${name}`);
  else failures.push(`${name}: ${detail}`);
}

/**
 * Builds a fixture workspace in a new git repo.
 * @param {Record<string, unknown>} files Path → content (a string as is, anything else as JSON).
 * @returns {string} The workspace root.
 */
function workspace(files) {
  const root = mkdtempSync(path.join(tmpdir(), 'lib-strict-'));
  temps.push(root);
  execFileSync('git', ['init', '-q'], { cwd: root });
  for (const [file, content] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    writeFileSync(
      path.join(root, file),
      typeof content === 'string' ? content : JSON.stringify(content)
    );
  }

  return root;
}

/**
 * A tsconfig with the given `strict`.
 * @param {boolean} [strict] Its value; left out when undefined.
 * @param {string} [parent] The tsconfig it extends.
 * @returns {object} The tsconfig.
 */
const tsconfig = (strict, parent) => ({
  ...(parent ? { extends: parent } : {}),
  compilerOptions: strict === undefined ? {} : { strict },
  files: [],
});

/**
 * A library with TypeScript.
 * @param {Record<string, unknown>} configs Its tsconfig files, by name.
 * @returns {Record<string, unknown>} Its files, by path.
 */
const library = configs => ({
  [`${LIB}/project.json`]: { name: 'probe' },
  [`${LIB}/src/index.ts`]: 'export {};\n',
  ...Object.fromEntries(
    Object.entries(configs).map(([name, content]) => [`${LIB}/${name}`, content])
  ),
});

/**
 * Runs the check.
 * @param {string[]} args Its arguments.
 * @returns {{ status: number | null, stdout: string, stderr: string }} The result.
 */
const run = args => spawnSync(process.execPath, [CHECK, ...args], { encoding: 'utf8' });

/** Each case: name, files and expected findings, as `check file`. */
const CASES = [
  [
    'strict in the library passes',
    {
      'tsconfig.base.json': tsconfig(false),
      ...library({ 'tsconfig.json': tsconfig(true, BASE) }),
    },
    [],
  ],
  [
    'strict inherited from the base passes',
    {
      'tsconfig.base.json': tsconfig(true),
      ...library({
        'tsconfig.json': tsconfig(undefined, BASE),
        'tsconfig.lib.json': tsconfig(undefined, './tsconfig.json'),
      }),
    },
    [],
  ],
  [
    'a library that leaves strict out fails under a base that is not strict',
    {
      'tsconfig.base.json': tsconfig(false),
      ...library({ 'tsconfig.json': tsconfig(undefined, BASE) }),
    },
    [`not-strict ${LIB}/tsconfig.json`],
  ],
  [
    'a library that turns strict off fails under a strict base',
    {
      'tsconfig.base.json': tsconfig(true),
      ...library({ 'tsconfig.json': tsconfig(false, BASE) }),
    },
    [`not-strict ${LIB}/tsconfig.json`],
  ],
  [
    'strict turned off in tsconfig.lib.json alone fails',
    {
      'tsconfig.base.json': tsconfig(true),
      ...library({
        'tsconfig.json': tsconfig(undefined, BASE),
        'tsconfig.lib.json': tsconfig(false, './tsconfig.json'),
      }),
    },
    [`not-strict ${LIB}/tsconfig.lib.json`],
  ],
  // TypeScript 6 made `strict` the default, but the option stays unset: the library has to say it.
  [
    'no extends and no strict fails',
    library({ 'tsconfig.json': tsconfig() }),
    [`not-strict ${LIB}/tsconfig.json`],
  ],
  ['a library with TypeScript and no tsconfig fails', library({}), [`no-tsconfig ${LIB}`]],
  [
    'a library with no TypeScript, a gitignored one and an app are left out',
    {
      ...library({ 'tsconfig.json': tsconfig(true) }),
      '.gitignore': 'libs/generated/\n',
      'libs/core/styles/project.json': { name: 'styles' },
      'libs/core/styles/index.scss': '',
      'libs/generated/project.json': { name: 'generated' },
      'libs/generated/index.ts': '',
      'apps/x/project.json': { name: 'x' },
      'apps/x/main.ts': '',
      'apps/x/tsconfig.json': tsconfig(false),
    },
    [],
  ],
];

/** Each case: name, arguments (null for `--root` with the fixture), files and what stderr says. */
const FATAL = [
  [
    'an extends that does not exist',
    null,
    library({ 'tsconfig.json': tsconfig(true, './nope.json') }),
    /tsconfig\.json: .*nope\.json/,
  ],
  [
    'a tsconfig that is not JSON',
    null,
    library({ 'tsconfig.json': '{ "compilerOptions": [' }),
    /tsconfig\.json: /,
  ],
  ['a workspace with no library', null, {}, /no library with TypeScript/],
  ['an unknown argument', ['--nope'], {}, /Unknown argument: --nope/],
  ['--root without a value', ['--root'], {}, /--root needs a value/],
];

try {
  for (const [name, files, expected] of CASES) {
    const { status, stdout, stderr } = run(['--json', '--root', workspace(files)]);
    const report = stdout ? JSON.parse(stdout) : { findings: [] };
    const found = report.findings.map(finding => `${finding.check} ${finding.file}`);
    check(
      name,
      status === (expected.length > 0 ? 1 : 0) &&
        report.libraries === 1 &&
        JSON.stringify(found) === JSON.stringify(expected),
      `exit ${status}, ${report.libraries} libraries, [${found.join(', ')}] ${stderr.trim()}`
    );
  }
  for (const [name, args, files, message] of FATAL) {
    const { status, stderr } = run(args ?? ['--root', workspace(files)]);
    check(
      `${name} stops with exit 2`,
      status === 2 && message.test(stderr),
      `exit ${status}, stderr "${stderr.trim()}"`
    );
  }
  const real = run([]);
  check(
    `the real tree passes: ${real.stdout.trim()}`,
    real.status === 0,
    `exit ${real.status} ${real.stderr}`
  );
} finally {
  temps.forEach(dir => rmSync(dir, { recursive: true, force: true }));
}

if (failures.length > 0) {
  console.error(
    `\n✗ check-lib-strict tests: ${failures.length} failed\n- ${failures.join('\n- ')}`
  );
  process.exitCode = 1;
} else {
  console.log('\n✓ check-lib-strict tests passed');
}
