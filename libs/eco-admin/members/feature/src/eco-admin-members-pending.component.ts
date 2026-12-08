import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { TranslatePipe } from '@ngx-translate/core';

/**
 * The «Socis» tab until the members list is built (eco-admin AP-1 1.2): the same line the shell
 * shows for every section still to come, under the section's own heading.
 */
@Component({
  selector: 'eco-admin-members-pending',
  imports: [MatIcon, TranslatePipe],
  template: `
    <section class="pending">
      <mat-icon aria-hidden="true">construction</mat-icon>
      <h2>{{ 'shell.placeholder.title' | translate }}</h2>
      <p>{{ 'shell.placeholder.body' | translate }}</p>
    </section>
  `,
  styles: `
    .pending {
      display: grid;
      justify-items: center;
      gap: 0.25rem;
      padding: 3rem 1rem;
      color: var(--mat-sys-on-surface-variant);
      text-align: center;
    }

    mat-icon {
      width: 40px;
      height: 40px;
      margin-bottom: 0.5rem;
      font-size: 40px;
    }

    h2 {
      margin: 0;
      color: var(--mat-sys-on-surface);
      font-size: 1rem;
      font-weight: 600;
    }

    p {
      margin: 0;
      font-size: 0.875rem;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EcoAdminMembersPendingComponent {}
