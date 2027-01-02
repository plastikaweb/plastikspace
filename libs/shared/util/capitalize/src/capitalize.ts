/**
 * A text with its first letter in upper case, and the rest as it comes: «dilluns» gives «Dilluns».
 * @param {string} text The text.
 * @param {string} locale The language of the text, which decides the upper case of some letters.
 * @returns {string} The text with its first letter in upper case.
 */
export function capitalize(text: string, locale: string): string {
  return text.charAt(0).toLocaleUpperCase(locale) + text.slice(1);
}
