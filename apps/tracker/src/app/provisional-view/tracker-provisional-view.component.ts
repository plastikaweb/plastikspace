import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

import { TRACKER_APP_NAME } from '../app-name';

/**
 * What the app shows until it has a shell: its name and a line saying that it is not built yet.
 * It carries the page's main landmark, the target of the skip link; the shell takes it in BAS-06.
 */
@Component({
  selector: 'tracker-provisional-view',
  imports: [TranslatePipe],
  templateUrl: './tracker-provisional-view.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrackerProvisionalViewComponent {
  protected readonly appName = TRACKER_APP_NAME;
}
