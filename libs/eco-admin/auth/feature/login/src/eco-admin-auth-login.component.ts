import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { AuthFeatureComponent } from '@plastik/auth/feature';
import { SharedFormFeatureComponent } from '@plastik/shared/form';

import {
  ECO_ADMIN_LOGIN_CODE_INTRO_ID,
  EcoAdminAuthLoginFacadeService,
} from './eco-admin-auth-login-facade.service';

@Component({
  selector: 'eco-admin-auth-login',
  imports: [
    AuthFeatureComponent,
    SharedFormFeatureComponent,
    MatButtonModule,
    MatIconModule,
    RouterLink,
    TranslatePipe,
  ],
  templateUrl: './eco-admin-auth-login.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EcoAdminAuthLoginComponent {
  protected readonly facade = inject(EcoAdminAuthLoginFacadeService);
  protected readonly codeIntroId = ECO_ADMIN_LOGIN_CODE_INTRO_ID;

  readonly #host = inject<ElementRef<HTMLElement>>(ElementRef);

  constructor() {
    // The route may keep the facade across visits: the next one starts from an empty first step.
    inject(DestroyRef).onDestroy(() => this.facade.reset());
  }

  /**
   * Asks for another code. A new code empties the field, and the focus goes back to it: the button
   * that was pressed is off for the next half minute.
   */
  protected async resendCode(): Promise<void> {
    if (await this.facade.resendCode()) {
      this.#host.nativeElement.querySelector<HTMLInputElement>('input[name="code"]')?.focus();
    }
  }
}
