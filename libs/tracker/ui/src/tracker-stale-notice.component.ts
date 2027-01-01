import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { TranslatePipe } from '@ngx-translate/core';

/**
 * Says that what is on screen is old, because the last read failed, and offers to try again. It
 * announces nothing: it goes inside a live region that the screen always has.
 */
@Component({
  selector: 'tracker-stale-notice',
  imports: [MatButton, TranslatePipe],
  template: `
    <p class="text-body-medium leading-body-medium flex-1 basis-60">{{ text() }}</p>
    <button matButton class="text-status-fg!" type="button" (click)="retried.emit()">
      {{ 'error.load.retry' | translate }}
    </button>
  `,
  host: {
    class:
      'bg-status-bg text-status-fg rounded-medium mb-4 flex flex-wrap items-center gap-x-4 gap-y-1 py-2 pr-2 pl-4',
    'data-status': 'warning',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrackerStaleNoticeComponent {
  /** What is old, already translated. */
  readonly text = input.required<string>();

  /** Asked to try again. */
  readonly retried = output();
}
