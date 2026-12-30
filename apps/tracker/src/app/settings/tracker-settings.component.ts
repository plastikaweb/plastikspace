import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatButtonToggle, MatButtonToggleGroup } from '@angular/material/button-toggle';
import { MatCard } from '@angular/material/card';
import { MatIcon } from '@angular/material/icon';
import { TranslatePipe } from '@ngx-translate/core';
import { MatThemeToggleService } from '@plastik/shared/mat-theme-toggle';
import { trackerSessionStore } from '@plastik/tracker/auth/data-access';

/**
 * The settings of the app: its theme, and whose session it is, with the way out. The theme changes as
 * soon as it is chosen, and the shell leaves for the sign-in screen when the session ends.
 */
@Component({
  selector: 'tracker-settings',
  imports: [MatButton, MatButtonToggle, MatButtonToggleGroup, MatCard, MatIcon, TranslatePipe],
  templateUrl: './tracker-settings.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'grid max-w-[560px] gap-5' },
})
export class TrackerSettingsComponent {
  protected readonly theme = inject(MatThemeToggleService);
  protected readonly themes = this.theme.getThemes();
  protected readonly session = inject(trackerSessionStore);
}
