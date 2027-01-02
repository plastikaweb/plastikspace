import { latinize } from './latinize';

/**
 * Writes a text with no accents and in lower case, to search in it or to compare it with another.
 * Some records are stored with the result, so a change here leaves them out of the searches.
 * @param {string} text The text as a person wrote it.
 * @returns {string} The same for «Òptica» and «optica». Spaces and punctuation stay as they are.
 */
export function normalizeText(text: string): string {
  return latinize(text).toLowerCase();
}
