import { Location } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { AuthFeatureComponent } from '@plastik/auth/feature';
import { TRACKER_FORGOT_PASSWORD_URL, TRACKER_LOGIN_URL } from '@plastik/tracker/auth/data-access';

/**
 * The screen that says the email is on its way. It says the same whether the address has an account
 * or not. The address comes in the state of the navigation, never in the URL, and a visit without it
 * reads a text that names none.
 */
@Component({
  selector: 'tracker-forgot-password-sent',
  imports: [AuthFeatureComponent, MatButtonModule, MatIconModule, RouterLink, TranslatePipe],
  templateUrl: './tracker-forgot-password-sent.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrackerForgotPasswordSentComponent {
  protected readonly email =
    (inject(Location).getState() as { email?: string } | null)?.email ?? null;
  protected readonly loginUrl = TRACKER_LOGIN_URL;
  protected readonly forgotPasswordUrl = TRACKER_FORGOT_PASSWORD_URL;
}
