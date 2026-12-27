#!/usr/bin/env node
/**
 * TECH-25: tests tools/scripts/staging-deploy.cjs.
 *
 * The decision runs on a temporary git repo, the API calls on a `fetch` that answers from the
 * test, and the command on this repo with that same `fetch`. Then the paths of the script against
 * the Nx graph: a folder that eco-store starts to depend on and the list lacks is what TECH-25
 * fixed for libs/eco.
 *
 * Run: yarn staging-deploy:test (CI: the Lint Affected step of .github/workflows/ci.yml).
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';

const SCRIPT = path.join(import.meta.dirname, 'staging-deploy.cjs');
const REPO_ROOT = path.resolve(import.meta.dirname, '..', '..');
const { DEPLOY_PATHS, decide, isDeployPath, readLastDeployed, recordDeployed } = createRequire(
  import.meta.url
)(SCRIPT);
const GIT_ID = ['-c', 'user.name=deploy-test', '-c', 'user.email=deploy-test@example.invalid'];
const GITHUB = { token: 'test-token', repository: 'owner/repo' };
const UNKNOWN_SHA = 'f'.repeat(40);

const failures = [];
const temp = mkdtempSync(path.join(tmpdir(), 'staging-deploy-'));
const repo = path.join(temp, 'repo');

/**
 * Records a check.
 * @param {string} name The case name.
 * @param {boolean} passed Whether it passed.
 * @param {unknown} detail What was found instead.
 */
function check(name, passed, detail) {
  if (passed) console.log(`✓ ${name}`);
  else failures.push(`${name}: ${JSON.stringify(detail)}`);
}

/**
 * Runs git in the fixture.
 * @param {string[]} args Git arguments.
 * @returns {string} Its stdout.
 */
function git(...args) {
  return execFileSync('git', [...GIT_ID, ...args], { cwd: repo, encoding: 'utf8' }).trim();
}

/**
 * Commits a change of each file.
 * @param {string[]} files The paths.
 * @returns {string} The commit.
 */
function commit(...files) {
  for (const file of files) {
    mkdirSync(path.dirname(path.join(repo, file)), { recursive: true });
    writeFileSync(path.join(repo, file), `${file} ${Math.random()}\n`);
  }
  git('add', '-A');
  git('commit', '-q', '-m', files.join(' '));

  return git('rev-parse', 'HEAD');
}

/**
 * Checks a decision.
 * @param {string} name The case name.
 * @param {boolean} shouldDeploy The expected decision.
 * @param {string} target The commit whose CI passed.
 * @param {string | null} last The last commit deployed.
 */
function checkDecision(name, shouldDeploy, target, last) {
  const decision = decide(repo, target, last);
  check(name, decision.shouldDeploy === shouldDeploy, decision);
}

/** The decision, on a history of its own. */
function testDecide() {
  mkdirSync(repo);
  git('init', '-q');
  let last = commit('README.md', 'apps/eco-store/src/main.ts', 'libs/eco/ui/moved.ts');

  for (const file of [
    'libs/eco/styles/src/a.scss',
    'package.json',
    'yarn.lock',
    'apps/eco-store/src/main.ts',
    'libs/eco-store/cart/ñ.ts',
    'libs/core/a.ts',
    'libs/shared/a.ts',
    '.github/workflows/eco-store-deploy-staging.yml',
  ]) {
    const target = commit(file);
    checkDecision(`deploys a push that changes only ${file}`, true, target, last);
    last = target;
  }

  for (const file of [
    'README.md',
    'apps/eco-admin/src/main.ts',
    'libs/eco-admin/a.ts',
    'apps/llecoop-triggers/package.json',
    'xgithub/workflows/eco-store-deploy-staging.yml',
  ]) {
    const target = commit(file);
    checkDecision(`skips a push that changes only ${file}`, false, target, last);
    last = target;
  }

  const older = commit('libs/eco/a.ts');
  const newer = commit('libs/eco/a.ts');
  checkDecision('skips an older commit whose CI ends later', false, older, newer);

  const next = commit('README.md');
  checkDecision('deploys what a failed CI left behind', true, next, last);
  checkDecision('skips the commit already deployed', false, next, next);
  checkDecision('deploys when nothing is recorded', true, next, null);
  checkDecision('deploys when the recorded commit is not in the repo', true, next, UNKNOWN_SHA);

  mkdirSync(path.join(repo, 'docs'));
  git('mv', 'libs/eco/ui/moved.ts', 'docs/moved.ts');
  git('commit', '-q', '-m', 'move');
  checkDecision('deploys when a file leaves', true, git('rev-parse', 'HEAD'), next);

  let message = '';
  try {
    decide(repo, UNKNOWN_SHA, null);
  } catch (error) {
    message = error.message;
  }
  check('fails on a target that is not in the repo', message.includes('cat-file'), message);
}

/**
 * Runs a call with a `fetch` that gives the answers in order.
 * @param {{ status: number, body: unknown }[]} answers The answers.
 * @param {() => Promise<unknown>} call The call.
 * @returns {Promise<{ result: unknown, error: string, requests: { url: URL, body: object | undefined }[] }>} What it returned or threw, and what it asked for.
 */
async function withFetch(answers, call) {
  const original = globalThis.fetch;
  const requests = [];
  globalThis.fetch = async (url, { body }) => {
    requests.push({ url: new URL(url), body: body && JSON.parse(body) });
    const answer = answers[requests.length - 1];

    return new Response(JSON.stringify(answer.body), { status: answer.status });
  };
  try {
    return { result: await call(), error: '', requests };
  } catch (error) {
    return { result: undefined, error: error.message, requests };
  } finally {
    globalThis.fetch = original;
  }
}

