import { formatDate } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  LOCALE_ID,
} from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { addDays } from '@plastik/shared/calendar-day';

import { capitalize } from './expense-days';

/** The name of a day: «Avui», «Ahir» or its day of the week. */
@Component({
  selector: 'tracker-day-name',
  imports: [TranslatePipe],
  template: `{{ nearKey() ? (nearKey() | translate) : weekday() }}`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrackerDayNameComponent {
  readonly #locale = inject(LOCALE_ID);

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
  protected readonly weekday = computed(() =>
    capitalize(formatDate(this.date(), 'EEEE', this.#locale), this.#locale)
  );
}
