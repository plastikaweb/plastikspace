import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { TrackerTag } from '@plastik/tracker/entities';
import { tagColor, tagIcon, tagInitial } from '@plastik/tracker/util';

/** How many tags fit in the tile. */
const MAX_TAGS = 3;

/** Where the color of each tag is whole, by how many there are. Between two of them they blend. */
const COLOR_STOPS: Record<number, readonly number[]> = { 2: [15, 85], 3: [12, 50, 88] };

/**
 * The tile that stands for an expense: the icons or first letters of up to three of its tags, on their
 * colors. A planned expense has an outline and no color. It says nothing to a screen reader: the
 * names of the tags go next to it.
 */
@Component({
  selector: 'tracker-expense-tile',
  imports: [MatIcon],
  template: `
    @for (face of faces(); track $index) {
      <span
        class="grid place-items-center text-[19px] leading-none font-bold"
        [attr.data-tag]="face.color"
        [class.text-[26px]]="faces().length === 1"
        [class.col-span-2]="faces().length === 3 && $first"
        [class.text-(--tag-fg)]="!isPlanned()">
        @if (face.icon) {
          <mat-icon class="size-[1em]! text-[1em]!">{{ face.icon }}</mat-icon>
        } @else {
          <span class="text-[.72em]">{{ face.initial }}</span>
        }
      </span>
    }
  `,
  host: {
    'aria-hidden': 'true',
    class: 'rounded-medium grid size-13 shrink-0 place-content-center border-[1.5px]',
    '[class]': `isPlanned()
      ? 'border-outline text-on-surface-variant border-dashed'
      : 'border-transparent bg-origin-border'`,
    '[class.gap-1]': 'faces().length === 2',
    '[class.gap-x-1]': 'faces().length === 3',
    '[class.gap-y-0.5]': 'faces().length === 3',
    '[class.grid-cols-[auto_auto]]': 'faces().length > 1',
    '[style.background]': 'background()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrackerExpenseTileComponent {
  readonly tags = input.required<readonly Pick<TrackerTag, 'name' | 'color' | 'icon'>[]>();
  readonly isPlanned = input(false);

  protected readonly faces = computed(() =>
    this.tags()
      .slice(0, MAX_TAGS)
      .map(({ name, color, icon }) => ({
        color: tagColor(color),
        icon: tagIcon(icon),
        initial: tagInitial(name),
      }))
  );
  protected readonly background = computed(() => {
    if (this.isPlanned()) {
      return null;
    }

    const colors = this.faces().map(({ color }) => `var(--tag-${color || 'none'}-bg)`);
    const stops = COLOR_STOPS[colors.length];

    return stops
      ? `linear-gradient(135deg in oklab, ${colors.map((color, index) => `${color} ${stops[index]}%`).join(', ')})`
      : (colors[0] ?? 'var(--tag-none-bg)');
  });
}
