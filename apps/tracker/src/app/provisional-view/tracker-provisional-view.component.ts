import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { TranslatePipe } from '@ngx-translate/core';
import { leaveWhenSignedOut, trackerSessionStore } from '@plastik/tracker/auth/data-access';

import { TRACKER_APP_NAME } from '../app-name';

/**
 * What a signed-in user sees until the app has a shell: its name, a line saying that it is not built
 * yet and the way out. It carries the page's main landmark, the target of the skip link; the shell
 * takes it in BAS-06, and the way out moves to its settings.
 */
@Component({
  selector: 'tracker-provisional-view',
  imports: [MatButtonModule, MatIconModule, TranslatePipe],
  templateUrl: './tracker-provisional-view.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrackerProvisionalViewComponent {
  protected readonly appName = TRACKER_APP_NAME;
  protected readonly session = inject(trackerSessionStore);

  constructor() {
    leaveWhenSignedOut();
  }
}
