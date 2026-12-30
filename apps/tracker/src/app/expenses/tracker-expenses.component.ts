import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { TranslatePipe } from '@ngx-translate/core';

/**
 * The expenses section while it has nothing to show: a line saying that it is not built yet. GAS-04
 * puts the list of expenses in its place.
 */
@Component({
  selector: 'tracker-expenses',
  imports: [MatIcon, TranslatePipe],
  templateUrl: './tracker-expenses.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class TrackerExpensesComponent {}
