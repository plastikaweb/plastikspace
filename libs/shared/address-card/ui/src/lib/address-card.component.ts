import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { TranslatePipe } from '@ngx-translate/core';
import { UserContact } from '@plastik/core/entities';

/**
 * AddressCardComponent
 *
 * A presentational component for displaying a user address.
 * Use content projection to add specific functionality (slots: [indicator], [actions]).
 * The card takes no focus: an interactive one needs a form control in [indicator], such as a radio
 * button that is visually hidden, for keyboard and screen reader users.
 */
@Component({
  selector: 'plastik-address-card',
  imports: [MatCardModule, MatIconModule, TranslatePipe],
  templateUrl: './address-card.component.html',
  styleUrl: './address-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddressCardComponent {
  /**
   * The address to display.
   */
  readonly address = input.required<UserContact>();

  /**
   * Whether the card is selected.
   */
  readonly selected = input<boolean>(false);

  /**
   * Whether the card is disabled.
   */
  readonly disabled = input<boolean>(false);

  /**
   * Whether a click on the card selects it, with hover effects.
   */
  readonly interactive = input<boolean>(true);

  /**
   * Id for the element with the address lines, for the projected control to reference in
   * `aria-describedby`.
   */
  readonly detailsId = input<string>();

  /**
   * Event emitted when the card is clicked.
   */
  readonly selectionChange = output<void>();
}
