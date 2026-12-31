import { TrackerTag } from '@plastik/tracker/entities';

/**
 * A tag in the value of the field. Without `id` it has to be written when the expense is saved: it is
 * new, or an archived one that comes back.
 */
export type TrackerTagValue = Pick<TrackerTag, 'name' | 'color' | 'icon'> & {
  readonly id?: TrackerTag['id'];
};

/** What somebody with no expenses yet is offered. None exists until an expense is saved with it. */
export const TRACKER_STARTER_TAGS: readonly TrackerTagValue[] = [
  { name: 'menjar', color: 'teula', icon: 'restaurant' },
  { name: 'supermercat', color: 'verd', icon: 'shopping_cart' },
  { name: 'transport', color: 'mari', icon: 'directions_bus' },
  { name: 'llar', color: 'blau', icon: 'home' },
  { name: 'salut', color: 'menta', icon: 'medical_services' },
  { name: 'roba', color: 'oliva', icon: 'checkroom' },
];
