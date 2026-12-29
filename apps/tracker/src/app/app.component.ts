import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SkipLinkComponent, trackKeyboardFocus } from '@plastik/shared/skip-link';

import { focusMainOnNavigation } from './focus-main-on-navigation';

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
  constructor() {
    trackKeyboardFocus();
    focusMainOnNavigation();
  }
}
