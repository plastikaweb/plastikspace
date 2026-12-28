import { Injectable, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';

import { TRACKER_APP_NAME } from './app-name';

/**
 * Sets the document title to "{translated route title} · plastikTracker".
 *
 * A route's `title` is a translation key. The app has one language, loaded before the first
 * navigation, so the title is written once per navigation.
 */
@Injectable({ providedIn: 'root' })
export class TrackerTitleStrategy extends TitleStrategy {
  readonly #title = inject(Title);
  readonly #translate = inject(TranslateService);

  /**
   * Writes the document title of the activated route.
   * @param {RouterStateSnapshot} snapshot The router state the navigation ended in.
   */
  override updateTitle(snapshot: RouterStateSnapshot): void {
    const titleKey = this.buildTitle(snapshot);

    this.#title.setTitle(
      titleKey ? `${this.#translate.instant(titleKey)} · ${TRACKER_APP_NAME}` : TRACKER_APP_NAME
    );
  }
}
