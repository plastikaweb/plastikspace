import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { AuthFeatureComponent } from '@plastik/auth/feature';
import { SharedFormFeatureComponent } from '@plastik/shared/form';
import { TRACKER_LOGIN_URL } from '@plastik/tracker/auth/data-access';

import { TrackerResetPasswordFacadeService } from './tracker-reset-password-facade.service';

/**
 * The screen that the link of the email opens, to set a new password. Once the flow ends, the shared
 * auth screen draws how it ended in place of the form.
 */
@Component({
  selector: 'tracker-reset-password',
  imports: [
    AuthFeatureComponent,
    MatButtonModule,
    MatIconModule,
    RouterLink,
    SharedFormFeatureComponent,
    TranslatePipe,
  ],
  templateUrl: './tracker-reset-password.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrackerResetPasswordComponent {
  protected readonly facade = inject(TrackerResetPasswordFacadeService);
  protected readonly loginUrl = TRACKER_LOGIN_URL;
}
