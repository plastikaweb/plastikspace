/**
 * META-82 — ESLint rule: a comment has at most `max` lines of prose (5 by default).
 *
 * A comment is one block comment, or a run of `//` comments on consecutive lines with no code
 * between them. Blank lines, the `*` gutter and tool directives do not count. In a JSDoc block
 * the prose ends at the first tag: a wrapped `@param` or an `@example` is not prose. The text of
 * `@description` is.
 *
 * It is not in tools/eslint-rules: @nx/eslint-plugin loads that folder by itself on every lint and
 * needs an index and a tsconfig.json there. `nx.json` lists this folder in the inputs of `lint`.
 */

const DEFAULT_MAX = 5;
const DIRECTIVE = /^\s*(eslint-|@ts-|prettier-ignore|istanbul ignore|v8 ignore|c8 ignore)/;
/** The configuration comments that ESLint reads in block comments only. */
const BLOCK_DIRECTIVE = /^\s*(eslint|globals?|exported)\s/;

/**
 * Whether a comment speaks to a tool.
 * @param {import('estree').Comment} comment The comment.
 * @returns {boolean} True for a directive.
 */
function isDirective({ type, value }) {
  return DIRECTIVE.test(value) || (type === 'Block' && BLOCK_DIRECTIVE.test(value));
}

/**
 * Counts the lines of prose of a comment.
 * @param {import('estree').Comment} comment The comment.
 * @returns {number} Its lines with text, up to the first JSDoc tag that is not `@description`.
 */
function proseLines({ type, value }) {
  if (type !== 'Block') return value.trim() === '' ? 0 : 1;
  const isJsdoc = value.startsWith('*');
  let isProse = true;
  let count = 0;
  for (const line of value.split('\n')) {
    let text = line.replace(/^\s*\*+/, '').trim();
    const tag = isJsdoc ? text.match(/^@(\w+)/)?.[1] : undefined;
    if (tag) {
      isProse = tag === 'description';
      text = text.slice(tag.length + 1).trim();
    }
    if (isProse && text !== '') count++;
  }

  return count;
}

/**
 * Groups the comments of a file.
 * @param {import('eslint').SourceCode} sourceCode The file.
 * @returns {{ start: object, end: object, lines: number }[]} Each comment with its lines of prose.
 */
function readComments(sourceCode) {
  const groups = [];
  let run = null;
  for (const comment of sourceCode.getAllComments()) {
    if (isDirective(comment) || !['Block', 'Line'].includes(comment.type)) {
      run = null;
      continue;
    }
    const lines = proseLines(comment);
    const isNextLine =
      run !== null &&
      comment.type === 'Line' &&
      comment.loc.start.line === run.end.line + 1 &&
      sourceCode.text.slice(run.offset, comment.range[0]).trim() === '';
    if (isNextLine) {
      run.lines += lines;
      run.end = comment.loc.end;
      run.offset = comment.range[1];
      continue;
    }
    const group = {
      start: comment.loc.start,
      end: comment.loc.end,
      offset: comment.range[1],
      lines,
    };
    groups.push(group);
    run = comment.type === 'Line' ? group : null;
  }

  return groups;
}

/** @type {import('eslint').Rule.RuleModule} */
module.exports = {
  meta: {
    type: 'suggestion',
    docs: { description: 'Limit the lines of prose of a comment.' },
    schema: [
      {
        type: 'object',
        properties: { max: { type: 'integer', minimum: 1 } },
        additionalProperties: false,
      },
    ],
    messages: {
      tooLong:
        'This comment has {{count}} lines of prose, more than {{max}}. Keep the reason in a short ' +
        'note and move the rest to documentation/ or to the pull request.',
    },
  },
  create(context) {
    const max = context.options[0]?.max ?? DEFAULT_MAX;

    return {
      Program() {
        for (const { start, end, lines } of readComments(context.sourceCode)) {
          if (lines <= max) continue;
          context.report({
            loc: { start, end },
            messageId: 'tooLong',
            data: { count: String(lines), max: String(max) },
          });
        }
      },
    };
  },
};
