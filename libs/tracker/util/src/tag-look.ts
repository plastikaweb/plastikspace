import {
  TRACKER_TAG_COLORS,
  TRACKER_TAG_ICONS,
  TrackerTagColor,
  TrackerTagIcon,
} from '@plastik/tracker/entities';

/**
 * The color a tag is painted with.
 * @param {string} color The color of its record, which can be any text.
 * @returns {TrackerTagColor | ''} The color, or empty when it has none that the application knows.
 */
export function tagColor(color: string): TrackerTagColor | '' {
  return TRACKER_TAG_COLORS.find(known => known === color) ?? '';
}

/**
 * The icon a tag is painted with. A name that the font does not have would show as a word.
 * @param {string} icon The icon of its record, which can be any text.
 * @returns {TrackerTagIcon | ''} The icon, or empty when it has none that the application knows.
 */
export function tagIcon(icon: string): TrackerTagIcon | '' {
  return TRACKER_TAG_ICONS.find(known => known === icon) ?? '';
}

/**
 * What stands for a tag with no icon.
 * @param {string} name The name of the tag.
 * @returns {string} Its first letter, in upper case.
 */
export function tagInitial(name: string): string {
  return ([...name.normalize('NFC').trim()][0] ?? '').toLocaleUpperCase('ca');
}
