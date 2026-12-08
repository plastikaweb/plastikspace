/** The most addresses one submit of the add dialog sends. The rest wait for another submit. */
export const ECO_ADMIN_ALLOWLIST_MAX_ADDRESSES = 100;

/** The most addresses, and the most characters of addresses, one lookup request asks about. */
const LOOKUP_CHUNK_ADDRESSES = 20;
const LOOKUP_CHUNK_CHARACTERS = 2000;

/**
 * What counts as an address in a pasted text: something, an at sign, something with a dot. The
 * separators are spaces, line breaks, commas and semicolons, and the angle brackets a mail program
 * puts around the address of «Anna Puig <anna@example.cat>». The server validates each one.
 */
const ADDRESS = /[^\s,;<>]+@[^\s,;<>]+\.[^\s,;<>]+/g;

/** Punctuation a pasted list leaves around an address: quotes, brackets, a closing full stop. */
const WRAPPING = /^[("'[]+|[)"'\].:!?]+$/g;

/**
 * The addresses of a text. Each comes as the server would store it (trimmed, lower-cased) and
 * once, in the order they were written.
 * @param {string} text What the administrator typed or pasted.
 * @returns {string[]} The distinct addresses.
 */
export function ecoAdminAllowlistAddressesOf(text: string): string[] {
  // `match`, never `test` or `exec`: with the `g` flag those keep their position between calls.
  const found = (text.match(ADDRESS) ?? [])
    .map(address => address.replace(WRAPPING, '').trim().toLowerCase())
    .filter(address => address.includes('@'));

  return [...new Set(found)];
}

/**
 * Splits addresses into the groups one lookup request each asks about. The filter travels in the
 * URL of a GET, so a group closes at 20 addresses or 2,000 characters, whichever comes first.
 * @param {readonly string[]} addresses The addresses to look up.
 * @returns {string[][]} The groups, in order; none for no addresses.
 */
export function ecoAdminAllowlistLookupChunks(addresses: readonly string[]): string[][] {
  const chunks: string[][] = [];
  let characters = 0;

  for (const address of addresses) {
    const last = chunks.at(-1);
    const isFull =
      !last ||
      last.length >= LOOKUP_CHUNK_ADDRESSES ||
      characters + address.length > LOOKUP_CHUNK_CHARACTERS;

    if (isFull) {
      chunks.push([address]);
      characters = address.length;
    } else {
      last.push(address);
      characters += address.length;
    }
  }

  return chunks;
}
