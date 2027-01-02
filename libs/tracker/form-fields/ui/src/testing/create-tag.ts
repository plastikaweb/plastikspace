import { TrackerTag } from '@plastik/tracker/entities';

/**
 * A tag with invented values.
 * @param {string} name Its name.
 * @param {boolean} isArchived Whether it is no longer offered.
 * @returns {TrackerTag} The tag.
 */
export function createTag(name: string, isArchived = false): TrackerTag {
  return {
    id: `id-${name}`,
    collectionId: 'tags',
    collectionName: 'tags',
    created: new Date('2026-01-01'),
    updated: new Date('2026-01-01'),
    owner: 'me',
    name,
    color: 'cel',
    icon: '',
    archived: isArchived,
  };
}
