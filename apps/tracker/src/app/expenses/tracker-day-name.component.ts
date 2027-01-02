import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { addDays } from '@plastik/shared/calendar-day';
import { CapitalizePipe } from '@plastik/shared/capitalize';

/** The name of a day: «Avui», «Ahir» or its day of the week. */
@Component({
  selector: 'tracker-day-name',
  imports: [CapitalizePipe, DatePipe, TranslatePipe],
  template: `{{ nearKey() ? (nearKey() | translate) : (date() | date: 'EEEE' | capitalize) }}`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrackerDayNameComponent {
  /** The day, as `YYYY-MM-DD`. */
  readonly date = input.required<string>();
  /** Today, as `YYYY-MM-DD`. */
  readonly today = input.required<string>();

  protected readonly nearKey = computed(() => {
    if (this.date() === this.today()) {
      return 'expenses.day.today';
    }

    return this.date() === addDays(this.today(), -1) ? 'expenses.day.yesterday' : '';
  });
}
