import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { TrackerTag } from '@plastik/tracker/entities';
import { tagColor, tagIcon } from '@plastik/tracker/util';

/**
 * A tag as the expenses show it: its name, after its icon when it has one, on its color. What it is
 * given as content goes at its end, such as the button that takes it out.
 */
@Component({
  selector: 'tracker-tag-chip',
  imports: [MatIcon],
  template: `
    @if (icon(); as name) {
      <mat-icon aria-hidden="true" class="-ml-1 size-[18px]! shrink-0 text-[18px]!">
        {{ name }}
      </mat-icon>
    }
    <span class="truncate">{{ tag().name }}</span>
    <ng-content />
  `,
  host: {
    class:
      'text-label-large leading-label-large inline-flex min-h-9 max-w-full min-w-0 items-center gap-1.5 rounded-full border border-transparent bg-(--tag-bg) px-4 font-semibold text-(--tag-fg)',
    '[attr.data-tag]': 'color()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrackerTagChipComponent {
  readonly tag = input.required<Pick<TrackerTag, 'name' | 'color' | 'icon'>>();

  protected readonly color = computed(() => tagColor(this.tag().color));
  protected readonly icon = computed(() => tagIcon(this.tag().icon));
}
