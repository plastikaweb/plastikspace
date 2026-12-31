import { DestroyRef, inject, Injectable } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatDatepickerIntl } from '@angular/material/datepicker';
import { TranslateService } from '@ngx-translate/core';

/**
 * The names the datepicker gives its buttons, in the language of the interface (`common.datepicker`).
 * Material ships them in English only, and a screen reader says them as they are.
 */
@Injectable()
export class TranslatedDatepickerIntl extends MatDatepickerIntl {
  readonly #translate = inject(TranslateService);
  readonly #destroyRef = inject(DestroyRef);

  constructor() {
    super();

    this.#updateLabels();
    this.#translate.onLangChange.pipe(takeUntilDestroyed(this.#destroyRef)).subscribe(() => {
      this.#updateLabels();
      this.changes.next();
    });
  }

  #updateLabels(): void {
    const label = (key: string): string => this.#translate.instant(`common.datepicker.${key}`);

    this.calendarLabel = label('calendar');
    this.openCalendarLabel = label('open');
    this.closeCalendarLabel = label('close');
    this.prevMonthLabel = label('previousMonth');
    this.nextMonthLabel = label('nextMonth');
    this.prevYearLabel = label('previousYear');
    this.nextYearLabel = label('nextYear');
    this.prevMultiYearLabel = label('previousYears');
    this.nextMultiYearLabel = label('nextYears');
    this.switchToMonthViewLabel = label('chooseDate');
    this.switchToMultiYearViewLabel = label('chooseMonthAndYear');
  }
}
