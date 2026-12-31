import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { TrackerTag } from '@plastik/tracker/entities';
import { tagColor, tagIcon, tagInitial } from '@plastik/tracker/util';

/**
 * The tile that stands for a tag: its icon or its first letter, on its color. An archived tag has an
 * outline and no color. It says nothing to a screen reader: the name of the tag goes next to it.
 */
@Component({
  selector: 'tracker-tag-avatar',
  imports: [MatIcon],
  template: `
    @if (icon(); as name) {
      <mat-icon class="size-[26px]! text-[26px]!">{{ name }}</mat-icon>
    } @else {
      <span class="text-title-medium leading-none font-bold">{{ initial() }}</span>
    }
  `,
  host: {
    'aria-hidden': 'true',
    class: 'rounded-medium grid size-13 shrink-0 place-items-center border-[1.5px]',
    '[class]': `tag().archived
      ? 'border-outline text-on-surface-variant border-dashed'
      : 'border-transparent bg-(--tag-bg) text-(--tag-fg)'`,
    '[attr.data-tag]': 'color()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrackerTagAvatarComponent {
  readonly tag = input.required<Pick<TrackerTag, 'name' | 'color' | 'icon' | 'archived'>>();

  protected readonly color = computed(() => tagColor(this.tag().color));
  protected readonly icon = computed(() => tagIcon(this.tag().icon));
  protected readonly initial = computed(() => tagInitial(this.tag().name));
}
