#!/usr/bin/env node
/**
 * META-60 — the fast checks of the workspace, in one command.
 *
 * `yarn check` says in about two minutes whether a branch would pass CI, uncommitted
 * changes and untracked files included. It runs:
 *
 * 1. CHECKS, the list below: the same one CI runs with `--list`, so it lives here only.
 * 2. Prettier on the whole repo, as CI runs it; ESLint errors (fast profile) and lint-delta on
 *    the files the branch touches. lint-delta counts warnings and lets errors through, so both
 *    are needed.
 * 3. The unit tests of the affected projects.
 *
 * - Base: `git merge-base HEAD origin/develop`, or `--base <ref>` (a stacked branch passes its
 *   parent). Nx gets no `--head`: with one it compares commits, and a change that is not
 *   committed yet passes without being checked. It does not fetch: with an old origin/develop
 *   it checks more than the branch changed, never less.
 * - Deadline: when it expires (180 s, or `--deadline <seconds>`, 0 for none) it stops what still
 *   runs and names what was left unchecked. A change in libs/core affects most projects: their
 *   tests take about a minute on 18 cores, and may not fit on a small machine.
 * - Each check starts with node (or bash), not through package.json, so that changing a script
 *   there cannot turn one aside (META-48).
 *
 * Usage:
 *   node tools/scripts/check.cjs [--list] [--base <ref>] [--deadline <seconds>] [--root <dir>]
 *
 * Exit codes: 0 everything passed; 1 something failed; 2 usage or git error; 3 what ran passed,
 * but the deadline expired before the rest.
 */

const { execFileSync, spawn } = require('child_process');
const os = require('os');
const path = require('path');
const { pathToFileURL } = require('url');

const REPO_ROOT = path.resolve(__dirname, '..', '..');
const LINT_DELTA = path.join(__dirname, 'lint-delta.cjs');
const DEFAULT_DEADLINE = 180;
/** How long a stopped check has to end by itself before it is killed. */
const GRACE_MS = 3000;
/** How long Nx or git may take to say what the branch touches. */
const SCOPE_TIMEOUT_MS = 60_000;

/**
 * The fast checks, by the name of their yarn script. The slowest go first: with fewer cores than
 * checks, a slow one that starts last makes everything wait.
 * test-check.mjs fails when a test of tools/scripts is neither here nor in its exceptions.
 */
