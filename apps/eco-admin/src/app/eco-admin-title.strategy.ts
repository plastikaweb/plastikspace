import { Injectable } from '@angular/core';
import { PrefixTitleService } from '@plastik/core/page-title';
import { ECO_ADMIN_APP_NAME } from '@plastik/eco-admin/entities';

/**
 * Sets the document title to "{translated route title} · Eco Admin".
 *
 * A route's `title` is a translation key. The shared service resolves it, and writes the title again
 * when the interface language changes, so the tab never keeps the previous language.
 */
@Injectable({ providedIn: 'root' })
export class EcoAdminTitleStrategy extends PrefixTitleService {
  /**
   * Writes the product name after the title, and alone for a route without one.
   * @param {string | undefined} title The translated title of the route.
   * @returns {string} The document title.
   */
  protected override getPrefixedTitle(title: string | undefined): string {
    return title ? `${title} · ${ECO_ADMIN_APP_NAME}` : ECO_ADMIN_APP_NAME;
  }
}
