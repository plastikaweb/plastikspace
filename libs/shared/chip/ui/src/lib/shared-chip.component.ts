import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { SharedChipType } from '@plastik/shared/entities';

@Component({
  selector: 'plastik-shared-chip',
  imports: [MatIconModule],
  templateUrl: './shared-chip.component.html',
  styleUrl: './shared-chip.component.scss',
  host: {
    // The type goes out as the variant of the status binding (the application's token source),
    // which gives the chip its fill, its text and its edge.
    '[attr.data-status]': 'variant()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SharedChipComponent {
  /**
   * The text label to display inside the chip.
   */
  readonly label = input<string>();

  /**
   * An optional icon name to display before the label.
   */
  readonly icon = input<string>();

  /**
   * The type of the chip: a status variant, or one of the three the chip adds. The host carries it
   * in `data-status`, and the status binding gives it its colors. Defaults to 'neutral'.
   */
  readonly type = input<SharedChipType>('neutral');

  /**
   * Additional custom CSS classes to apply to the chip.
   */
  readonly customClass = input<string>('');

  /**
   * The ARIA role for the chip. Defaults to 'status'.
   */
  readonly role = input<string>('status');

  /**
   * An optional ARIA label for screen readers. If not provided, the label input is used.
   */
  readonly ariaLabel = input<string>();

  /**
   * Whether to render the chip label in uppercase. Defaults to true to keep
   * the historical chip look. Set to false on chips whose label is long
   * enough to read as body text (avoids the "all-caps body text" audit).
   */
  readonly uppercase = input<boolean>(true);

  /**
   * The variant the host carries. A record whose state the code does not list (a legacy status in
   * the backend, say) reaches the chip without a type at run time: it reads as neutral, where a
   * chip with no variant would take the pair of whatever element around it carries one.
   */
  protected readonly variant = computed<SharedChipType>(() => this.type() ?? 'neutral');

  protected readonly computedClass = computed(() => {
    const caseClass = this.uppercase() ? 'uppercase' : 'normal-case';

    // No color is chosen here. The three status utilities paint the fill, the text and the edge
    // that the status binding gives the host for its type, so the chip and every other component
    // with a state read the same pair. The edge is transparent in every type but `tertiary`; the
    // border stays so that no chip changes size.
    return `flex justify-center items-center gap-1.5 rounded-full px-3 py-2.5 text-xs font-bold ${caseClass} tracking-wide inset border border-status-edge bg-status-bg text-status-fg transition-colors ${this.customClass()}`;
  });
}
