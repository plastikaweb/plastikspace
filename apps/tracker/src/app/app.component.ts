import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { isActive, Router, RouterOutlet } from '@angular/router';
import { SkipLinkComponent, trackKeyboardFocus } from '@plastik/shared/skip-link';

import { focusMainOnNavigation } from './focus-main-on-navigation';
import { LOAD_ERROR_PATH } from './load-error/load-error';

@Component({
  imports: [RouterOutlet, SkipLinkComponent],
  selector: 'tracker-root',
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block min-h-dvh',
  },
})
export class AppComponent {
  /**
   * Whether the load-error screen is open. It has no navigation to skip, and the skip link navigates: it
   * would leave the screen and lose the requested address.
   */
  protected readonly isLoadErrorOpen = isActive(`/${LOAD_ERROR_PATH}`, inject(Router));

  constructor() {
    trackKeyboardFocus();
    focusMainOnNavigation();
  }
}
