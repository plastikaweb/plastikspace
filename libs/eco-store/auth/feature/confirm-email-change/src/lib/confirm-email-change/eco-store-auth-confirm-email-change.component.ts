import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { AUTH_FORM_FACADE } from '@plastik/auth/entities';
import { AuthFeatureComponent } from '@plastik/auth/feature';
import { SharedFormFeatureComponent } from '@plastik/shared/form';

@Component({
  selector: 'eco-store-auth-confirm-email-change',
  imports: [TranslatePipe, AuthFeatureComponent, SharedFormFeatureComponent],
  templateUrl: './eco-store-auth-confirm-email-change.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EcoStoreAuthConfirmEmailChangeComponent {
  protected readonly facade = inject(AUTH_FORM_FACADE);
}
