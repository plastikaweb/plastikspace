import { latinize } from '@plastik/shared/latinize';

/** The most characters the name of a tag can have. */
export const MAX_TAG_NAME_LENGTH = 30;

/**
 * Turns what somebody typed into the name a tag is kept with.
 * It is in lower case, with single spaces, no commas and no `|`, which separates the tags in the CSV.
 * @param {string} text What was typed.
 * @returns {string} The name, empty when nothing is left.
 */
export function cleanTagName(text: string): string {
  const name = text.normalize('NFC').replace(/[,|]/g, ' ').replace(/\s+/g, ' ').trim();

  return [...name.toLowerCase()].slice(0, MAX_TAG_NAME_LENGTH).join('').trim();
}

/**
 * What makes the name of a tag unique: its letters, whatever their case and accents. The database only
 * ignores the case of the letters with no accent, so it takes «Òptica» and «òptica» for two names.
 * @param {string} name The name of a tag, or what was typed.
 * @returns {string} Two names with the same key are the same tag.
 */
export function tagNameKey(name: string): string {
  return latinize(cleanTagName(name)).toLowerCase();
}
