import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatCard } from '@angular/material/card';
import { MatIcon } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { TRACKER_SECTIONS_UNDER_MORE } from '../shell/tracker-nav';

/**
 * The sections that have no place on the bottom bar, as a list of links. A wide screen has them all on
 * its side bar and nothing there leads here, but the address opens the same.
 */
@Component({
  selector: 'tracker-more',
  imports: [MatCard, MatIcon, RouterLink, TranslatePipe],
  templateUrl: './tracker-more.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block max-w-[560px]' },
})
export class TrackerMoreComponent {
  protected readonly sections = TRACKER_SECTIONS_UNDER_MORE;
}
