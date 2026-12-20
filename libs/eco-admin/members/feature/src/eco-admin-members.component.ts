import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { MatTabLink, MatTabNav, MatTabNavPanel } from '@angular/material/tabs';
import { RouterLink, RouterOutlet } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { EcoAdminAllowlistComponent } from './eco-admin-allowlist.component';
import { ECO_ADMIN_MEMBERS_TITLE_ID } from './eco-admin-members-title';

/**
 * The members section of a tenant administrator: its heading and its two tabs, «Socis» and
 * «Llista blanca», each a child route (eco-admin AP-1 1.4, AMBR-04).
 *
 * The heading belongs to the whole section: its line under the title says what the tab on screen
 * is for, and the actions that only touch one tab live inside that tab. The tabs are the two views
 * of the design, drawn as pills at the start on Material's tab links.
 */
@Component({
  selector: 'eco-admin-members',
  imports: [
    MatIcon,
    MatTabLink,
    MatTabNav,
    MatTabNavPanel,
    RouterLink,
    RouterOutlet,
    TranslatePipe,
  ],
  templateUrl: './eco-admin-members.component.html',
  styleUrl: './eco-admin-members.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EcoAdminMembersComponent {
  protected readonly titleId = ECO_ADMIN_MEMBERS_TITLE_ID;
  /** Whether the tab on screen is the allowlist. */
  protected readonly isAllowlist = signal(false);

  /**
   * Follows the tab on screen.
   * @param {unknown} page The component the outlet has just activated.
   * @returns {void}
   */
  protected onActivate(page: unknown): void {
    this.isAllowlist.set(page instanceof EcoAdminAllowlistComponent);
  }
}
