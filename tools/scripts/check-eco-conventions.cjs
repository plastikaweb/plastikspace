#!/usr/bin/env node
/**
 * META-15 — template and style conventions of the eco apps, as a check that fails.
 *
 * Scope: libs/eco* and apps/eco-* (specs left out). Two rules, status-token and
 * unknown-token, also read libs/shared and libs/core, which the eco apps render.
 * Read-only. Modeled on NewWebSite scripts/check-css-conventions.cjs.
 *
 *   ERROR bare-form-control  An <input>, <select> or <textarea> without the
 *                            matInput or matNativeControl attribute, in an HTML
 *                            template or the `template:` literal of a .ts file.
 *                            Fields render inside mat-form-field through Formly
 *                            (.claude/CLAUDE.md, Forms).
 *   ERROR raw-hex            A hex color in a .scss or .css file. Colors come
 *                            from the Material roles (--mat-sys-*) and the eco
 *                            tokens. Selectors (`#id`), strings and url() are
 *                            left out.
 *   ERROR sys-redefined      A `--mat-sys-*` declared in a .scss or .css file,
 *                            interpolated names (`--mat-sys-#{$role}`) included:
 *                            the system tokens are owned by the token sources.
 *   ERROR status-token       In a style, a template or a .ts file: a `--status-*`
 *                            name other than the four the status binding gives
 *                            (`--status-bg`, `--status-fg`, `--status-edge`,
 *                            `--status-ink`), or one of those four declared. A
 *                            variant is bound to its colors in one place, the
 *                            binding of libs/eco/styles/src/_eco_tokens.css. A
 *                            component carries `data-status="<variant>"` and paints
 *                            with the four (`bg-status-bg text-status-fg
 *                            border-status-edge`; `--status-ink` for text with no
 *                            fill), so no two of them show one state in two colors.
 *   ERROR unknown-token      In a style, a template or a .ts file (META-75): a `var()`
 *                            without a fallback whose name nothing declares, or a
 *                            `--mat-*` or `--mdc-*` given a value that Angular
 *                            Material does not have and nothing reads. Both fail in
 *                            silence. A name is declared by libs/eco*, apps/eco-*,
 *                            libs/shared or libs/core (a style, a template binding or
 *                            setProperty()), by the installed Angular Material or by
 *                            the Tailwind theme. What another application declares
 *                            does not count: the eco apps never load it. An
 *                            interpolated name (`--#{$theme}-900`) needs one declared
 *                            name that fits.
 *   INFO  ng-deep            Every `::ng-deep`, listed for the reviewer to justify.
 *
 * The token sources (TOKEN_SOURCES: libs/eco/styles/src/_eco_tokens.css and the
 * eco-store `*-theme.css` files) declare the hex scales and the --mat-sys-* roles
 * by design, so raw-hex and sys-redefined skip them. status-token skips
 * _eco_tokens.css alone, which holds the status pairs and their binding. Inline
 * `styles:` of a component are read by status-token and unknown-token alone: eco
 * components keep their styles in .scss files.
 *
 * Comments (`/* *\/` and `//` in styles and TypeScript, `<!-- -->` in
 * templates) are blanked before the analysis, keeping the line numbers. A
 * justified exception is a comment on the line right before the finding, or a
 * run of such lines:
 *   /* eco:check allow <rule>: <reason> *\/      (styles, TypeScript)
 *   <!-- eco:check allow <rule>: <reason> -->   (templates)
 * No reason, no exception.
 *
 * Files: tracked plus untracked ones (ignores applied) from git, or the paths
 * given to --files (relative to the root), routed by path and extension: the
 * pre-commit passes the staged files of the eco scope and of the shared libraries,
 * with its copy of the index as --root. unknown-token reads the declarations of the
 * whole scope from disk even then, as that copy is no git repository. A commit that
 * removes a declaration still read by a file it does not stage fails in CI alone.
 * Angular Material and Tailwind come from the node_modules of the root or, as the
 * copy has none, from those of the checkout that holds this script.
 *
 * Usage:
 *   node tools/scripts/check-eco-conventions.cjs [--files <path>...] [--json] [--root <dir>]
 *
 * Exit codes: 0 clean (info only); 1 one or more errors; 2 usage or IO error.
 */