/** The calls to the API. */
async function testApi() {
  const read = answer => withFetch([answer], () => readLastDeployed(GITHUB));

  const found = await read({ status: 200, body: [{ sha: 'abc' }] });
  const query = found.requests[0].url.searchParams;
  check('reads the last commit recorded', found.result === 'abc', found);
  check(
    'asks only for its own records',
    query.get('task') === 'deploy:eco-store' && query.get('environment') === 'staging',
    query.toString()
  );
  const none = await read({ status: 200, body: [] });
  check('reads no record as null', none.result === null, none);
  const refused = await read({ status: 403, body: { message: 'no' } });
  check('fails when the API refuses', refused.error.includes('403'), refused);
  const odd = await read({ status: 200, body: { message: 'no' } });
  check('fails when the answer is not a list', odd.error.includes('not a list'), odd);

  const record = (...answers) => withFetch(answers, () => recordDeployed(GITHUB, UNKNOWN_SHA));
  const recorded = await record({ status: 201, body: { id: 7 } }, { status: 201, body: {} });
  const [created, status] = recorded.requests;
  check(
    'records the commit under the task that it reads',
    created.body.ref === UNKNOWN_SHA &&
      created.body.task === query.get('task') &&
      created.body.environment === query.get('environment'),
    created
  );
  check(
    'asks GitHub neither to merge nor to wait for checks',
    created.body.auto_merge === false && created.body.required_contexts.length === 0,
    created
  );
  check(
    'marks its record as a success and closes no other',
    status?.url.pathname.endsWith('/deployments/7/statuses') &&
      status.body.state === 'success' &&
      status.body.auto_inactive === false,
    status
  );
  const merged = await record({ status: 202, body: { message: 'Auto-merged' } });
  check('fails when GitHub merges instead', merged.error.includes('202'), merged);
}

/**
 * Runs the command on this repo with an API that gives one answer.
 * @param {string[]} args The arguments.
 * @param {number} status The status of the answer.
 * @param {unknown} body The body of the answer.
 * @returns {{ status: number, output: string, log: string }} The exit code, $GITHUB_OUTPUT and what it printed.
 */
function runCommand(args, status, body) {
  const output = path.join(temp, 'output');
  writeFileSync(output, '');
  const stub =
    'globalThis.fetch = async () => new Response(process.env.STUB_BODY, { status: Number(process.env.STUB_STATUS) });';
  const run = spawnSync(
    process.execPath,
    ['--import', `data:text/javascript,${encodeURIComponent(stub)}`, SCRIPT, ...args],
    {
      encoding: 'utf8',
      env: {
        ...process.env,
        GITHUB_OUTPUT: output,
        GITHUB_REPOSITORY: GITHUB.repository,
        GITHUB_TOKEN: GITHUB.token,
        STUB_BODY: JSON.stringify(body),
        STUB_STATUS: String(status),
      },
    }
  );

  return { status: run.status, output: readFileSync(output, 'utf8'), log: run.stdout + run.stderr };
}

/** The command, as the workflow runs it. */
function testCommand() {
  const head = execFileSync('git', ['rev-parse', 'HEAD'], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
  }).trim();
  const target = ['--target', head];

  const first = runCommand(['decide', ...target], 200, []);
  check('writes true', first.status === 0 && first.output === 'has_changes=true\n', first);
  const same = runCommand(['decide', ...target], 200, [{ sha: head }]);
  check('writes false', same.status === 0 && same.output === 'has_changes=false\n', same);
  const down = runCommand(['decide', ...target], 500, {});
  check('writes nothing on an API error', down.status === 2 && down.output === '', down);
  const recorded = runCommand(['record', ...target], 201, { id: 1 });
  check('records', recorded.status === 0 && recorded.log.includes(head), recorded);
  const usage = runCommand(['decide', '--target', 'develop'], 200, []);
  check('refuses a target that is not a SHA', usage.status === 2, usage);
}

/** The paths, against the projects that eco-store depends on. */
function testPaths() {
  const file = path.join(temp, 'graph.json');
  execFileSync(
    process.execPath,
    [path.join(REPO_ROOT, 'node_modules/.bin/nx'), 'graph', `--file=${file}`],
    { cwd: REPO_ROOT, env: { ...process.env, NX_DAEMON: 'false' }, stdio: 'pipe' }
  );
  const { nodes, dependencies } = JSON.parse(readFileSync(file, 'utf8')).graph;
  // A Set also visits what is added to it during the loop.
  const projects = new Set(['eco-store']);
  for (const project of projects)
    for (const { target } of dependencies[project] ?? []) if (nodes[target]) projects.add(target);

  const missing = [...projects]
    .map(project => nodes[project].data.root)
    .filter(root => !isDeployPath(`${root}/project.json`));
  check('eco-store depends on libraries', projects.size > 10, projects.size);
  check('the paths hold every project eco-store depends on', missing.length === 0, missing);

  const tracked = execFileSync('git', ['ls-files', '-z', '--', ...DEPLOY_PATHS], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  }).split('\0');
  const stale = DEPLOY_PATHS.filter(entry => !tracked.some(found => found.startsWith(entry)));
  check('every path exists', stale.length === 0, stale);
}

try {
  testDecide();
  await testApi();
  testCommand();
  testPaths();
} finally {
  rmSync(temp, { recursive: true, force: true });
}

if (failures.length > 0) {
  console.error(`\n✗ staging-deploy tests: ${failures.length} failed\n- ${failures.join('\n- ')}`);
  process.exitCode = 1;
} else {
  console.log('\n✓ staging-deploy tests passed');
}
