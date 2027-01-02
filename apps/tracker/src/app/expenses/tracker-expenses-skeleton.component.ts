import { ChangeDetectionStrategy, Component } from '@angular/core';

/** The bones of each day while they load: the widths of the name, the tags and the amount of each row. */
const SKELETON_DAYS = [
  { heading: '96px', rows: [['60%', '75%', '64px']] },
  {
    heading: '110px',
    rows: [
      ['45%', '60%', '56px'],
      ['70%', '50%', '72px'],
    ],
  },
  { heading: '84px', rows: [['52%', '66%', '60px']] },
];

/** What the list shows while it loads: bones in the shape of the total and of some days. */
@Component({
  selector: 'tracker-expenses-skeleton',
  template: `
    <div
      class="bg-surface-container-low rounded-extra-large mb-11 flex flex-col gap-3 px-7 py-[26px]">
      <span class="bg-surface-variant rounded-extra-small h-4 w-[90px]"></span>
      <span class="bg-surface-variant rounded-small h-11 w-[210px]"></span>
      <span class="bg-surface-variant rounded-extra-small h-3.5 w-[230px] max-w-full"></span>
    </div>
    @for (day of days; track $index) {
      <div class="pb-7">
        <span
          class="bg-surface-variant rounded-extra-small mx-1.5 mb-3.5 block h-4"
          [style.width]="day.heading"></span>
        <div class="bg-surface-container-low rounded-large py-1.5">
          @for (row of day.rows; track $index) {
            <div class="flex min-h-20 items-center gap-4 pr-5 pl-4">
              <span class="bg-surface-variant rounded-medium size-13 shrink-0"></span>
              <span class="flex flex-1 flex-col gap-2">
                <span
                  class="bg-surface-variant rounded-extra-small h-4"
                  [style.width]="row[0]"></span>
                <span
                  class="bg-surface-variant rounded-extra-small h-3"
                  [style.width]="row[1]"></span>
              </span>
              <span
                class="bg-surface-variant rounded-extra-small h-4"
                [style.width]="row[2]"></span>
            </div>
          }
        </div>
      </div>
    }
  `,
  host: { 'aria-hidden': 'true', class: 'block motion-safe:animate-pulse' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrackerExpensesSkeletonComponent {
  protected readonly days = SKELETON_DAYS;
}
