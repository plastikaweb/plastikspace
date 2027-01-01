import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatIcon } from '@angular/material/icon';

/**
 * What a screen shows in place of its records: there are none, or they could not be read. What it is
 * given as content goes at its end, such as the button that tries again. It announces nothing: an
 * error goes inside a live region that the screen always has.
 */
@Component({
  selector: 'tracker-state-block',
  imports: [MatIcon],
  template: `
    <mat-icon
      aria-hidden="true"
      class="bg-sys-primary-container text-sys-on-primary-container! rounded-extra-large mb-3 grid! size-22! place-items-center text-[36px]!">
      {{ icon() }}
    </mat-icon>
    @if (headingLevel() === 2) {
      <h2 class="text-title-large leading-title-large font-bold">{{ heading() }}</h2>
    } @else {
      <h3 class="text-title-large leading-title-large font-bold">{{ heading() }}</h3>
    }
    <p class="text-on-surface-variant text-body-large leading-body-large max-w-prose">
      {{ body() }}
    </p>
    <ng-content />
  `,
  host: { class: 'flex flex-col items-center gap-3 px-6 py-12 text-center' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrackerStateBlockComponent {
  readonly icon = input.required<string>();
  /** The texts come already translated. */
  readonly heading = input.required<string>();
  readonly body = input.required<string>();
  /** The one that follows the heading above it on the screen. */
  readonly headingLevel = input<2 | 3>(2);
}
