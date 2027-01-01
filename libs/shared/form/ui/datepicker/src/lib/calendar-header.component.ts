import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCalendarHeader } from '@angular/material/datepicker';
import { MatTooltipModule } from '@angular/material/tooltip';

/**
 * Material's own header of the calendar, except for the button of the month.
 * Material leaves the text it shows out of its name, so nobody can press it by voice (WCAG 2.5.3).
 * The template also leaves out what that name makes redundant: the README lists the differences.
 */
@Component({
  selector: 'plastik-calendar-header',
  imports: [MatButtonModule, MatTooltipModule],
  templateUrl: './calendar-header.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CalendarHeaderComponent extends MatCalendarHeader<Date> {}
