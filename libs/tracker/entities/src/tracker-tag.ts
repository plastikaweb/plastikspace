import { BasePocketBaseEntityNameless } from '@plastik/core/entities';

/**
 * The colors a tag can have, in the order they are offered. Each one has its `--tag-<color>-*` tokens
 * and its `[data-tag]` rule in the application.
 */
export const TRACKER_TAG_COLORS = [
  'blau',
  'oliva',
  'porpra',
  'violeta',
  'verd',
  'rosa',
  'mostassa',
  'mari',
  'menta',
  'canyella',
  'cel',
  'teula',
] as const;

export type TrackerTagColor = (typeof TRACKER_TAG_COLORS)[number];

/**
 * The icons a tag can have, in the order they are offered: names of Material Symbols, all of them in
 * the font of the application.
 */
export const TRACKER_TAG_ICONS = [
  'restaurant',
  'shopping_basket',
  'shopping_cart',
  'local_cafe',
  'wine_bar',
  'bakery_dining',
  'home',
  'key',
  'chair',
  'mop',
  'bolt',
  'water_drop',
  'local_fire_department',
  'wifi',
  'call',
  'autorenew',
  'directions_bus',
  'directions_car',
  'train',
  'pedal_bike',
  'flight',
  'luggage',
  'local_gas_station',
  'medical_services',
  'fitness_center',
  'checkroom',
  'menu_book',
  'music_note',
  'theater_comedy',
  'movie',
  'sports_esports',
  'school',
  'work',
  'laptop_mac',
  'redeem',
  'pets',
  'child_care',
  'build',
  'park',
  'savings',
  'account_balance',
  'payments',
] as const;

export type TrackerTagIcon = (typeof TRACKER_TAG_ICONS)[number];

/** A record of `tags`. */
export interface TrackerTag extends BasePocketBaseEntityNameless {
  owner: string;
  name: string;
  /** One of `TRACKER_TAG_COLORS`, or empty. The collection takes any text. */
  color: string;
  /** One of `TRACKER_TAG_ICONS`, or empty. The collection takes any text. */
  icon: string;
  /** An archived tag is no longer offered, and its expenses keep it. */
  archived: boolean;
}
