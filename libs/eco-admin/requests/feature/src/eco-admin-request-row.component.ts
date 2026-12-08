import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { EcoTenantRequest, TENANT_REQUEST_STATUS_CHIPS } from '@plastik/eco/entities';
import { ecoPbDate } from '@plastik/eco/util';
import { ecoAdminRequestAge, ecoAdminRgpdChip } from '@plastik/eco-admin/requests/data-access';
import { SharedChipComponent } from '@plastik/shared/chip/ui';

import {
  ECO_ADMIN_REQUEST_MARKERS,
  ECO_ADMIN_REQUEST_TITLE_KEYS,
  ecoAdminRequestExcerpt,
} from './eco-admin-request-view';

/**
 * One row of the card queue of Sol·licituds (design round 27.2: the second row grammar, not a
 * table). Its title is the real link to the detail, stretched over the whole row; its accessible
 * name says the title and the meta line, then what it opens (round 27.1).
 *
 * The end of the row carries one thing: the deadline chip on an account deletion (AREQ-02, always
 * there), the age on any other pending request, the resolution on a resolved one.
 *
 * A pending message also carries a «×» of its own, above the stretched link, that asks to discard
 * it without opening it (AREQ-08: spam from the public form must be quick to remove).
 */
@Component({
  selector: 'eco-admin-request-row',
  imports: [DatePipe, MatIcon, MatIconButton, RouterLink, SharedChipComponent, TranslatePipe],
  templateUrl: './eco-admin-request-row.component.html',
  styleUrl: './eco-admin-request-row.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EcoAdminRequestRowComponent {
  /** The request. */
  readonly request = input.required<EcoTenantRequest>();

  /** In-progress orders of its linked account, when it has one; null leaves them out. */
  readonly inFlightOrders = input<number | null>(null);

  /** The instant its clock and age are computed against. */
  readonly now = input.required<Date>();

  /** The «×» of a pending message was pressed. */
  readonly discard = output<EcoTenantRequest>();

  protected readonly marker = computed(() => ECO_ADMIN_REQUEST_MARKERS[this.request().type]);
  protected readonly titleKey = computed(() => ECO_ADMIN_REQUEST_TITLE_KEYS[this.request().type]);
  protected readonly isPending = computed(() => this.request().status === 'PENDING');
  protected readonly canDiscard = computed(
    () => this.isPending() && this.request().type === 'CONTACT'
  );
  protected readonly excerpt = computed(() => ecoAdminRequestExcerpt(this.request().message));
  protected readonly resolvedAt = computed(() => {
    const processedAt = this.request().processedAt;

    return processedAt ? ecoPbDate(processedAt) : null;
  });

  /** The deadline chip of a pending account deletion. */
  protected readonly clockChip = computed(() => {
    const request = this.request();

    return request.status === 'PENDING' && request.type === 'ACCOUNT_DELETION'
      ? ecoAdminRgpdChip(request, this.now())
      : null;
  });

  /** The resolution chip of a resolved request. */
  protected readonly statusChip = computed(() => {
    const status = this.request().status;

    return status === 'PENDING'
      ? null
      : {
          labelKey: TENANT_REQUEST_STATUS_CHIPS.labels[status],
          icon: TENANT_REQUEST_STATUS_CHIPS.icons[status],
          type: TENANT_REQUEST_STATUS_CHIPS.types[status],
        };
  });

  protected readonly age = computed(() => ecoAdminRequestAge(this.request().created, this.now()));

  /**
   * Joins the parts of the meta line that have something to say.
   * @param {string[]} parts The email, the orders, the excerpt, the resolution.
   * @returns {string} The meta line.
   */
  protected joinMeta(parts: string[]): string {
    return parts.filter(part => part !== '').join(' · ');
  }
}
