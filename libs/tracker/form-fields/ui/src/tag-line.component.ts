import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { tagColor } from '@plastik/tracker/util';

/** A tag in the list of a search: the dot of its color, its name and a note at the end. */
@Component({
  selector: 'tracker-tag-line',
  template: `
    <span
      aria-hidden="true"
      class="mx-2 size-2 shrink-0 rounded-full bg-(--tag-mark) forced-color-adjust-none"
      [attr.data-tag]="colorOf(color())"></span>
    <span class="min-w-0 flex-1 wrap-anywhere">{{ name() }}</span>
    <span class="text-on-surface-variant text-body-small leading-body-small shrink-0">
      {{ note() }}
    </span>
  `,
  host: { class: 'flex items-center gap-3' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrackerTagLineComponent {
  readonly color = input.required<string>();
  readonly name = input.required<string>();
  /** How many expenses it has, or that it is archived. Empty while that is not known. */
  readonly note = input('');

  protected readonly colorOf = tagColor;
}
