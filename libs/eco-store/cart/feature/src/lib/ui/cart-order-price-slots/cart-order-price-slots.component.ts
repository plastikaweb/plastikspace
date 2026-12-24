import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { TranslatePipe } from '@ngx-translate/core';
import { StatusVariant } from '@plastik/core/entities';
import { EcoStoreTenantLogisticsDeliveryTier } from '@plastik/eco-store/entities';

@Component({
  selector: 'eco-cart-order-price-slots',
  imports: [CurrencyPipe, MatProgressBarModule, TranslatePipe, MatIcon],
  templateUrl: './cart-order-price-slots.component.html',
  styleUrl: './cart-order-price-slots.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CartOrderPriceSlotsComponent {
  readonly tiers = input.required<EcoStoreTenantLogisticsDeliveryTier[]>();
  readonly cartTotal = input.required<number>();

  readonly sortedTiersAsc = computed(() =>
    this.tiers()
      .slice()
      .sort((first, second) => first.min - second.min)
  );

  readonly sortedTiersDesc = computed(() =>
    this.tiers()
      .slice()
      .sort((first, second) => second.min - first.min)
  );

  readonly currentTier = computed(() => {
    const total = this.cartTotal();

    return this.sortedTiersDesc().find(tier => total >= tier.min);
  });

  readonly activeTierMin = computed(() => this.currentTier()?.min);

  readonly isFree = computed(() => this.currentTier()?.cost === 0);

  /**
   * The status variant of the strip under the bar: `success` once the cart ships for free, `info`
   * while it says how much is missing. The status binding gives each one its colors.
   */
  protected readonly shippingStatus = computed<StatusVariant>(() =>
    this.isFree() ? 'success' : 'info'
  );

  readonly maxTier = computed(() => {
    const tiers = this.sortedTiersAsc();

    return tiers.length > 0 ? tiers[tiers.length - 1] : null;
  });

  readonly remainingForFree = computed(() => {
    const total = this.cartTotal();
    const tier = this.maxTier();

    if (tier === null || tier.min <= total) return 0;

    return tier.min - total;
  });

  readonly progress = computed(() => {
    const total = this.cartTotal();
    const max = this.maxTier()?.min || 1;
    let progress = (total / max) * 100;

    if (max === 0 || progress > 100) {
      progress = 100;
    }

    return progress;
  });
}
