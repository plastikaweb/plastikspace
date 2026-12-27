#!/usr/bin/env node
/**
 * META-82: tests the ESLint rules of tools/scripts/eslint-rules.
 *
 * - Each rule on its own, with ESLint's RuleTester: what it reports and what it lets through.
 * - The real config: the rule warns on a virtual .ts, .spec.ts and .js file of an app and a
 *   library. A rule that is never switched on looks the same as a clean repo.
 *
 * Run: yarn lint:rules (CI: the Lint Affected step of .github/workflows/ci.yml).
 */
import path from 'node:path';
import { ESLint, RuleTester } from 'eslint';
import maxCommentLines from './eslint-rules/max-comment-lines.cjs';

const ROOT = path.resolve(import.meta.dirname, '../..');
const RULE = 'workspace/max-comment-lines';
const PROBES = ['ts', 'spec.ts', 'js'].flatMap(extension =>
  ['apps', 'libs'].map(folder => `${folder}/eslint-rule-probe/src/long-comment.${extension}`)
);

const failures = [];
const words = count => Array.from({ length: count }, (_, index) => `word ${index + 1}`);
const block = (lines, opening = '/**') =>
  [opening, ...lines.map(line => (line === '' ? ' *' : ` * ${line}`)), ' */', 'run();'].join('\n');
const run = lines => [...lines.map(line => `// ${line}`), 'run();'].join('\n');
const tooLong = (count, max = 5) => [
  { messageId: 'tooLong', data: { count: String(count), max: String(max) } },
];

const VALID = {
  'a block at the limit': block(words(5)),
  'a run of line comments at the limit': run(words(5)),
  'blank lines': block(words(5).flatMap(word => [word, ''])),
  'tags after the prose': block([...words(5), '@param a First.', '@returns {void}']),
  'a tag that wraps': block(['Adds.', '@param a First,', ...words(6)]),
  'an example': block(['Adds.', '@example', '```ts', ...words(6), '```']),
  'a @description at the limit': block([`@description ${words(1)}`, ...words(4), '@param a A.']),
  'directives in a row': run(Array(6).fill('eslint-disable-next-line no-console')),
  'a block of ESLint globals': block(words(6), '/* global a,'),
  'a directive between two runs': run([...words(4), 'prettier-ignore', ...words(4)]),
  'two runs with a blank line between them': `${run(words(4)).replace('run();', '')}\n${run(words(4))}`,
  'two runs with code between them': `${run(words(4))}\n${run(words(4))}`,
  'comments at the end of lines of code': words(6)
    .map(word => `run(); // ${word}`)
    .join('\n'),
};
const INVALID = {
  'a block over the limit': [block(words(6)), 6],
  'a plain block over the limit': [block(words(6), '/*'), 6],
  'a run of line comments over the limit': [run(words(6)), 6],
  'an empty // inside a run': [run([...words(3), '', ...words(3)]), 6],
  'prose over the limit before a tag': [block([...words(6), '@returns {void}']), 6],
  'a @description over the limit': [block(['@description', ...words(6), '@param a A.']), 6],
  'an @ word in a plain block': [block([...words(3), '@angular/core', ...words(2)], '/*'), 6],
  'a sentence that starts with global': [run(['global state', ...words(5)]), 6],
};

RuleTester.describe = (_, body) => body();
RuleTester.it = (name, body) => {
  try {
    body();
  } catch (error) {
    failures.push(`${name}: ${error.message.split('\n')[0]}`);
  }
};
new RuleTester().run('max-comment-lines', maxCommentLines, {
  valid: [
    ...Object.entries(VALID).map(([name, code]) => ({ name, code })),
    { name: 'a higher limit', code: block(words(6)), options: [{ max: 6 }] },
  ],
  invalid: [
    ...Object.entries(INVALID).map(([name, [code, count]]) => ({
      name,
      code,
      errors: tooLong(count),
    })),
    {
      name: 'a lower limit',
      code: block(words(3)),
      options: [{ max: 2 }],
      errors: tooLong(3, 2),
    },
  ],
});

// The same profile whatever the caller exports: the rule needs no type information.
delete process.env.ESLINT_TYPED;
const eslint = new ESLint({ cwd: ROOT });
for (const file of PROBES) {
  for (const [count, expected] of [
    [5, ''],
    [6, '1'],
  ]) {
    const [report] = await eslint.lintText(`${run(words(count))}\n`, {
      filePath: path.join(ROOT, file),
    });
    const found = (report?.messages ?? [])
      .filter(({ ruleId }) => ruleId === RULE)
      .map(({ severity }) => severity)
      .join();
    if (found !== expected) {
      failures.push(
        `${file}, ${count} lines: ${RULE} gave severities [${found}], not [${expected}]`
      );
    }
  }
}

if (failures.length > 0) {
  failures.forEach(failure => console.error(`✗ ${failure}`));
  process.exit(1);
}
console.log(
  `✓ max-comment-lines: ${Object.keys(VALID).length + 1} comments let through, ` +
    `${Object.keys(INVALID).length + 1} reported; a warning in ${PROBES.length} kinds of file`
);
