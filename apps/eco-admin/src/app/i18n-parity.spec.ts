import ca from '../../public/i18n/ca.json';
import es from '../../public/i18n/es.json';

type TranslationTree = { [key: string]: string | TranslationTree };

/**
 * Flattens a translation file into its dotted leaf keys.
 * @param {TranslationTree} tree The translation object, or one of its branches.
 * @param {string} prefix The dotted path of the branch.
 * @returns {string[]} Every leaf key under the branch, sorted.
 */
function leafKeys(tree: TranslationTree, prefix = ''): string[] {
  return Object.entries(tree)
    .flatMap(([key, value]) =>
      typeof value === 'string' ? [`${prefix}${key}`] : leafKeys(value, `${prefix}${key}.`)
    )
    .sort();
}

/**
 * Lists the arguments of an ICU message.
 * An argument is a name followed by `,` (plural, select) or `}`, in a brace opened at an even
 * depth. A brace opened at an odd depth is the text of a plural or select branch («{fa # dies}»,
 * «{caracteres}»), which is not one, though an argument may sit inside it.
 * @param {string} message The translation.
 * @returns {string[]} The argument names, sorted.
 */
function argumentsOf(message: string): string[] {
  const names: string[] = [];
  let depth = 0;

  for (let index = 0; index < message.length; index += 1) {
    if (message[index] === '{') {
      const name = depth % 2 === 0 ? /^\{\s*(\w+)\s*[,}]/.exec(message.slice(index)) : null;

      if (name) {
        names.push(name[1]);
      }

      depth += 1;
    } else if (message[index] === '}') {
      depth -= 1;
    }
  }

  return names.sort();
}

/**
 * Lists the ICU placeholders of a translation, so a renamed argument is caught too.
 * @param {TranslationTree} tree The translation object.
 * @returns {Record<string, string[]>} The placeholder names of each leaf key.
 */
function placeholders(tree: TranslationTree): Record<string, string[]> {
  const flat: Record<string, string[]> = {};

  /**
   * Walks one branch.
   * @param {TranslationTree} branch The branch to walk.
   * @param {string} prefix The dotted path of the branch.
   */
  function walk(branch: TranslationTree, prefix: string): void {
    for (const [key, value] of Object.entries(branch)) {
      if (typeof value === 'string') {
        flat[`${prefix}${key}`] = argumentsOf(value);
      } else {
        walk(value, `${prefix}${key}.`);
      }
    }
  }

  walk(tree, '');

  return flat;
}

// `tools/scripts/validate-i18n-keys.cjs` only reports keys the code uses and the source file
// lacks. It does not compare the two languages, so that check lives here.
describe('eco-admin translation files', () => {
  it('hold the same keys in Catalan and Spanish', () => {
    expect(leafKeys(es)).toEqual(leafKeys(ca));
  });

  it('use the same placeholders in both languages', () => {
    expect(placeholders(es)).toEqual(placeholders(ca));
  });
});
