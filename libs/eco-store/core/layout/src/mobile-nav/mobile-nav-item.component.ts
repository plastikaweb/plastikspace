import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule, MatMenuPanel } from '@angular/material/menu';
import { IsActiveMatchOptions, RouterModule } from '@angular/router';

@Component({
  selector: 'eco-mobile-nav-item',
  imports: [NgTemplateOutlet, RouterModule, MatIconModule, MatButtonModule, MatMenuModule],
  templateUrl: './mobile-nav-item.component.html',
  styleUrl: './mobile-nav-item.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MobileNavItemComponent {
  readonly label = input<string>();
  readonly routerLink = input<string>();
  /** The menu the item opens. With it, the item is a button instead of a link. */
  readonly menu = input<MatMenuPanel>();
  readonly disabled = input<boolean>(false);
  readonly routerLinkActiveOptions = input<
    | {
        exact: boolean;
      }
    | IsActiveMatchOptions
  >({ exact: false });
}
