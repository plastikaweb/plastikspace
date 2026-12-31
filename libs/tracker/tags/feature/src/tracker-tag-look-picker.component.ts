import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { MatButtonToggle, MatButtonToggleGroup } from '@angular/material/button-toggle';
import { MatIcon } from '@angular/material/icon';
import { TranslatePipe } from '@ngx-translate/core';
import { TRACKER_TAG_COLORS, TRACKER_TAG_ICONS } from '@plastik/tracker/entities';

/** What each picker offers after «none», which is the empty value. */
const OPTIONS: Record<'color' | 'icon', readonly string[]> = {
  color: TRACKER_TAG_COLORS,
  icon: TRACKER_TAG_ICONS,
};

/**
 * Chooses the color or the icon of a tag, all of them in view. A group of radio buttons: one stop of
 * Tab, and the arrows move and choose. Each option says its name, since what it shows is a drawing.
 *
 * Its styles are `.tracker-look` in the styles of the application.
 */
@Component({
  selector: 'tracker-tag-look-picker',
  imports: [MatButtonToggle, MatButtonToggleGroup, MatIcon, TranslatePipe],
  template: `
    <h3 class="text-title-small leading-title-small mb-3 font-semibold" [id]="titleId()">
      {{ 'tags.look.' + kind() | translate }}
    </h3>
    <mat-button-toggle-group
      hideSingleSelectionIndicator
      class="tracker-look"
      [attr.aria-labelledby]="titleId()"
      [value]="value()"
      (change)="value.set($event.value)">
      @for (option of options(); track option) {
        <mat-button-toggle
          [value]="option"
          [aria-label]="'tags.' + kind() + '.' + (option || 'none') | translate">
          @if (kind() === 'color') {
            <span
              class="grid size-8 place-items-center rounded-full border-2 border-(--tag-mark) bg-(--tag-bg) text-(--tag-fg) forced-color-adjust-none"
              [attr.data-tag]="option">
              @if (option === value()) {
                <mat-icon aria-hidden="true" class="size-5! text-[20px]!">check</mat-icon>
              }
            </span>
          } @else if (option) {
            <mat-icon aria-hidden="true">{{ option }}</mat-icon>
          } @else {
            <span aria-hidden="true" class="text-title-medium leading-none font-bold">Aa</span>
          }
        </mat-button-toggle>
      }
    </mat-button-toggle-group>
  `,
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrackerTagLookPickerComponent {
  readonly kind = input.required<'color' | 'icon'>();
  /** The chosen option, empty for none. */
  readonly value = model.required<string>();

  protected readonly options = computed(() => ['', ...OPTIONS[this.kind()]]);
  protected readonly titleId = computed(() => `tracker-tag-look-${this.kind()}`);
}