const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const REPO_ROOT = path.resolve(__dirname, '..', '..');
const SCOPE = /^(apps\/eco-[^/]+|libs\/eco[^/]*)\//;
// The libraries eco shares with the other applications. Only status-token and unknown-token read
// them, as the eco apps render their components: a second status binding there is the drift the
// first prevents, and a property that only another application declares is what the second finds.
const SHARED_SCOPE = /^libs\/(shared|core)\//;
const SKIPPED = /\.spec\.ts$/;
const STYLE = /\.(scss|css)$/;
const TOKEN_SOURCES = [
  /^libs\/eco\/styles\/src\/_eco_tokens\.css$/,
  /^apps\/eco-store\/src\/styles\/[^/]+-theme\.css$/,
];
const FORM_CONTROL = /<(input|select|textarea)(?=[\s/>]|$)/gi;
const MATERIAL_CONTROL = new Set(['matInput', 'matNativeControl']);
const HEX = /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\w-])/g;
const SYS_DECLARATION = /^\s*(--mat-sys-(?:[\w-]|#\{[^}]*\})+)\s*:/;
const NG_DEEP = /::ng-deep/g;
// The file that holds the status pairs and their binding: the one file status-token skips.
const STATUS_BINDING = /^libs\/eco\/styles\/src\/_eco_tokens\.css$/;
// What the binding gives the element that carries a variant: `--status-bg` and the other three.
const BOUND = '(?:bg|fg|edge|ink)(?![\\w-])';
// A `--status-*` name that is none of those four: the token of one variant
// (`--status-success-bg`), a name put together (`--status-${variant}-bg`), a parallel one.
const STATUS_TOKEN = new RegExp(`--status-(?!${BOUND})(?:[\\w-]|[$#]\\{[^}]*\\})*`, 'g');
// One of the four given a value: a declaration, a style binding of a template, a key of an
// object or the first argument of setProperty().
const STATUS_DECLARED = new RegExp(`--status-${BOUND}(?=\\]|\\s*:|['"\`]\\s*[:,])`, 'g');
// A custom property name, with its Sass (`#{...}`) or TypeScript (`${...}`) interpolations.
const NAME = '--(?:[\\w-]|[$#]\\{[^}]*\\})+';
const INTERPOLATION = /[$#]\{[^}]*\}/g;
// A property read: `var(--x)`, `var(--x, fallback)` or the Tailwind shorthand `bg-(--x)`.
const TOKEN_READ = new RegExp(`(?:\\bvar\\(\\s*|[a-z]-\\()(${NAME})\\s*([,)])`, 'g');
// A property given a value: a declaration (not the modifier of a class, `.a--b:hover`), an
// `@property`, a style binding, a key of an object or the first argument of setProperty().
const TOKEN_DECLARED = new RegExp(
  [
    `(?<![\\w&}-])(${NAME})(?=\\s*:)`,
    `@property\\s+(${NAME})`,
    `\\bstyle\\.(${NAME})(?=\\])`,
    `['"\`](${NAME})['"\`]\\s*:`,
    `\\bsetProperty\\(\\s*['"\`](${NAME})`,
  ].join('|'),
  'g'
);
// The component tokens of Angular Material. Its system roles (`--mat-sys-*`) are left to
// sys-redefined: a theme file adds roles of its own to them.
const MATERIAL_TOKEN = /^--(?:mat|mdc)-(?!sys-)/;
const SKIPPED_FOLDERS = new Set(['node_modules', 'dist', 'pb_data']);
const MARKER = /^(\/\*|<!--)\s*eco:check\s+allow\s+([a-z-]+)\s*:(.*?)(\*\/|-->)$/;
const CLOSER = { '/*': '*/', '<!--': '-->' };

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
 * Tells whether a path is one this check reads.
 * @param {string} file Path relative to the root, with forward slashes.
 * @returns {boolean} True for a template, component or stylesheet of eco or of the shared libraries.
 */
function inScope(file) {
  return (
    (SCOPE.test(file) || SHARED_SCOPE.test(file)) &&
    !SKIPPED.test(file) &&
    /\.(html|ts|scss|css)$/.test(file)
  );
}

/**
 * Lists the files to check.
 * @param {string} root Workspace root.
 * @param {string[] | null} given The --files paths, or null for the whole scope.
 * @returns {string[]} Paths relative to the root, sorted.
 */
function listFiles(root, given) {
  if (given !== null) {
    const files = given.map(file => {
      const relative = path.relative(root, path.resolve(root, file)).split(path.sep).join('/');
      if (!fs.existsSync(path.join(root, relative))) throw new FatalError(`${file}: no such file`);

      return relative;
    });

    return [...new Set(files.filter(inScope))].sort();
  }
  let out;
  try {
    out = execFileSync(
      'git',
      [
        'ls-files',
        '-co',
        '--exclude-standard',
        '-z',
        '--',
        'apps/eco-*',
        'libs/eco*',
        'libs/shared',
        'libs/core',
      ],
      {
        cwd: root,
        encoding: 'utf8',
        maxBuffer: 64 * 1024 * 1024,
        stdio: ['ignore', 'pipe', 'pipe'],
      }
    );
  } catch (error) {
    throw new FatalError(
      `git ls-files failed in ${root}: ${String(error.stderr || error.message).trim()}`
    );
  }

  return [
    ...new Set(
      out
        .split('\0')
        .filter(inScope)
        .filter(file => fs.existsSync(path.join(root, file)))
    ),
  ].sort();
}

/**
 * Replaces a range with spaces, keeping the line breaks.
 * @param {string[]} chars The text, one character per entry; changed in place.
 * @param {number} start First index.
 * @param {number} end Index after the last.
 */
function blank(chars, start, end) {
  for (let i = start; i < end; i++) if (chars[i] !== '\n') chars[i] = ' ';
}

/**
 * Index after a quoted string that starts at `start`. A string ends at its
 * unescaped quote or at the end of the line, as in CSS and TypeScript.
 * @param {string} text The text.
 * @param {number} start Index of the opening quote.
 * @returns {number} Index after the string.
 */
function quotedEnd(text, start) {
  const quote = text[start];
  for (let i = start + 1; i < text.length; i++) {
    if (text[i] === '\\') i++;
    else if (text[i] === quote) return i + 1;
    else if (text[i] === '\n') return i;
  }

  return text.length;
}

/**
 * Index after a line or block comment that starts at `start`, or -1.
 * @param {string} text The text.
 * @param {number} start Index of a `/`.
 * @returns {number} Index after the comment, or -1 when none starts there.
 */
function commentEnd(text, start) {
  if (text[start] !== '/') return -1;
  if (text[start + 1] === '*') {
    const close = text.indexOf('*/', start + 2);

    return close === -1 ? text.length : close + 2;
  }
  if (text[start + 1] === '/') {
    const close = text.indexOf('\n', start);

    return close === -1 ? text.length : close;
  }

  return -1;
}

/**
 * Lexes a stylesheet.
 * @param {string} text The .scss or .css source.
 * @returns {{ code: string, values: string }} `code` has the comments blanked;
 *   `values` also has the strings and the url() arguments blanked.
 */
function lexStyle(text) {
  const code = text.split('');
  const values = text.split('');
  let i = 0;
  while (i < text.length) {
    const comment = commentEnd(text, i);
    if (comment !== -1) {
      blank(code, i, comment);
      blank(values, i, comment);
      i = comment;
    } else if (text[i] === '"' || text[i] === "'") {
      const end = quotedEnd(text, i);
      blank(values, i, end);
      i = end;
    } else if (/^url\(/i.test(text.slice(i, i + 4)) && !/[\w-]/.test(text[i - 1] ?? '')) {
      const close = text.indexOf(')', i + 4);
      const end = close === -1 ? text.length : close + 1;
      blank(values, i, end);
      i = end;
    } else i++;
  }

  return { code: code.join(''), values: values.join('') };
}

/**
 * Splits a lexed stylesheet into statements: what ends at `;`, `{` or `}`,
 * outside a `#{...}` interpolation.
 * @param {string} text The stylesheet with comments, strings and url() blanked.
 * @returns {{ start: number, text: string, opensBlock: boolean }[]} The statements.
 */
function statements(text) {
  const out = [];
  let start = 0;
  let interpolation = 0;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '#' && text[i + 1] === '{') {
      interpolation++;
      i++;
    } else if (interpolation > 0) {
      if (text[i] === '{') interpolation++;
      else if (text[i] === '}') interpolation--;
    } else if (text[i] === ';' || text[i] === '{' || text[i] === '}') {
      out.push({ start, text: text.slice(start, i), opensBlock: text[i] === '{' });
      start = i + 1;
    }
  }
  out.push({ start, text: text.slice(start), opensBlock: false });

  return out;
}

/**
 * Lexes a TypeScript file.
 * @param {string} text The .ts source.
 * @returns {{ code: string, templates: { start: number, end: number }[] }} `code` has the
 *   comments blanked and keeps the strings; `templates` is the content range of each
 *   `template:` literal.
 */
function lexScript(text) {
  const code = text.split('');
  const templates = [];
  let i = 0;
  while (i < text.length) {
    const comment = commentEnd(text, i);
    if (comment !== -1) {
      blank(code, i, comment);
      i = comment;
    } else if (text[i] === '"' || text[i] === "'") {
      i = quotedEnd(text, i);
    } else if (text[i] === '`') {
      let depth = 0;
      let end = i + 1;
      for (; end < text.length; end++) {
        if (text[end] === '\\') end++;
        else if (depth === 0 && text[end] === '`') break;
        else if (text[end] === '$' && text[end + 1] === '{') {
          depth++;
          end++;
        } else if (depth > 0 && text[end] === '{') depth++;
        else if (depth > 0 && text[end] === '}') depth--;
      }
      if (/(^|[^\w$])template\s*:\s*$/.test(code.slice(Math.max(0, i - 200), i).join('')))
        templates.push({ start: i + 1, end });
      i = end + 1;
    } else i++;
  }

  return { code: code.join(''), templates };
}

/**
 * Blanks the comments of a template.
 * @param {string} text The .html source, or a slice of one.
 * @returns {string} The template with its `<!-- -->` comments blanked.
 */
function lexTemplate(text) {
  const chars = text.split('');
  for (let i = text.indexOf('<!--'); i !== -1; i = text.indexOf('<!--', i + 4)) {
    const close = text.indexOf('-->', i + 4);
    blank(chars, i, close === -1 ? text.length : close + 3);
  }

  return chars.join('');
}

/**
 * Reads one form control tag: its end and its attribute names.
 * @param {string} text The template with comments blanked.
 * @param {number} start Index after the tag name.
 * @returns {string[]} The attribute names.
 */
function attributeNames(text, start) {
  let end = start;
  while (end < text.length && text[end] !== '>') {
    end =
      text[end] === '"' || text[end] === "'"
        ? text.indexOf(text[end], end + 1) + 1 || text.length
        : end + 1;
  }

  return text
    .slice(start, end)
    .replace(/"[^"]*"|'[^']*'/g, '""')
    .split(/\s+/)
    .map(token => token.split('=')[0].replace(/\/$/, ''))
    .filter(Boolean);
}

/**
 * Checks a template, or the template part of a TypeScript file.
 * @param {string} text The whole file.
 * @param {number} start Start of the template inside it.
 * @param {number} end End of the template inside it.
 * @returns {{ index: number, rule: string, severity: string, detail: string }[]} Its findings.
 */
function checkTemplate(text, start, end) {
  const code = lexTemplate(text.slice(start, end));
  const findings = [];
  for (const match of code.matchAll(FORM_CONTROL)) {
    const names = attributeNames(code, match.index + match[0].length);
    if (!names.some(name => MATERIAL_CONTROL.has(name))) {
      findings.push({
        index: start + match.index,
        rule: 'bare-form-control',
        severity: 'error',
        detail: `<${match[1].toLowerCase()}> without matInput or matNativeControl`,
      });
    }
  }

  return findings;
}

/**
 * Checks a stylesheet.
 * @param {string} text The .scss or .css source.
 * @param {boolean} tokenSource True for a file of TOKEN_SOURCES.
 * @returns {{ index: number, rule: string, severity: string, detail: string }[]} Its findings.
 */
function checkStyle(text, tokenSource) {
  const { code, values } = lexStyle(text);
  const findings = [];
  if (!tokenSource) {
    for (const statement of statements(values)) {
      const prelude = statement.text.trimStart();
      if (statement.opensBlock && !prelude.startsWith('@')) continue;
      const declared = statement.text.match(SYS_DECLARATION);
      if (declared) {
        findings.push({
          index: statement.start + statement.text.indexOf(declared[1]),
          rule: 'sys-redefined',
          severity: 'error',
          detail: declared[1],
        });
      }
      for (const match of statement.text.matchAll(HEX)) {
        findings.push({
          index: statement.start + match.index,
          rule: 'raw-hex',
          severity: 'error',
          detail: match[0],
        });
      }
    }
  }
  for (const match of code.matchAll(NG_DEEP)) {
    findings.push({ index: match.index, rule: 'ng-deep', severity: 'info', detail: '::ng-deep' });
  }

  return findings;
}

/**
 * Finds what only the status binding may write: a `--status-*` name that is not one of the four
 * it gives, and one of those four given a value. Comments are left out.
 * @param {string} code The file with its comments blanked.
 * @returns {{ index: number, rule: string, severity: string, detail: string }[]} Its findings.
 */
function checkStatusTokens(code) {
  const finding = (match, detail) => ({
    index: match.index,
    rule: 'status-token',
    severity: 'error',
    detail: `${match[0]}: ${detail}`,
  });

  return [
    ...[...code.matchAll(STATUS_TOKEN)].map(match =>
      finding(
        match,
        'carry data-status and paint with --status-bg, --status-fg, --status-edge or --status-ink'
      )
    ),
    ...[...code.matchAll(STATUS_DECLARED)].map(match =>
      finding(match, 'the status binding alone gives it a value; read it, do not declare it')
    ),
  ].sort((first, second) => first.index - second.index);
}

/**
 * Lists the files under a folder, leaving out what is installed, built or hidden.
 * @param {string} folder Absolute path.
 * @returns {string[]} Absolute paths; none when the folder does not exist.
 */
function walk(folder) {
  if (!fs.existsSync(folder)) return [];

  return fs.readdirSync(folder, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(folder, entry.name);
    if (entry.isFile()) return [full];
    const isSkipped = SKIPPED_FOLDERS.has(entry.name) || entry.name.startsWith('.');

    return entry.isDirectory() && !isSkipped ? walk(full) : [];
  });
}

/**
 * Finds an installed package, or a file of one, in the root or in the checkout of this script.
 * @param {string} root Workspace root.
 * @param {string} name Path under node_modules.
 * @returns {string} Its absolute path.
 */
function installed(root, name) {
  const found = [root, REPO_ROOT]
    .map(folder => path.join(folder, 'node_modules', name))
    .find(candidate => fs.existsSync(candidate));
  if (found === undefined)
    throw new FatalError(`${name} is not in the node_modules of ${root}: run yarn install`);

  return found;
}

/**
 * Lists the custom properties a file gives a value to.
 * @param {string} code The file with its comments blanked.
 * @returns {{ index: number, name: string }[]} The names, with their interpolations.
 */
function declaredTokens(code) {
  return [...code.matchAll(TOKEN_DECLARED)].map(match => {
    const name = match.slice(1).find(Boolean);

    return { index: match.index + match[0].indexOf(name), name };
  });
}

/**
 * Collects the custom properties unknown-token knows, from the whole scope whatever --files says.
 * @param {string} root Workspace root.
 * @returns {{ declared: Set<string>, material: Set<string>, read: Set<string> }} `declared` holds
 *   every name with a value, Material's and Tailwind's included; `material`, those of Angular
 *   Material; `read`, those the scope reads, with or without a fallback.
 */
function collectTokens(root) {
  const material = new Set();
  for (const file of walk(installed(root, '@angular/material'))) {
    if (!/\.(scss|css|mjs)$/.test(file)) continue;
    for (const [name] of fs.readFileSync(file, 'utf8').matchAll(/--(?:mat|mdc)-[\w-]+/g))
      material.add(name);
  }
  const theme = lexStyle(fs.readFileSync(installed(root, 'tailwindcss/theme.css'), 'utf8')).code;
  const declared = new Set([...material, ...declaredTokens(theme).map(({ name }) => name)]);
  const read = new Set();
  const files = ['apps', 'libs'].flatMap(top => {
    const folder = path.join(root, top);
    const names = fs.existsSync(folder) ? fs.readdirSync(folder) : [];

    return names
      .filter(name => [SCOPE, SHARED_SCOPE].some(scope => scope.test(`${top}/${name}/`)))
      .flatMap(name => walk(path.join(folder, name)));
  });
  for (const full of files) {
    if (!inScope(path.relative(root, full).split(path.sep).join('/'))) continue;
    const text = fs.readFileSync(full, 'utf8');
    if (!text.includes('--')) continue;
    let code;
    if (STYLE.test(full)) code = lexStyle(text).code;
    else code = full.endsWith('.html') ? lexTemplate(text) : lexScript(text).code;
    for (const { name } of declaredTokens(code)) declared.add(name);
    for (const [, name] of code.matchAll(TOKEN_READ)) read.add(name);
  }

  return { declared, material, read };
}

/**
 * Tells whether a set has a name. An interpolation, in the name or in the set, stands for any
 * text: one name that fits is enough.
 * @param {Set<string>} names The names.
 * @param {string} name The name to look for.
 * @returns {boolean} True when one fits.
 */
function hasToken(names, name) {
  if (names.has(name)) return true;
  const toPattern = text => new RegExp(`^${text.replace(INTERPOLATION, '[\\w-]+')}$`);
  const wanted = toPattern(name);
  const sample = name.replace(INTERPOLATION, 'x');

  return [...names].some(
    other => wanted.test(other) || (other.includes('{') && toPattern(other).test(sample))
  );
}

/**
 * Finds the custom properties that fail in silence: one read without a fallback that nothing
 * declares, and a token of Angular Material given a value that Material does not have.
 * @param {string} code The file with its comments blanked.
 * @param {{ declared: Set<string>, material: Set<string>, read: Set<string> }} tokens What
 *   collectTokens() returned.
 * @returns {{ index: number, rule: string, severity: string, detail: string }[]} Its findings.
 */
function checkTokens(code, tokens) {
  const finding = (index, detail) => ({ index, rule: 'unknown-token', severity: 'error', detail });
  const reads = [...code.matchAll(TOKEN_READ)]
    .filter(([, name, end]) => end === ')' && !hasToken(tokens.declared, name))
    .map(match =>
      finding(
        match.index + match[0].indexOf(match[1]),
        `${match[1]}: nothing the eco apps load declares it; read a declared name or give a fallback`
      )
    );
  const writes = declaredTokens(code)
    .filter(({ name }) => MATERIAL_TOKEN.test(name))
    .filter(({ name }) => !hasToken(tokens.material, name) && !hasToken(tokens.read, name))
    .map(({ index, name }) =>
      finding(index, `${name}: Angular Material has no such token and nothing reads it`)
    );

  return [...reads, ...writes].sort((first, second) => first.index - second.index);
}

/**
 * Reads the allow markers on the lines right above a line.
 * @param {string[]} lines The file's lines.
 * @param {number} line The finding's line, 1-based.
 * @returns {{ rule: string, reason: string }[]} The markers, nearest first.
 */
function markersAbove(lines, line) {
  const markers = [];
  for (let i = line - 2; i >= 0; i--) {
    const match = lines[i].trim().match(MARKER);
    if (!match || CLOSER[match[1]] !== match[4]) break;
    markers.push({ rule: match[2], reason: match[3].trim() });
  }

  return markers;
}

/**
 * Checks one file.
 * @param {string} root Workspace root.
 * @param {string} file Path relative to the root.
 * @param {{ declared: Set<string>, material: Set<string>, read: Set<string> }} tokens What
 *   collectTokens() returned.
 * @returns {{ file: string, line: number, severity: string, rule: string, detail: string }[]} Its findings.
 */
function checkFile(root, file, tokens) {
  let text;
  try {
    text = fs.readFileSync(path.join(root, file), 'utf8');
  } catch (error) {
    throw new FatalError(`${file}: ${error.message}`);
  }
  const isEco = SCOPE.test(file);
  const isTokenSource = TOKEN_SOURCES.some(re => re.test(file));
  let found = [];
  let code;
  if (STYLE.test(file)) {
    if (isEco) found = checkStyle(text, isTokenSource);
    code = lexStyle(text).code;
  } else if (file.endsWith('.html')) {
    if (isEco) found = checkTemplate(text, 0, text.length);
    code = lexTemplate(text);
  } else {
    const script = lexScript(text);
    if (isEco)
      found = script.templates.flatMap(({ start, end }) => checkTemplate(text, start, end));
    code = script.code;
  }
  if (!STATUS_BINDING.test(file)) found = [...found, ...checkStatusTokens(code)];
  found = [...found, ...checkTokens(code, tokens)];
  const lines = text.split('\n');
  const lineStarts = [0];
  for (let i = 0; i < text.length; i++) if (text[i] === '\n') lineStarts.push(i + 1);
  const lineOf = index => {
    let low = 0;
    let high = lineStarts.length - 1;
    while (low < high) {
      const mid = (low + high + 1) >> 1;
      if (lineStarts[mid] <= index) low = mid;
      else high = mid - 1;
    }

    return low + 1;
  };

  return found.flatMap(({ index, rule, severity, detail }) => {
    const line = lineOf(index);
    const markers = markersAbove(lines, line).filter(marker => marker.rule === rule);
    if (markers.some(marker => marker.reason !== '')) return [];
    const note = markers.length > 0 ? ' (the allow marker above gives no reason)' : '';

    return [{ file, line, severity, rule, detail: `${detail}${note}` }];
  });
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
        'Usage: node tools/scripts/check-eco-conventions.cjs [--files <path>...] [--json] [--root <dir>]\n'
      );

      return 0;
    }
    const files = listFiles(opts.root, opts.files);
    const tokens = files.length > 0 ? collectTokens(opts.root) : undefined;
    const findings = files.flatMap(file => checkFile(opts.root, file, tokens));
    const errors = findings.filter(finding => finding.severity === 'error').length;
    const infos = findings.length - errors;
    if (opts.json) {
      process.stdout.write(`${JSON.stringify({ files, findings, errors, infos }, null, 2)}\n`);
    } else {
      for (const { file, line, severity, rule, detail } of findings)
        process.stdout.write(
          `${file}:${line}  ${severity.padEnd(5)} ${rule.padEnd(17)} ${detail}\n`
        );
      const summary = `${files.length} file${files.length === 1 ? '' : 's'}, errors: ${errors}, info: ${infos}`;
      if (errors === 0) process.stdout.write(`✓ check-eco-conventions: ${summary}\n`);
      else {
        process.stdout.write(
          `✗ check-eco-conventions: ${summary}. Fix each error, or justify it with ` +
            '`/* eco:check allow <rule>: <reason> */` (`<!-- ... -->` in a template) on the line before (META-15).\n'
        );
      }
    }

    return errors === 0 ? 0 : 1;
  } catch (error) {
    if (!(error instanceof FatalError)) throw error;
    process.stderr.write(`check-eco-conventions: ${error.message}\n`);

    return 2;
  }
}

if (require.main === module) process.exitCode = main(process.argv.slice(2));

module.exports = { main, TOKEN_SOURCES };
