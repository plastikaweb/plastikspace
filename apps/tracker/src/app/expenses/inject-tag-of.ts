import { computed, inject, Signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { TrackerTag } from '@plastik/tracker/entities';
import { trackerTagsStore } from '@plastik/tracker/tags/data-access';

/** How a tag looks. */
export type TagLook = Pick<TrackerTag, 'name' | 'color' | 'icon'>;

/**
 * Finds how the tags of a filter look. Their ids come from the address, so one may have been deleted, or
 * not read yet, and then its name says so. Call it where `inject()` works.
 * @returns {Signal<(id: string) => TagLook>} The look of a tag.
 */
export function injectTagOf(): Signal<(id: string) => TagLook> {
  const store = inject(trackerTagsStore);
  const translate = inject(TranslateService);

  return computed(() => {
    const tagsById = new Map(store.tags().map(tag => [tag.id, tag]));
    const isRead = tagsById.size > 0 || store.status() === 'loaded';
    const name = translate.instant(isRead ? 'tags.deleted' : 'tags.unread');

    return id => tagsById.get(id) ?? { name, color: '', icon: '' };
  });
}
