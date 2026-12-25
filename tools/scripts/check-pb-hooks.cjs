#!/usr/bin/env node
/**
 * META-64 — a static check of the PocketBase hooks, which ESLint does not read.
 *
 * Scope: apps/eco-pocketbase/pocketbase/pb_hooks/*.pb.js. Read-only. Each file is parsed
 * by ESLint's Linter with the rules below and no config file, so the repo's ESLint
 * ignores do not apply. PocketBase runs each handler in a context of its own: what
 * the file declares at its top level does not exist there.
 *
 *   ERROR top-level-ref       A handler that reads a function, variable or class
 *                             declared at the top of the file. It is undefined when
 *                             the handler runs (PRV-04d with isValidNif, then
 *                             BUG-018 in #1684). Declare the helper inside the
 *                             handler. A top-level function passed by name as the
 *                             handler itself is allowed, and its body is checked.
 *   ERROR missing-next        A path of an `on*` handler that returns without
 *                             calling `<event>.next()` and without throwing. The
 *                             request, or the next handler, never runs. A call in
 *                             a nested function counts only through a call to a
 *                             function declared inside the handler whose own body
 *                             calls `<event>.next()`.
 *   ERROR console-only-catch  A `catch` whose only calls are to `console` (any
 *                             method; calls inside its arguments, such as
 *                             String(err), do not count). The dashboard keeps
 *                             what goes to the logger: `e.app.logger()` in a
 *                             handler, `$app.logger()` in a cron. An empty or
 *                             comment-only catch is deliberate and allowed.
 *   ERROR parse               A file that does not parse.
 *
 * A handler is the function given to a top-level call of `on<Name>` (its first
 * argument), `cronAdd` (its last), `routerAdd` (its third) or `routerUse` (its
 * first), written inline or named after a top-level function.
 *
 * A justified exception is a comment on the line right before the finding, or a run
 * of such lines:
 *   // pb-hooks:check allow <rule>: <reason>
 *   /* pb-hooks:check allow <rule>: <reason> *\/
 * No reason, no exception.
 *
 * Files: tracked plus untracked ones (ignores applied) from git, or the paths given
 * to --files (relative to the root), filtered to the scope: the pre-commit passes
 * the staged hooks and runs inside its copy of the index.
 *
 * Usage:
 *   node tools/scripts/check-pb-hooks.cjs [--files <path>...] [--json] [--root <dir>]
 *
 * Exit codes: 0 clean; 1 one or more errors; 2 usage or IO error.
 */

const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { Linter } = require('eslint');

const REPO_ROOT = path.resolve(__dirname, '..', '..');
const HOOKS_DIR = 'apps/eco-pocketbase/pocketbase/pb_hooks';
const SCOPE = /^apps\/eco-pocketbase\/pocketbase\/pb_hooks\/[^/]+\.pb\.js$/;
const MARKER = /^(\/\/|\/\*)\s*pb-hooks:check\s+allow\s+([a-z-]+)\s*:(.*?)(\*\/)?$/;
const EVENT_HOOK = /^on[A-Z]/;
const RULES = ['top-level-ref', 'missing-next', 'console-only-catch'];

class FatalError extends Error {}

/**
 * Parses the command line.
 * @param {string[]} argv Arguments after the script name.
 * @returns {{ files: string[] | null, json: boolean, root: string, help: boolean }} The options.
 */
function parseArgs(argv) {
  const opts = { files: null, json: false, root: REPO_ROOT, help: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--json') opts.json = true;
    else if (arg === '--help' || arg === '-h') opts.help = true;
    else if (arg === '--files') {
      opts.files = opts.files ?? [];
      while (argv[i + 1] !== undefined && !argv[i + 1].startsWith('--')) opts.files.push(argv[++i]);
    } else if (arg === '--root') {
      const value = argv[++i];
      if (value === undefined || value.startsWith('--'))
        throw new FatalError('--root needs a value');
      opts.root = path.resolve(value);
    } else throw new FatalError(`Unknown argument: ${arg}`);
  }

  return opts;
}

