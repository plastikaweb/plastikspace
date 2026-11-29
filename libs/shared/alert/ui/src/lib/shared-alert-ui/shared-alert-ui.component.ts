import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TranslateModule } from '@ngx-translate/core';
import { ALERT_ICONS, AlertType } from '@plastik/core/entities';

@Component({
  selector: 'plastik-shared-alert',
  imports: [MatIconModule, MatButtonModule, MatTooltipModule, TranslateModule],
  templateUrl: './shared-alert-ui.component.html',
  styleUrl: './shared-alert-ui.component.scss',
  host: {
    role: 'alert',
    'aria-live': 'polite',
    class:
      'plastik-alert relative flex flex-col md:flex-row gap-2 px-4 py-3 rounded-lg items-center',
    '[class.closable]': 'closable()',
    // The type goes out as the variant of the status binding (the application's token source),
    // which gives the banner its fill and its text.
    '[attr.data-status]': 'variant()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SharedAlertUiComponent {
  /**
   * The semantic type of the alert. The host carries it in `data-status`, where the status binding
   * gives it its colors, and it picks the default icon.
   */
  readonly type = input.required<AlertType>();

  /**
   * Optional Material icon name to override the default icon for the alert type.
   */
  readonly icon = input<string>('');

  /**
   * When true, a close button is rendered in the alert.
   */
  readonly closable = input<boolean>(false);

  /**
   * Emitted when the user clicks the close button.
   */
  readonly closed = output<void>();

  protected readonly resolvedIcon = computed(() => this.icon() || ALERT_ICONS[this.type()]);

  protected readonly variant = computed(() => this.type().toLowerCase() as Lowercase<AlertType>);
}