const CHECKS = [
  { name: 'cloud-check:test', command: ['tools/scripts/test-cloud-check.mjs'] },
  { name: 'worktree-setup:test', command: ['tools/scripts/test-worktree-setup.mjs'] },
  { name: 'commit-refs:test', command: ['tools/scripts/test-commit-refs.mjs'] },
  { name: 'changelog:test', command: ['tools/scripts/test-changelog.mjs'] },
  { name: 'session-task:test', command: ['tools/scripts/test-session-task.mjs'] },
  { name: 'worktree-guard:test', command: ['tools/scripts/test-worktree-guard.mjs'] },
  { name: 'tasks:test', command: ['tools/scripts/test-sync-tasks.sh'] },
  { name: 'risk-lanes:test', command: ['tools/scripts/test-risk-lanes.mjs'] },
  { name: 'audit-unit:test', command: ['tools/scripts/test-audit-unit.mjs'] },
  { name: 'guard:test', command: ['tools/scripts/test-guard.mjs'] },
  { name: 'lint:profiles', command: ['tools/scripts/test-eslint-profiles.mjs'] },
  { name: 'lint:rules', command: ['tools/scripts/test-eslint-rules.mjs'] },
  { name: 'lint:delta:test', command: ['tools/scripts/test-lint-delta.mjs'] },
  { name: 'new-lib:test', command: ['tools/scripts/test-new-lib-generator.mjs'] },
  { name: 'feature-map:test', command: ['tools/scripts/test-feature-map.mjs'] },
  { name: 'staging-deploy:test', command: ['tools/scripts/test-staging-deploy.mjs'] },
  { name: 'pb-hooks:test', command: ['tools/scripts/test-pb-hooks.mjs'] },
  { name: 'nx-tags:test', command: ['tools/scripts/test-nx-tags-check.mjs'] },
  { name: 'lib-strict:test', command: ['tools/scripts/test-lib-strict-check.mjs'] },
  { name: 'i18n:test', command: ['tools/scripts/test-i18n-validation.mjs'] },
  { name: 'eco-conventions:test', command: ['tools/scripts/test-eco-conventions.mjs'] },
  { name: 'eco-test-user:test', command: ['tools/scripts/test-eco-test-user.mjs'] },
  { name: 'pb-sync:test', command: ['tools/scripts/test-pb-sync-env.mjs'] },
  { name: 'pocketone:test', command: ['tools/scripts/test-pocketone-install.mjs'] },
  { name: 'tracker:pb:setup:test', command: ['tools/scripts/test-tracker-pocketone-install.mjs'] },
  { name: 'tracker:pb:run:test', command: ['tools/scripts/test-tracker-pb-run.mjs'] },
  { name: 'tracker:serve:test', command: ['tools/scripts/test-tracker-serve.mjs'] },
  { name: 'audit:delta:test', command: ['tools/scripts/test-audit-delta.mjs'] },
  { name: 'markdownlint', command: ['node_modules/.bin/markdownlint-cli2'] },
  { name: 'changelog:check', command: ['tools/scripts/changelog.cjs', 'check'] },
  { name: 'nx-tags:check', command: ['tools/scripts/check-nx-tags.cjs'] },
  { name: 'lib-strict:check', command: ['tools/scripts/check-lib-strict.cjs'] },
  { name: 'eco-conventions:check', command: ['tools/scripts/check-eco-conventions.cjs'] },
  { name: 'pb-hooks:check', command: ['tools/scripts/check-pb-hooks.cjs'] },
  { name: 'feature-map:check', command: ['tools/scripts/feature-map.cjs', '--check'] },
  { name: 'i18n:validate', command: ['tools/scripts/validate-i18n-keys.cjs'] },
  { name: 'tasks:check (state)', command: ['tools/scripts/check-task-docs.cjs'] },
  {
    name: 'tasks:check (IDs)',
    command: ['tools/scripts/sync-eco-store-tasks.cjs', '--offline'],
  },
];

const LEFT_FOR_LATER = [
  'ESLint on every affected project, with the rules that need type information (yarn lint:ci)',
  'the dependency audit (yarn audit:delta)',
  'the production builds, the accessibility suites and, for PocketBase, tenant isolation',
];

class FatalError extends Error {}

/**
 * Parses the command line.
 * @param {string[]} argv Arguments after the script name.
 * @returns {{ isListOnly: boolean, base: string | null, deadline: number, root: string, help: boolean }} The options.
 */
function parseArgs(argv) {
  const opts = { isListOnly: false, base: null, deadline: null, root: REPO_ROOT, help: false };
  const value = (arg, index) => {
    const next = argv[index];
    if (next === undefined || next.startsWith('--')) throw new FatalError(`${arg} needs a value`);

    return next;
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--list') opts.isListOnly = true;
    else if (arg === '--base') opts.base = value(arg, ++i);
    else if (arg === '--root') opts.root = path.resolve(value(arg, ++i));
    else if (arg === '--deadline') {
      const seconds = value(arg, ++i);
      if (!/^\d+$/.test(seconds)) throw new FatalError(`--deadline takes seconds, not ${seconds}`);
      opts.deadline = Number(seconds);
    } else if (arg === '--help' || arg === '-h') opts.help = true;
    else throw new FatalError(`Unknown argument: ${arg}`);
  }
  // CI has its own time limit, and a list cut short there would look like a pass.
  opts.deadline ??= opts.isListOnly ? 0 : DEFAULT_DEADLINE;

  return opts;
}

/**
 * The environment of the checks: this checkout, whatever the caller exports, and plain text.
 * @returns {NodeJS.ProcessEnv} The environment.
 */
function checkEnv() {
  const env = { ...process.env, FORCE_COLOR: '0' };
  // It wins over the working directory, and an editor session may point it at another checkout.
  delete env.NX_WORKSPACE_ROOT_PATH;

  return env;
}