/**
 * Lists the files to check.
 * @param {string} root Workspace root.
 * @param {string[] | null} given The --files paths, or null for every hook.
 * @returns {string[]} Paths relative to the root, sorted.
 */
function listFiles(root, given) {
  if (given !== null) {
    const files = given.map(file => {
      const relative = path.relative(root, path.resolve(root, file)).split(path.sep).join('/');
      if (!fs.existsSync(path.join(root, relative))) throw new FatalError(`${file}: no such file`);

      return relative;
    });

    return [...new Set(files.filter(file => SCOPE.test(file)))].sort();
  }
  let out;
  try {
    out = execFileSync('git', ['ls-files', '-co', '--exclude-standard', '-z', '--', HOOKS_DIR], {
      cwd: root,
      encoding: 'utf8',
      maxBuffer: 16 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
  } catch (error) {
    throw new FatalError(
      `git ls-files failed in ${root}: ${String(error.stderr || error.message).trim()}`
    );
  }

  return [
    ...new Set(
      out.split('\0').filter(file => SCOPE.test(file) && fs.existsSync(path.join(root, file)))
    ),
  ].sort();
}

/**
 * Tells whether a node is a function expression or declaration.
 * @param {object | undefined} node An AST node.
 * @returns {boolean} True for a function of any form.
 */
function isFunction(node) {
  return (
    node !== undefined &&
    node !== null &&
    ['FunctionExpression', 'ArrowFunctionExpression', 'FunctionDeclaration'].includes(node.type)
  );
}

/**
 * Picks the handler argument of a top-level registration call.
 * @param {object} call A CallExpression whose callee is an identifier.
 * @returns {{ arg: object, isEvent: boolean } | null} The handler argument, or null for another call.
 */
function handlerArgument(call) {
  const name = call.callee.name;
  const args = call.arguments;
  if (EVENT_HOOK.test(name)) return args[0] ? { arg: args[0], isEvent: true } : null;
  if (name === 'cronAdd')
    return args.length ? { arg: args[args.length - 1], isEvent: false } : null;
  if (name === 'routerAdd') return args[2] ? { arg: args[2], isEvent: false } : null;
  if (name === 'routerUse') return args[0] ? { arg: args[0], isEvent: false } : null;

  return null;
}

/**
 * Finds the handlers a file registers.
 * @param {object} program The Program node.
 * @param {object} globalScope The global scope of the file.
 * @returns {{ fn: object, isEvent: boolean }[]} Each handler function, once per registration kind.
 */
function findHandlers(program, globalScope) {
  const handlers = new Map();
  for (const statement of program.body) {
    if (statement.type !== 'ExpressionStatement') continue;
    const call = statement.expression;
    if (call.type !== 'CallExpression' || call.callee.type !== 'Identifier') continue;
    const picked = handlerArgument(call);
    if (!picked) continue;
    let fn = null;
    if (isFunction(picked.arg)) fn = picked.arg;
    else if (picked.arg.type === 'Identifier') {
      const variable = globalScope.set.get(picked.arg.name);
      const def = variable?.defs.find(d => d.type === 'FunctionName');
      if (def) fn = def.node;
    }
    if (!fn) continue;
    const known = handlers.get(fn);
    handlers.set(fn, { fn, isEvent: picked.isEvent || (known?.isEvent ?? false) });
  }

  return [...handlers.values()];
}

/**
 * Collects the references of a scope and of every scope nested in it.
 * @param {object} scope An eslint-scope Scope.
 * @returns {object[]} Its references and those of its children.
 */
function allReferences(scope) {
  return [...scope.references, ...scope.childScopes.flatMap(child => allReferences(child))];
}

/**
 * Tells whether a call's callee is a member of `console`.
 * @param {object} call A CallExpression.
 * @returns {boolean} True for console.log, console.warn and the rest.
 */
function isConsoleCall(call) {
  return (
    call.callee.type === 'MemberExpression' &&
    call.callee.object.type === 'Identifier' &&
    call.callee.object.name === 'console'
  );
}

/**
 * Lists the calls a catch body makes itself: not those inside nested functions,
 * nor those inside the arguments of a console call.
 * @param {object} node The node to walk.
 * @param {object[]} calls Where the calls are collected.
 * @returns {object[]} The calls.
 */
function ownCalls(node, calls = []) {
  if (!node || typeof node.type !== 'string') return calls;
  if (isFunction(node)) return calls;
  if (node.type === 'CallExpression') {
    calls.push(node);
    if (isConsoleCall(node)) return calls;
  }
  for (const key of Object.keys(node)) {
    if (key === 'parent') continue;
    const child = node[key];
    if (Array.isArray(child)) child.forEach(item => ownCalls(item, calls));
    else if (child && typeof child.type === 'string') ownCalls(child, calls);
  }

  return calls;
}

/**
 * Collects the calls a node makes itself, not those inside nested functions.
 * @param {object} node The node to walk.
 * @param {object[]} calls Where the calls are collected.
 * @returns {object[]} The calls.
 */
function directCalls(node, calls = []) {
  if (!node || typeof node.type !== 'string' || isFunction(node)) return calls;
  if (node.type === 'CallExpression') calls.push(node);
  for (const key of Object.keys(node)) {
    if (key === 'parent') continue;
    const child = node[key];
    if (Array.isArray(child)) child.forEach(item => directCalls(item, calls));
    else if (child && typeof child.type === 'string') directCalls(child, calls);
  }

  return calls;
}

/**
 * Tells whether a call is `<event>.next()`.
 * @param {object} call A CallExpression.
 * @param {string} event The name of the handler's event parameter.
 * @returns {boolean} True for the call that hands the event on.
 */
function isNextCall(call, event) {
  const callee = call.callee;

  return (
    callee.type === 'MemberExpression' &&
    !callee.computed &&
    callee.property.name === 'next' &&
    callee.object.type === 'Identifier' &&
    callee.object.name === event
  );
}

/**
 * Names the functions declared inside a handler whose own body calls `<event>.next()`.
 * @param {object} scope The handler's scope.
 * @param {string} event The name of the handler's event parameter.
 * @returns {Set<string>} The names a call through which hands the event on.
 */
function nextHelpers(scope, event) {
  const names = new Set();
  for (const variable of allVariables(scope)) {
    for (const def of variable.defs) {
      const fn =
        def.type === 'FunctionName'
          ? def.node
          : def.type === 'Variable' && isFunction(def.node.init)
            ? def.node.init
            : null;
      if (fn && directCalls(fn.body).some(call => isNextCall(call, event)))
        names.add(variable.name);
    }
  }

  return names;
}

/**
 * Collects the variables of a scope and of every scope nested in it.
 * @param {object} scope An eslint-scope Scope.
 * @returns {object[]} Its variables and those of its children.
 */
function allVariables(scope) {
  return [...scope.variables, ...scope.childScopes.flatMap(child => allVariables(child))];
}

/**
 * Builds the rules, which share one analysis of the handlers per file.
 * @returns {Record<string, object>} ESLint rule modules keyed by rule name.
 */
function buildRules() {
  return {
    'top-level-ref': {
      meta: { type: 'problem', schema: [] },
      create(context) {
        return {
          'Program:exit'(program) {
            const globalScope = context.sourceCode.getScope(program);
            for (const { fn } of findHandlers(program, globalScope)) {
              const scope = context.sourceCode.scopeManager.acquire(fn);
              if (!scope) continue;
              const seen = new Set();
              for (const ref of allReferences(scope)) {
                const variable = ref.resolved;
                if (!variable || variable.scope.type !== 'global' || variable.defs.length === 0)
                  continue;
                const key = `${ref.identifier.range[0]}`;
                if (seen.has(key)) continue;
                seen.add(key);
                context.report({
                  node: ref.identifier,
                  message: `\`${variable.name}\` is declared at the top of the file, and PocketBase runs the handler without it: declare it inside the handler.`,
                });
              }
            }
          },
        };
      },
    },
    'missing-next': {
      meta: { type: 'problem', schema: [] },
      create(context) {
        let eventHandlers = null;
        const segmentsCalled = new Map();
        const tryEntry = new Map();
        const stack = [];

        /**
         * Tells whether a function is an `on*` handler, from the top-level calls.
         * @param {object} fn A function node.
         * @returns {string | null} The name of its event parameter, or null.
         */
        function eventName(fn) {
          if (eventHandlers === null) {
            const program = context.sourceCode.ast;
            const globalScope = context.sourceCode.scopeManager.globalScope;
            eventHandlers = new Set(
              findHandlers(program, globalScope)
                .filter(handler => handler.isEvent)
                .map(handler => handler.fn)
            );
          }
          if (!eventHandlers.has(fn)) return null;
          const param = fn.params[0];

          return param && param.type === 'Identifier' ? param.name : null;
        }

        return {
          onCodePathStart(codePath, node) {
            const event = isFunction(node) ? eventName(node) : null;
            const helpers = event
              ? nextHelpers(context.sourceCode.scopeManager.acquire(node), event)
              : new Set();
            stack.push({ codePath, node, event, helpers, current: [] });
          },
          onCodePathSegmentStart(segment) {
            const frame = stack[stack.length - 1];
            const called =
              segment.prevSegments.length > 0 &&
              segment.prevSegments.every(prev => segmentsCalled.get(prev) === true);
            segmentsCalled.set(segment, called);
            frame.current.push(segment);
          },
          onCodePathSegmentEnd(segment) {
            const frame = stack[stack.length - 1];
            frame.current = frame.current.filter(s => s !== segment);
          },
          onUnreachableCodePathSegmentStart(segment) {
            const frame = stack[stack.length - 1];
            segmentsCalled.set(segment, true);
            frame.current.push(segment);
          },
          onUnreachableCodePathSegmentEnd(segment) {
            const frame = stack[stack.length - 1];
            frame.current = frame.current.filter(s => s !== segment);
          },
          // ESLint enters a catch from the segment the try started in, which a call inside
          // the try marks too: the catch path is as called as the path was when the try began.
          TryStatement(node) {
            const frame = stack[stack.length - 1];
            if (frame?.event)
              tryEntry.set(
                node,
                frame.current.every(segment => segmentsCalled.get(segment) === true)
              );
          },
          CatchClause(node) {
            const frame = stack[stack.length - 1];
            if (!frame?.event) return;
            const called = tryEntry.get(node.parent) === true;
            for (const segment of frame.current) segmentsCalled.set(segment, called);
          },
          CallExpression(node) {
            const frame = stack[stack.length - 1];
            if (!frame?.event) return;
            const isHelper =
              node.callee.type === 'Identifier' && frame.helpers.has(node.callee.name);
            if (isNextCall(node, frame.event) || isHelper)
              for (const segment of frame.current) segmentsCalled.set(segment, true);
          },
          onCodePathEnd(codePath, node) {
            const frame = stack.pop();
            if (!frame.event) return;
            const missing = codePath.returnedSegments.filter(
              segment => segment.reachable && segmentsCalled.get(segment) !== true
            );
            if (missing.length > 0)
              context.report({
                node: node.params[0] ?? node,
                message: `A path of this handler returns without \`${frame.event}.next()\` and without throwing (${missing.length} path${missing.length === 1 ? '' : 's'}): the request or the next handler never runs.`,
              });
          },
        };
      },
    },
    'console-only-catch': {
      meta: { type: 'problem', schema: [] },
      create(context) {
        return {
          CatchClause(node) {
            const calls = ownCalls(node.body);
            if (calls.length === 0 || !calls.every(isConsoleCall)) return;
            context.report({
              node,
              message:
                'This catch only writes to `console`, which the dashboard does not keep: log through `e.app.logger()` (`$app.logger()` in a cron).',
            });
          },
        };
      },
    },
  };
}

const LINTER = new Linter({ configType: 'flat' });
const CONFIG = [
  {
    files: ['**/*.js'],
    plugins: { pb: { rules: buildRules() } },
    rules: Object.fromEntries(RULES.map(rule => [`pb/${rule}`, 'error'])),
    languageOptions: { sourceType: 'script', ecmaVersion: 'latest' },
    linterOptions: { reportUnusedDisableDirectives: 'off', noInlineConfig: true },
  },
];

/**
 * Reads the allow markers right above a line.
 * @param {string[]} lines The file's lines.
 * @param {number} line A 1-based line number.
 * @returns {{ rule: string, reason: string }[]} The markers of the run of comment lines above it.
 */
function markersAbove(lines, line) {
  const markers = [];
  for (let i = line - 2; i >= 0; i--) {
    const match = lines[i].trim().match(MARKER);
    if (!match || (match[1] === '/*') !== (match[4] === '*/')) break;
    markers.push({ rule: match[2], reason: match[3].trim() });
  }

  return markers;
}

/**
 * Checks one file.
 * @param {string} root Workspace root.
 * @param {string} file Path relative to the root.
 * @returns {{ file: string, line: number, severity: string, rule: string, detail: string }[]} Its findings.
 */
function checkFile(root, file) {
  let text;
  try {
    text = fs.readFileSync(path.join(root, file), 'utf8');
  } catch (error) {
    throw new FatalError(`${file}: ${error.message}`);
  }
  const lines = text.split(/\r?\n/);
  const messages = LINTER.verify(text, CONFIG, { filename: path.basename(file) });
  const findings = [];
  for (const message of messages) {
    if (message.fatal || !message.ruleId) {
      findings.push({
        file,
        line: message.line ?? 1,
        severity: 'error',
        rule: 'parse',
        detail: message.message,
      });
      continue;
    }
    const rule = message.ruleId.replace(/^pb\//, '');
    const markers = markersAbove(lines, message.line).filter(marker => marker.rule === rule);
    if (markers.some(marker => marker.reason !== '')) continue;
    findings.push({
      file,
      line: message.line,
      severity: 'error',
      rule,
      detail:
        markers.length > 0
          ? `${message.message} (the allow marker above gives no reason)`
          : message.message,
    });
  }

  return findings.sort((a, b) => a.line - b.line || a.rule.localeCompare(b.rule));
}

/**
 * Runs the check.
 * @param {string[]} argv Arguments after the script name.
 * @returns {number} The exit code.
 */
function main(argv) {
  try {
    const opts = parseArgs(argv);
    if (opts.help) {
      process.stdout.write(
        'Usage: node tools/scripts/check-pb-hooks.cjs [--files <path>...] [--json] [--root <dir>]\n'
      );

      return 0;
    }
    const files = listFiles(opts.root, opts.files);
    const findings = files.flatMap(file => checkFile(opts.root, file));
    const errors = findings.length;
    if (opts.json) {
      process.stdout.write(`${JSON.stringify({ files, findings, errors }, null, 2)}\n`);
    } else {
      for (const { file, line, severity, rule, detail } of findings)
        process.stdout.write(
          `${file}:${line}  ${severity.padEnd(5)} ${rule.padEnd(18)} ${detail}\n`
        );
      const summary = `${files.length} file${files.length === 1 ? '' : 's'}, errors: ${errors}`;
      if (errors === 0) process.stdout.write(`✓ check-pb-hooks: ${summary}\n`);
      else {
        process.stdout.write(
          `✗ check-pb-hooks: ${summary}. Fix each error, or justify it with ` +
            '`// pb-hooks:check allow <rule>: <reason>` on the line before (META-64).\n'
        );
      }
    }

    return errors === 0 ? 0 : 1;
  } catch (error) {
    if (!(error instanceof FatalError)) throw error;
    process.stderr.write(`check-pb-hooks: ${error.message}\n`);

    return 2;
  }
}

if (require.main === module) process.exitCode = main(process.argv.slice(2));

module.exports = { main };
