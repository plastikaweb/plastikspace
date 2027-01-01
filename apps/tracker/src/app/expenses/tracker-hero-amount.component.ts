import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { formatCents } from '@plastik/shared/cents';

/**
 * An amount that leads its screen, with the cents smaller than the euros. A screen reader hears it
 * whole: cut in two, it would be two numbers.
 */
@Component({
  selector: 'tracker-hero-amount',
  template: `
    <span aria-hidden="true"
      >{{ euros() }}<span class="cents">{{ cents() }}</span></span
    >
    <span class="sr-only">{{ amount() }}</span>
  `,
  styles: `
    :host {
      display: block;
      font-size: var(--amount-hero-size);
      font-variant-numeric: tabular-nums;
      font-weight: var(--amount-hero-weight);
      letter-spacing: var(--amount-hero-tracking);
      line-height: var(--amount-hero-line-height);
      overflow-wrap: anywhere;
    }

    .cents {
      font-size: 0.58em;
      letter-spacing: -0.01em;
    }

    @media (width < 360px) {
      :host {
        font-size: 2.625rem;
        line-height: 3.125rem;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrackerHeroAmountComponent {
  readonly amountCents = input.required<number>();

  protected readonly amount = computed(() => formatCents(this.amountCents()));
  protected readonly euros = computed(() => this.amount().split(',')[0]);
  protected readonly cents = computed(() => this.amount().slice(this.euros().length));
}
