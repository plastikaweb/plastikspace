import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatTooltip } from '@angular/material/tooltip';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { EcoAdminNavItem, EcoAdminNavVariant } from '@plastik/eco-admin/layout-config';

/**
 * How the panel is drawn: expanded beside the content (256px), folded to icons (72px), or as the
 * drawer laid over the content (290px, 48px rows and a close button).
 */
export type EcoAdminNavLayer = 'full' | 'rail' | 'drawer';

/**
 * What an entry carries besides its label (frozen `00 Components/Rail`): a count in a tertiary pill,
 * and a quiet dot for what is new but does not count. Folded, the count becomes a dot.
 */
export interface EcoAdminNavBadge {
  /** The count in the pill; 0 draws none. */
  readonly count: number;
  /** The i18n key that says the count in the link's name, with `count` as its parameter. */
  readonly countKey: string;
  /** Whether the quiet dot is drawn. */
  readonly hasDot: boolean;
  /** The i18n key of what the dot means, said in the link's name and its tooltip. */
  readonly dotKey: string;
}

/**
 * The side navigation of the frozen `00 Components/Rail` and `00 Components/Calaix mòbil`: a header
 * with the mark and who the panel belongs to, then one link per entry. Folded, the labels leave the
 * screen but not the accessibility tree, and a tooltip says them.
 *
 * Beside the content the header is the shell's «menu» button; in the drawer it is a plain header
 * with a close button.
 */
@Component({
  selector: 'eco-admin-nav-panel',
  imports: [MatIcon, MatIconButton, MatTooltip, RouterLink, RouterLinkActive, TranslatePipe],
  templateUrl: './eco-admin-nav-panel.component.html',
  styleUrl: './eco-admin-nav-panel.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.is-rail]': "layer() === 'rail'",
    '[class.is-drawer]': "layer() === 'drawer'",
    '[class.is-platform]': "variant() === 'platform'",
    '[class.is-animated]': 'animated()',
  },
})
export class EcoAdminNavPanelComponent {
  /** The entries, already filtered for the role and the tenant. */
  readonly items = input.required<readonly EcoAdminNavItem[]>();

  /** The badges of the entries that have one, by path. */
  readonly badges = input<Readonly<Record<string, EcoAdminNavBadge>>>({});

  /** The tenant's rail, or the platform's dark one. */
  readonly variant = input<EcoAdminNavVariant>('tenant');

  /** Expanded, folded or drawer. */
  readonly layer = input<EcoAdminNavLayer>('full');

  /** Slides between widths: only once the user has folded or expanded the rail. */
  readonly animated = input(false);

  /** The first line of the header: the tenant's name, or the platform's. */
  readonly heading = input('');

  /** The second line of the header: the application, or the role. */
  readonly subheading = input('');

  /** What the header button folds or opens is on screen: `aria-expanded`. */
  readonly menuExpanded = input(true);

  /** The id of what the header button controls: the rail, or the open drawer. */
  readonly menuControls = input('');

  /** The header button was pressed. */
  readonly menuToggled = output<void>();

  /** The drawer's close button was pressed. */
  readonly closeRequested = output<void>();
}
