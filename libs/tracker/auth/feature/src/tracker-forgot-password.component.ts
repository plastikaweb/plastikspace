import { Location } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { RequestPasswordData } from '@plastik/auth/entities';
import { AuthFeatureComponent } from '@plastik/auth/feature';
import { SharedFormFeatureComponent } from '@plastik/shared/form';
import { TRACKER_LOGIN_URL } from '@plastik/tracker/auth/data-access';

import { TrackerForgotPasswordFacadeService } from './tracker-forgot-password-facade.service';

/**
 * The screen that asks for the email to set a new password. Whoever comes back because it did not
 * arrive finds the address written, which comes in the state of the navigation and never in the URL.
 */
@Component({
  selector: 'tracker-forgot-password',
  imports: [
    AuthFeatureComponent,
    MatButtonModule,
    MatIconModule,
    RouterLink,
    SharedFormFeatureComponent,
    TranslatePipe,
  ],
  templateUrl: './tracker-forgot-password.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrackerForgotPasswordComponent {
  protected readonly facade = inject(TrackerForgotPasswordFacadeService);
  protected readonly request: RequestPasswordData = {
    email: (inject(Location).getState() as { email?: string } | null)?.email ?? '',
  };
  protected readonly loginUrl = TRACKER_LOGIN_URL;
}
