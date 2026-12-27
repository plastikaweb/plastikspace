#!/usr/bin/env node
/**
 * TECH-25 — which commits of develop the eco-store staging deploy has to deploy.
 *
 * Used by .github/workflows/eco-store-deploy-staging.yml, before the packages are installed: Node
 * built-ins only.
 *   - `decide` compares the commit with the last one deployed, not with its parent, so what a
 *     failed CI left behind goes out with the next green one. It writes `has_changes` to
 *     $GITHUB_OUTPUT.
 *   - `record` notes the commit as deployed. It runs after the deploy.
 *
 * The record is a GitHub deployment of the `staging` environment with a task of its own. The ones
 * that GitHub creates for each job of that environment do not serve: they also exist for a run
 * that deployed nothing, and they name the tip of develop, not the commit that was checked out.
 *
 * CI runs do not finish in the order of their commits. A commit that the deployed one already
 * contains is skipped: deploying it would take staging back.
 *
 * Usage:
 *   node tools/scripts/staging-deploy.cjs <decide|record> --target <sha>
 *
 * Environment: GITHUB_TOKEN, GITHUB_REPOSITORY and, for `decide`, GITHUB_OUTPUT.
 *
 * Exit codes: 0 done; 2 usage, git or API error. An error deploys nothing and records nothing, so
 * the next green CI run catches up.
 */

const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const REPO_ROOT = path.resolve(__dirname, '..', '..');
const API_URL = 'https://api.github.com';
const ENVIRONMENT = 'staging';
const TASK = 'deploy:eco-store';
const API_TIMEOUT_MS = 30_000;
/**
 * What a deploy of eco-store depends on. An entry that ends in `/` is a folder, any other a file.
 * test-staging-deploy.mjs fails when eco-store depends on a project outside this list.
 */
const DEPLOY_PATHS = [
  '.github/workflows/eco-store-deploy-staging.yml',
  'apps/eco-store/',
  'libs/core/',
  'libs/eco/',
  'libs/eco-store/',
  'libs/shared/',
  'package.json',
  'yarn.lock',
];

class FatalError extends Error {}

/**
 * Runs git.
 * @param {string} root The repo root.
 * @param {string[]} args Git arguments.
 * @param {number[]} [accepted] The exit codes that are an answer and not a failure.
 * @returns {{ status: number, stdout: string }} The exit code and the output.
 */
function git(root, args, accepted = [0]) {
  const run = spawnSync('git', args, {
    cwd: root,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  });
  if (run.error) throw new FatalError(`git ${args[0]}: ${run.error.message}`);
  if (!accepted.includes(run.status))
    throw new FatalError(`git ${args.join(' ')} failed: ${run.stderr.trim()}`);

  return { status: run.status, stdout: run.stdout };
}

/**
 * Tells whether a path is part of what the deploy depends on.
 * @param {string} file A path relative to the repo root.
 * @returns {boolean} True when it is.
 */
function isDeployPath(file) {
  return DEPLOY_PATHS.some(entry =>
    entry.endsWith('/') ? file.startsWith(entry) : file === entry
  );
}

/**
 * Decides whether a commit has to be deployed.
 * @param {string} root The repo root.
 * @param {string} target The commit whose CI passed.
 * @param {string | null} last The last commit deployed; null when there is no record.
 * @returns {{ shouldDeploy: boolean, reason: string, files: string[] }} The decision.
 */
function decide(root, target, last) {
  git(root, ['cat-file', '-e', `${target}^{commit}`]);
  if (last === null) return { shouldDeploy: true, reason: 'no deploy is recorded yet', files: [] };

  if (git(root, ['cat-file', '-e', `${last}^{commit}`], [0, 1, 128]).status !== 0)
    return {
      shouldDeploy: true,
      reason: `the last commit deployed, ${last}, is not in the repository`,
      files: [],
    };

  if (git(root, ['merge-base', '--is-ancestor', target, last], [0, 1]).status === 0)
    return { shouldDeploy: false, reason: `staging already has it, at ${last}`, files: [] };

  // --no-renames also lists the old path of a file that left one of the folders.
  const files = git(root, ['diff', '--name-only', '--no-renames', '-z', last, target])
    .stdout.split('\0')
    .filter(file => file && isDeployPath(file));

  return {
    shouldDeploy: files.length > 0,
    reason: `${files.length} files of eco-store changed since ${last}`,
    files,
  };
}

