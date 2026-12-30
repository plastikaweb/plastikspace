import { TrackerTag } from '@plastik/tracker/entities';

import { cleanTagName, tagNameKey } from './tag-names';

/** What the options need to know of a tag. */
export type TagOptionSource = Pick<TrackerTag, 'name' | 'archived'>;

/**
 * One of the things that somebody typing a tag can pick:
 *
 * - `existing`: a tag there is. With `isSimilar`, its name is almost the one typed: ask if it is the same.
 * - `restore`: an archived tag with the name typed. Picking it brings it back.
 * - `create`: a new tag with the name typed.
 */
export type TagOption<T extends TagOptionSource = TrackerTag> =
  | { readonly kind: 'existing'; readonly tag: T; readonly isSimilar: boolean }
  | { readonly kind: 'restore'; readonly tag: T }
  | { readonly kind: 'create'; readonly name: string };

/** The most tags the options have. The one that creates is not counted. */
const MAX_TAGS = 5;

/** The fewest letters somebody has to type before a tag is taken for similar. */
const MIN_SIMILAR_LENGTH = 4;

/** From which rank a tag goes behind creating a new one. */
const RANK_BEHIND_CREATE = 3;

/** How the words that change their last letters end, in singular and in plural. */
const PLURAL_CHANGES = [
  ['a', 'es'],
  ['ca', 'ques'],
  ['ga', 'gues'],
  ['ja', 'ges'],
] as const;

/**
 * Whether one of two keys is the plural of the other.
 * So are «restaurants» of «restaurant», «gasos» of «gas», «compres» of «compra» and «botigues» of «botiga».
 * @param {string} one A key.
 * @param {string} other Another one.
 * @returns {boolean} In either order.
 */
function isPlural(one: string, other: string): boolean {
  const [short, long] = one.length < other.length ? [one, other] : [other, one];

  return (
    ['s', 'es', 'os', 'ns', 'sos'].some(ending => long === short + ending) ||
    PLURAL_CHANGES.some(
      ([singular, plural]) =>
        short.endsWith(singular) && long === short.slice(0, -singular.length) + plural
    )
  );
}

/**
 * How many letters have to be added, removed or changed to turn a word into another.
 * @param {string} from A word.
 * @param {string} to Another one.
 * @returns {number} The Levenshtein distance.
 */
function letterDistance(from: string, to: string): number {
  let previous = Array.from({ length: to.length + 1 }, (_, index) => index);

  for (let row = 1; row <= from.length; row++) {
    const current = [row];

    for (let column = 1; column <= to.length; column++) {
      const change = from[row - 1] === to[column - 1] ? 0 : 1;

      current.push(
        Math.min(previous[column] + 1, current[column - 1] + 1, previous[column - 1] + change)
      );
    }

    previous = current;
  }

  return previous[to.length];
}

/**
 * Whether what somebody is typing is almost the name of a tag, so that they may mean that one.
 * It is its singular or its plural, or one letter away: up to two in words of six or more.
 *
 * The start of the name is not similar: «menj» is «menjar» half typed.
 * @param {string} typedKey The key of what was typed.
 * @param {string} key The key of the name of a tag.
 * @returns {boolean} False for the same name, and for a shorter word.
 */
function isSimilar(typedKey: string, key: string): boolean {
  if (typedKey.length < MIN_SIMILAR_LENGTH || typedKey === key) {
    return false;
  }

  return (
    isPlural(typedKey, key) ||
    (!key.startsWith(typedKey) && letterDistance(typedKey, key) <= (typedKey.length < 6 ? 1 : 2))
  );
}

/**
 * Where a tag goes among the options.
 * @param {string} typedKey The key of what was typed.
 * @param {string} key The key of the name of a tag.
 * @returns {number | null} The lowest goes first; null when the tag has nothing to do with it.
 */
function rankTag(typedKey: string, key: string): number | null {
  if (key === typedKey) return 0;
  if (typedKey.length >= MIN_SIMILAR_LENGTH && isPlural(typedKey, key)) return 1;
  // The start of any of its words.
  if (` ${key}`.includes(` ${typedKey}`)) return 2;
  if (isSimilar(typedKey, key)) return RANK_BEHIND_CREATE;

  return key.includes(typedKey) ? RANK_BEHIND_CREATE + 1 : null;
}

/**
 * What to offer to somebody typing a tag. The first option is the one that Enter picks, so what only
 * looks like the name typed goes behind creating it: «rosa» creates «rosa» and does not pick «roba».
 *
 * An archived tag is only offered by its name.
 * @template T
 * @param {string} typed What was typed.
 * @param {readonly T[]} tags Every tag there is, the archived ones too, with the most used first: the
 * ones that match equally well keep that order.
 * @param {readonly string[]} chosen The names already chosen, which are not offered again.
 * @returns {TagOption<T>[]} The options, none when nothing was typed.
 */
export function tagOptions<T extends TagOptionSource>(
  typed: string,
  tags: readonly T[],
  chosen: readonly string[] = []
): TagOption<T>[] {
  const name = cleanTagName(typed);

  if (!name) {
    return [];
  }

  const typedKey = tagNameKey(name);
  const chosenKeys = new Set(chosen.map(tagNameKey));
  const matches = tags
    .map(tag => ({ tag, key: tagNameKey(tag.name) }))
    .filter(({ tag, key }) => !chosenKeys.has(key) && (!tag.archived || key === typedKey))
    .map(({ tag, key }) => ({ tag, key, rank: rankTag(typedKey, key) }))
    .filter((match): match is typeof match & { rank: number } => match.rank !== null)
    .sort((one, other) => one.rank - other.rank)
    .slice(0, MAX_TAGS);
  const optionsOf = (found: typeof matches): TagOption<T>[] =>
    found.map(({ tag, key }) =>
      tag.archived
        ? { kind: 'restore', tag }
        : { kind: 'existing', tag, isSimilar: isSimilar(typedKey, key) }
    );
  const isTaken = chosenKeys.has(typedKey) || matches.some(({ rank }) => rank === 0);

  return [
    ...optionsOf(matches.filter(({ rank }) => rank < RANK_BEHIND_CREATE)),
    ...(isTaken ? [] : [{ kind: 'create' as const, name }]),
    ...optionsOf(matches.filter(({ rank }) => rank >= RANK_BEHIND_CREATE)),
  ];
}
