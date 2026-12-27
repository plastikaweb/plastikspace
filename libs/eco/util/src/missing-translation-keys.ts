/** A language file, or a group of it. */
export interface TranslationTexts {
  readonly [name: string]: string | TranslationTexts;
}

/**
 * Finds the keys that a language file has no text for. For the specs of keys that the code builds
 * at run time (`orders.status.${status}`), which `yarn i18n:validate` cannot read: the spec builds
 * them from the same constants as the code.
 * @param {TranslationTexts} texts The content of the language file.
 * @param {readonly string[]} keys The keys, in dot notation.
 * @returns {string[]} The keys with no text, an empty one or a group included.
 */
export function missingTranslationKeys(texts: TranslationTexts, keys: readonly string[]): string[] {
  return keys.filter(key => {
    const text = key
      .split('.')
      .reduce<string | TranslationTexts | undefined>(
        (group, name) =>
          typeof group === 'object' && Object.hasOwn(group, name) ? group[name] : undefined,
        texts
      );

    return typeof text !== 'string' || text.trim() === '';
  });
}