/**
 * Runs a node script that answers in JSON.
 * @param {string} root Workspace root.
 * @param {string[]} command The script and its arguments.
 * @param {NodeJS.ProcessEnv} env Its environment.
 * @returns {any} What it printed, parsed.
 */
function readJson(root, command, env) {
  try {
    const stdout = execFileSync(process.execPath, command, {
      cwd: root,
      env,
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
      timeout: SCOPE_TIMEOUT_MS,
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    return JSON.parse(stdout);
  } catch (error) {
    throw new FatalError(
      `${path.basename(command[0])} failed: ${String(error.stderr || error.message).trim()}`
    );
  }
}

/**
 * What the branch touches, and the steps that check it.
 * @param {string} root Workspace root.
 * @param {string | null} baseRef The --base value, if any.
 * @returns {Promise<{ base: string, touched: number, projects: string[], quick: object[], tests: object[] }>} The scope.
 */
async function branchScope(root, baseRef) {
  const baseArgs = baseRef === null ? [] : ['--base', baseRef];
  const env = checkEnv();
  const { base, files } = readJson(
    root,
    [LINT_DELTA, '--scope-only', '--json', '--root', root, ...baseArgs],
    env
  );
  const nxEnv = { NX_NO_CLOUD: 'true' };
  const projects = readJson(
    root,
    [
      'node_modules/.bin/nx',
      'show',
      'projects',
      '--affected',
      `--base=${base}`,
      '--withTarget=test',
      '--exclude=llecoop-firebase',
      '--json',
    ],
    { ...env, ...nxEnv }
  );
  const lintStaged = await import(
    pathToFileURL(path.join(REPO_ROOT, 'lint-staged.config.mjs')).href
  );
  const lintable = files.filter(file => lintStaged.ESLINT_FILES.test(file));
  const quick = [
    {
      name: 'format:check',
      hint: 'yarn format:write fixes it',
      // Without --all, Nx skips the files of .nxignore, every .md among them (META-86).
      command: ['node_modules/.bin/nx', 'format:check', '--all'],
      env: nxEnv,
    },
    {
      name: 'lint:delta',
      hint: 'yarn lint:delta',
      command: [LINT_DELTA, '--root', root, '--base', base],
    },
  ];
  if (lintable.length > 0)
    quick.push({
      name: 'ESLint errors',
      hint: `${lintable.length} files`,
      command: ['node_modules/.bin/eslint', '--quiet', '--no-warn-ignored', ...lintable],
      env: { ESLINT_TYPED: '' },
    });
  const tests =
    projects.length === 0
      ? []
      : [
          {
            name: 'tests',
            hint: `${projects.length} projects`,
            command: [
              'node_modules/.bin/nx',
              'run-many',
              '--target=test',
              `--projects=${projects.join(',')}`,
              '--parallel=3',
              '--output-style=static',
            ],
            env: nxEnv,
            projects,
          },
        ];

  return { base, touched: files.length, projects, quick, tests };
}

/**
 * Splits the output of `nx run-many` into one block per task. Nx prints a task when it ends.
 * @param {string} output The output.
 * @returns {{ project: string, text: string, isFailed: boolean }[]} The tasks that ended.
 */
function taskBlocks(output) {
  return output
    .split(/^(?=> nx run \S+:test\b)/m)
    .filter(text => text.startsWith('> nx run '))
    .map(text => ({
      project: text.match(/^> nx run (\S+):test\b/)[1],
      text: text.split(/^ NX {3}/m)[0].trimEnd(),
      isFailed: /exited with non-zero status code|^\s*Test Files\s+\d+ failed/m.test(text),
    }));
}

/** Runs steps side by side and stops them all when the time is up. */
class Runner {
  #root;
  #live = new Set();
  /** Why the steps were stopped, or null. */
  stopReason = null;

  /**
   * Creates a runner.
   * @param {string} root Workspace root, where every step runs.
   */
  constructor(root) {
    this.#root = root;
  }

  /**
   * Runs steps, as many at once as the machine has cores.
   * @param {object[]} steps The steps.
   * @returns {Promise<object[]>} Their results, in the order of the steps.
   */
  async run(steps) {
    const results = [];
    let next = 0;
    const worker = async () => {
      while (next < steps.length) {
        const index = next++;
        results[index] =
          this.stopReason !== null
            ? { ...steps[index], state: 'unchecked', output: '' }
            : await this.#start(steps[index]);
        report(results[index]);
      }
    };
    await Promise.all(Array.from({ length: os.availableParallelism() }, worker));

    return results;
  }

  /**
   * Stops the steps that still run, and starts no other.
   * @param {string} reason Why, for the summary.
   */
  stop(reason) {
    this.stopReason = reason;
    for (const live of this.#live) {
      live.isCut = true;
      signalGroup(live.child, 'SIGTERM');
      setTimeout(() => {
        signalGroup(live.child, 'SIGKILL');
        live.child.stdout.destroy();
        live.child.stderr.destroy();
      }, GRACE_MS).unref();
    }
  }

  /**
   * Runs one step.
   * @param {object} step The step.
   * @returns {Promise<object>} The step with its state, output and seconds.
   */
  #start(step) {
    const started = Date.now();
    const program = step.command[0].endsWith('.sh') ? 'bash' : process.execPath;
    // A group of its own, so that stopping it reaches what it started (Nx, Vitest).
    const child = spawn(program, step.command, {
      cwd: this.#root,
      env: { ...checkEnv(), ...step.env },
      detached: true,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    const live = { child, isCut: false };
    this.#live.add(live);
    let output = '';
    for (const stream of [child.stdout, child.stderr]) {
      stream.setEncoding('utf8');
      stream.on('data', text => {
        // What a step prints once it is told to stop says nothing about the code.
        if (!live.isCut) output += text;
      });
    }

    return new Promise(resolve => {
      const end = isPassed => {
        this.#live.delete(live);
        const state = live.isCut ? 'unchecked' : isPassed ? 'passed' : 'failed';
        resolve({ ...step, state, output, seconds: (Date.now() - started) / 1000 });
      };
      child.on('error', error => {
        output += error.message;
        end(false);
      });
      child.on('close', code => end(code === 0));
    });
  }
}

/**
 * Signals a child and everything it started.
 * @param {import('child_process').ChildProcess} child The child, leader of its group.
 * @param {NodeJS.Signals} signal The signal.
 */
function signalGroup(child, signal) {
  if (child.pid === undefined) return;
  try {
    process.kill(-child.pid, signal);
  } catch (error) {
    // The group has ended already.
    if (error.code !== 'ESRCH' && error.code !== 'EPERM') throw error;
  }
}

/**
 * Prints the line of a step that ended.
 * @param {{ name: string, state: string, seconds?: number }} result The result.
 */
function report({ name, state, seconds }) {
  const icon = { passed: '✓', failed: '✗', unchecked: '…' }[state];
  const time = seconds === undefined ? 'not started' : `${seconds.toFixed(1)} s`;
  process.stdout.write(`${icon} ${name} (${time})\n`);
}

/**
 * The failures of a step, ready to print. A run of tests shows the projects that failed only.
 * @param {object} result The result.
 * @returns {{ title: string, output: string }[]} One entry per failure.
 */
function failuresOf(result) {
  const failed = result.projects ? taskBlocks(result.output).filter(task => task.isFailed) : [];
  if (failed.length > 0)
    return failed.map(({ project, text }) => ({
      title: `tests of ${project} (yarn nx test ${project})`,
      output: text,
    }));
  if (result.state !== 'failed') return [];
  const program = result.command[0].endsWith('.sh') ? 'bash' : 'node';
  const hint = result.hint ?? [program, ...result.command].join(' ');

  return [{ title: `${result.name} (${hint})`, output: result.output.trimEnd() }];
}

/**
 * What a step left unchecked.
 * @param {object} result The result.
 * @returns {string[]} The names.
 */
function uncheckedOf(result) {
  if (result.state !== 'unchecked') return [];
  if (!result.projects) return [result.name];
  const done = new Set(taskBlocks(result.output).map(task => task.project));

  return [
    `tests of ${result.projects.filter(project => !done.has(project)).join(', ')}` +
      (done.size > 0 ? ` (${done.size} of ${result.projects.length} projects ended in time)` : ''),
  ];
}

/**
 * Prints the summary and gives the exit code.
 * @param {object[]} results Every result.
 * @param {{ isListOnly: boolean, stopReason: string | null, started: number }} run How it ran.
 * @returns {number} The exit code.
 */
function summarize(results, { isListOnly, stopReason, started }) {
  const failures = results.flatMap(failuresOf);
  const unchecked = results.flatMap(uncheckedOf);
  for (const { title, output } of failures)
    process.stdout.write(`\n✗ ${title}\n${output.replace(/^(?=.)/gm, '  ')}\n`);
  if (unchecked.length > 0)
    process.stdout.write(
      `\nNot checked, ${stopReason}:\n${unchecked.map(name => `  - ${name}\n`).join('')}`
    );
  if (!isListOnly)
    process.stdout.write(
      `\nLeft for the pre-push hook and CI:\n${LEFT_FOR_LATER.map(name => `  - ${name}\n`).join('')}`
    );
  const time = `${((Date.now() - started) / 1000).toFixed(0)} s`;
  if (failures.length > 0) {
    const names = failures.map(({ title }) => title.split(' (')[0]).join(', ');
    process.stdout.write(`\n✗ check: ${failures.length} failed in ${time}: ${names}\n`);

    return 1;
  }
  if (unchecked.length > 0) {
    process.stdout.write(`\n… check: what ran passed, in ${time}, but not everything ran\n`);

    return 3;
  }
  process.stdout.write(`\n✓ check: ${results.length} passed in ${time}\n`);

  return 0;
}

/**
 * Runs the command.
 * @param {string[]} argv Arguments after the script name.
 * @returns {Promise<number>} The exit code.
 */
async function main(argv) {
  const started = Date.now();
  const opts = parseArgs(argv);
  if (opts.help) {
    process.stdout.write(
      'Usage: node tools/scripts/check.cjs [--list] [--base <ref>] [--deadline <seconds>] [--root <dir>]\n'
    );

    return 0;
  }
  const runner = new Runner(opts.root);
  for (const [signal, code] of [
    ['SIGINT', 130],
    ['SIGTERM', 143],
  ])
    process.once(signal, () => {
      runner.stop(`${signal} received`);
      setTimeout(() => process.exit(code), GRACE_MS + 100);
    });
  const timer =
    opts.deadline > 0 &&
    setTimeout(() => runner.stop(`the ${opts.deadline} s deadline expired`), opts.deadline * 1000);
  try {
    const results = opts.isListOnly ? await runner.run(CHECKS) : await checkBranch(runner, opts);

    return summarize(results, {
      isListOnly: opts.isListOnly,
      stopReason: runner.stopReason,
      started,
    });
  } finally {
    // Left pending, it would keep the process alive until the deadline.
    clearTimeout(timer);
  }
}

/**
 * Checks what the branch touches: the quick checks, then the tests.
 * @param {Runner} runner The runner.
 * @param {{ root: string, base: string | null }} opts The options.
 * @returns {Promise<object[]>} The results.
 */
async function checkBranch(runner, opts) {
  const scope = await branchScope(opts.root, opts.base);
  const from = opts.base ?? 'the merge base with origin/develop';
  process.stdout.write(
    `check: ${scope.touched} touched files since ${scope.base.slice(0, 9)} (${from}), ` +
      `${scope.projects.length} affected projects with tests\n`
  );
  // The tests go after the rest: side by side they would compete for the cores, and the quick
  // checks are the ones that must not be missing when the deadline expires.
  const quick = await runner.run([...scope.quick, ...CHECKS]);

  return [...quick, ...(await runner.run(scope.tests))];
}

module.exports = { CHECKS, main };

if (require.main === module) {
  main(process.argv.slice(2)).then(
    code => {
      process.exitCode = code;
    },
    error => {
      const isExpected = error instanceof FatalError;
      process.stderr.write(`check: ${isExpected ? error.message : error.stack}\n`);
      process.exitCode = 2;
    }
  );
}
