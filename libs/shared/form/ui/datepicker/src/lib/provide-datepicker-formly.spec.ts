import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatDatepickerIntl } from '@angular/material/datepicker';
import { FormlyFieldConfig, FormlyForm, provideFormlyCore } from '@ngx-formly/core';
import { withFormlyFormField } from '@ngx-formly/material/form-field';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { ca } from 'date-fns/locale';

import { provideDatepickerFormly } from './provide-datepicker-formly';

@Component({
  imports: [ReactiveFormsModule, FormlyForm],
  template: `<form [formGroup]="form">
    <formly-form [form]="form" [fields]="fields" [model]="model" />
  </form>`,
})
class HostComponent {
  readonly form = new FormGroup({});
  readonly model = { day: new Date(2026, 11, 25) };
  readonly fields: FormlyFieldConfig[] = [
    {
      key: 'day',
      type: 'datepicker',
      props: { label: 'Data', datepickerOptions: { min: new Date(2026, 10, 10) } },
    },
  ];
}

describe('provideDatepickerFormly', () => {
  let fixture: ComponentFixture<HostComponent>;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideTranslateService(),
        provideFormlyCore([withFormlyFormField()]),
        provideDatepickerFormly(ca),
      ],
    });

    const translate = TestBed.inject(TranslateService);

    translate.setTranslation('ca', { common: { datepicker: { open: 'Obre el calendari' } } });
    translate.setTranslation('es', { common: { datepicker: { open: 'Abre el calendario' } } });
    translate.use('ca');

    fixture = TestBed.createComponent(HostComponent);
    await fixture.whenStable();
  });

  const dayInput = (): HTMLInputElement => fixture.nativeElement.querySelector('input');

  const type = async (text: string): Promise<void> => {
    dayInput().value = text;
    dayInput().dispatchEvent(new Event('input'));
    await fixture.whenStable();
  };

  it('should write the date as the locale does', () => {
    expect(dayInput().value).toMatch(/^25\/12\/(20)?26$/);
  });

  it('should read a typed date with the day first', async () => {
    await type('03/02/2026');

    expect(fixture.componentInstance.form.value).toEqual({ day: new Date(2026, 1, 3) });
  });

  it('should reject a day that does not exist', async () => {
    await type('31/02/2026');

    expect(fixture.componentInstance.form.get('day')?.hasError('matDatepickerParse')).toBe(true);
  });

  it('should name the button of the calendar in the language of the interface', async () => {
    const button = (): HTMLButtonElement => fixture.nativeElement.querySelector('button');

    expect(button().getAttribute('aria-label')).toBe('Obre el calendari');

    TestBed.inject(TranslateService).use('es');
    await fixture.whenStable();

    expect(TestBed.inject(MatDatepickerIntl).openCalendarLabel).toBe('Abre el calendario');
    expect(button().getAttribute('aria-label')).toBe('Abre el calendario');
  });

  describe('the header of the calendar', () => {
    const headerButton = (part: 'period' | 'previous' | 'next'): HTMLButtonElement =>
      document.querySelector(`.mat-calendar-${part}-button`) as HTMLButtonElement;

    const press = async (button: HTMLButtonElement): Promise<void> => {
      button.click();
      await fixture.whenStable();
    };

    const shownPeriod = (): string => headerButton('period').textContent.trim();

    beforeEach(async () => {
      const translate = TestBed.inject(TranslateService);

      translate.setTranslation(
        'ca',
        {
          common: {
            datepicker: { chooseDate: 'Tria el dia', chooseMonthAndYear: 'Tria el mes i l’any' },
          },
        },
        true
      );
      translate.use('ca');
      await press(fixture.nativeElement.querySelector('button'));
    });

    it('should name the month button after the month it shows and what it does', () => {
      expect(shownPeriod()).toMatch(/^DES\.? 2026$/);
      expect(headerButton('period').getAttribute('aria-label')).toBe(
        `${shownPeriod()}. Tria el mes i l’any`
      );
    });

    it('should show the next month, and name the month button after it', async () => {
      await press(headerButton('next'));

      expect(shownPeriod()).toMatch(/^GEN\.? 2027$/);
      expect(headerButton('period').getAttribute('aria-label')).toBe(
        `${shownPeriod()}. Tria el mes i l’any`
      );
    });

    it('should go back as far as the month of the first day allowed', async () => {
      expect(headerButton('previous').getAttribute('aria-disabled')).not.toBe('true');

      await press(headerButton('previous'));

      expect(shownPeriod()).toMatch(/^NOV\.? 2026$/);
      expect(headerButton('previous').getAttribute('aria-disabled')).toBe('true');
    });

    it('should open the years from the month button, and say how to go back to the days', async () => {
      await press(headerButton('period'));

      expect(document.querySelector('mat-multi-year-view')).not.toBeNull();
      expect(document.querySelector('mat-month-view')).toBeNull();
      expect(headerButton('period').getAttribute('aria-label')).toBe(
        `${shownPeriod()}. Tria el dia`
      );

      await press(headerButton('period'));

      expect(document.querySelector('mat-month-view')).not.toBeNull();
    });
  });

  it('should give each button the text of its own key', () => {
    const translate = TestBed.inject(TranslateService);

    translate.setTranslation('ca', {
      common: {
        datepicker: {
          calendar: 'Calendari',
          open: 'Obre el calendari',
          close: 'Tanca el calendari',
          previousMonth: 'Mes anterior',
          nextMonth: 'Mes següent',
          previousYear: 'Any anterior',
          nextYear: 'Any següent',
          previousYears: '24 anys anteriors',
          nextYears: '24 anys següents',
          chooseDate: 'Tria el dia',
          chooseMonthAndYear: 'Tria el mes i l’any',
        },
      },
    });
    translate.use('es');
    translate.use('ca');

    expect(TestBed.inject(MatDatepickerIntl)).toMatchObject({
      calendarLabel: 'Calendari',
      openCalendarLabel: 'Obre el calendari',
      closeCalendarLabel: 'Tanca el calendari',
      prevMonthLabel: 'Mes anterior',
      nextMonthLabel: 'Mes següent',
      prevYearLabel: 'Any anterior',
      nextYearLabel: 'Any següent',
      prevMultiYearLabel: '24 anys anteriors',
      nextMultiYearLabel: '24 anys següents',
      switchToMonthViewLabel: 'Tria el dia',
      switchToMultiYearViewLabel: 'Tria el mes i l’any',
    });
  });
});
