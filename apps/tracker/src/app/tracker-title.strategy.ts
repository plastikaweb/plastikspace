import { Injectable } from '@angular/core';
import { PrefixTitleService } from '@plastik/core/page-title';

import { TRACKER_APP_NAME } from './app-name';

/**
 * Sets the document title to "{translated route title} · plastikTracker".
 *
 * A route's `title` is a translation key, which the shared service resolves.
 */
@Injectable({ providedIn: 'root' })
export class TrackerTitleStrategy extends PrefixTitleService {
  /**
   * Writes the product name after the title, and alone for a route without one.
   * @param {string | undefined} title The translated title of the route.
   * @returns {string} The document title.
   */
  protected override getPrefixedTitle(title: string | undefined): string {
    return title ? `${title} · ${TRACKER_APP_NAME}` : TRACKER_APP_NAME;
  }
}
