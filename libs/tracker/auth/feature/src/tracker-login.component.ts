import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { AuthFeatureComponent } from '@plastik/auth/feature';
import { SharedFormFeatureComponent } from '@plastik/shared/form';
import { TRACKER_FORGOT_PASSWORD_URL } from '@plastik/tracker/auth/data-access';

import { TrackerLoginFacadeService } from './tracker-login-facade.service';

/**
 * The sign-in screen. There is no way to create an account: the app has a single user.
 */
@Component({
  selector: 'tracker-login',
  imports: [
    AuthFeatureComponent,
    MatButtonModule,
    RouterLink,
    SharedFormFeatureComponent,
    TranslatePipe,
  ],
  templateUrl: './tracker-login.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrackerLoginComponent {
  protected readonly facade = inject(TrackerLoginFacadeService);
  protected readonly forgotPasswordUrl = TRACKER_FORGOT_PASSWORD_URL;
}