/**
 * Calls the GitHub API.
 * @param {{ token: string, repository: string }} github The token and the `owner/name`.
 * @param {string} route The path after `/repos/<owner>/<name>`.
 * @param {object} [body] The JSON to post; a GET without it.
 * @returns {Promise<unknown>} The parsed answer.
 */
async function callApi(github, route, body) {
  const method = body ? 'POST' : 'GET';
  let response;
  try {
    response = await fetch(`${API_URL}/repos/${github.repository}${route}`, {
      method,
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${github.token}`,
        'X-GitHub-Api-Version': '2022-11-28',
      },
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(API_TIMEOUT_MS),
    });
  } catch (error) {
    throw new FatalError(`${method} ${route}: ${error.message}`);
  }
  // 202 is GitHub merging the default branch into the ref instead of creating the deployment.
  if (!response.ok || response.status === 202)
    throw new FatalError(`${method} ${route}: ${response.status} ${await response.text()}`);

  return response.json();
}

/**
 * Reads the last commit deployed. The API lists the newest deployment first.
 * @param {{ token: string, repository: string }} github The token and the `owner/name`.
 * @returns {Promise<string | null>} Its SHA; null when there is no record.
 */
async function readLastDeployed(github) {
  const query = new URLSearchParams({ environment: ENVIRONMENT, task: TASK, per_page: '1' });
  const deployments = await callApi(github, `/deployments?${query}`);
  if (!Array.isArray(deployments)) throw new FatalError('the list of deployments is not a list');

  return deployments[0]?.sha ?? null;
}

/**
 * Records a commit as deployed.
 * @param {{ token: string, repository: string }} github The token and the `owner/name`.
 * @param {string} target The commit that was deployed.
 * @returns {Promise<void>}
 */
async function recordDeployed(github, target) {
  const deployment = await callApi(github, '/deployments', {
    ref: target,
    environment: ENVIRONMENT,
    task: TASK,
    description: 'eco-store deployed to staging',
    // By default GitHub merges develop into a ref that is behind it, and refuses one with a check
    // that has not passed, the one of this very run included.
    auto_merge: false,
    required_contexts: [],
  });
  // auto_inactive would close the deployment that GitHub keeps for the job that runs this.
  await callApi(github, `/deployments/${deployment.id}/statuses`, {
    state: 'success',
    auto_inactive: false,
  });
}

/**
 * Parses the command line.
 * @param {string[]} argv Arguments after the script name.
 * @returns {{ command: string, target: string }} The command and the commit.
 */
function parseArgs(argv) {
  const [command, flag, target, ...rest] = argv;
  if (!['decide', 'record'].includes(command) || flag !== '--target' || rest.length > 0)
    throw new FatalError('Usage: staging-deploy.cjs <decide|record> --target <sha>');
  if (!/^[0-9a-f]{40}$/.test(target ?? ''))
    throw new FatalError(`--target needs a full commit SHA, not "${target ?? ''}"`);

  return { command, target };
}

/**
 * Reads a variable that the workflow has to set.
 * @param {string} name Its name.
 * @returns {string} Its value.
 */
function requireEnv(name) {
  const value = process.env[name];
  if (!value) throw new FatalError(`${name} is not set`);

  return value;
}

/**
 * Runs the command.
 * @returns {Promise<void>}
 */
async function main() {
  const { command, target } = parseArgs(process.argv.slice(2));
  const github = {
    token: requireEnv('GITHUB_TOKEN'),
    repository: requireEnv('GITHUB_REPOSITORY'),
  };

  if (command === 'record') {
    await recordDeployed(github, target);
    process.stdout.write(`Recorded ${target} as deployed.\n`);

    return;
  }

  const output = requireEnv('GITHUB_OUTPUT');
  const { shouldDeploy, reason, files } = decide(REPO_ROOT, target, await readLastDeployed(github));
  for (const file of files) process.stdout.write(`  ${file}\n`);
  process.stdout.write(`::notice::${shouldDeploy ? 'Deploy' : 'Skip'} ${target}: ${reason}.\n`);
  fs.appendFileSync(output, `has_changes=${shouldDeploy}\n`);
}

module.exports = { DEPLOY_PATHS, decide, isDeployPath, readLastDeployed, recordDeployed };

if (require.main === module)
  main().catch(error => {
    process.stderr.write(
      `staging-deploy: ${error instanceof FatalError ? error.message : error.stack}\n`
    );
    process.exitCode = 2;
  });
