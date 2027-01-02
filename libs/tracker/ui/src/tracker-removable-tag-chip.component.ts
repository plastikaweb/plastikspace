import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  output,
  viewChild,
} from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { TrackerTag } from '@plastik/tracker/entities';

import { TrackerTagChipComponent } from './tracker-tag-chip.component';

/**
 * A tag with a button at its end that takes it out. It only says that it was pressed: whoever shows it
 * takes the tag out and keeps the focus near `removeButton`, which goes with it.
 */
@Component({
  selector: 'tracker-removable-tag-chip',
  imports: [MatIcon, TrackerTagChipComponent],
  template: `
    <tracker-tag-chip [tag]="tag()">
      <button
        #removeButton
        type="button"
        class="-mr-4 -ml-1.5 grid size-9 shrink-0 cursor-pointer place-items-center rounded-full"
        [attr.aria-label]="removeLabel()"
        (click)="removed.emit($event)">
        <mat-icon aria-hidden="true" class="size-[18px]! text-[18px]!">close</mat-icon>
      </button>
    </tracker-tag-chip>
  `,
  host: { class: 'contents' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrackerRemovableTagChipComponent {
  readonly tag = input.required<Pick<TrackerTag, 'name' | 'color' | 'icon'>>();
  /** The name of the button, already translated. It says which tag goes. */
  readonly removeLabel = input.required<string>();
  /** The press on the button, for who has to stop it there. */
  readonly removed = output<MouseEvent>();

  readonly removeButton = viewChild.required<ElementRef<HTMLButtonElement>>('removeButton');
}
